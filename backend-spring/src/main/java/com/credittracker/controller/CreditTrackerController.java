package com.credittracker.controller;

import com.credittracker.entity.CreditTransaction;
import com.credittracker.entity.Customer;
import com.credittracker.entity.ReminderMessage;
import com.credittracker.entity.User;
import com.credittracker.repository.CreditTransactionRepository;
import com.credittracker.repository.CustomerRepository;
import com.credittracker.repository.ReminderMessageRepository;
import com.credittracker.service.CreditTrackerService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api")
public class CreditTrackerController {

    private final CreditTrackerService service;
    private final CustomerRepository customerRepository;
    private final CreditTransactionRepository transactionRepository;
    private final ReminderMessageRepository reminderRepository;

    public CreditTrackerController(
            CreditTrackerService service,
            CustomerRepository customerRepository,
            CreditTransactionRepository transactionRepository,
            ReminderMessageRepository reminderRepository
    ) {
        this.service = service;
        this.customerRepository = customerRepository;
        this.transactionRepository = transactionRepository;
        this.reminderRepository = reminderRepository;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("status", "ok", "database", "mysql", "date", LocalDate.now().toString());
    }

    @GetMapping("/shop")
    public User getShop() {
        return service.getDefaultShop();
    }

    @PutMapping("/shop")
    public User updateShop(@RequestBody Map<String, String> payload) {
        return service.updateShop(payload);
    }

    @GetMapping("/dashboard")
    public Map<String, Object> getDashboard() {
        service.syncMonthlyReminders();
        List<Customer> customers = customerRepository.findAllByOrderByIdDesc();
        BigDecimal totalCredit = customers.stream().map(Customer::getTotalCredit).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalReceived = customers.stream().map(Customer::getAmountPaid).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalRemaining = customers.stream().map(Customer::getRemainingBalance).reduce(BigDecimal.ZERO, BigDecimal::add);

        double receivedPct = totalCredit.compareTo(BigDecimal.ZERO) > 0
                ? totalReceived.multiply(BigDecimal.valueOf(100)).divide(totalCredit, 1, RoundingMode.HALF_UP).doubleValue()
                : 0.0;
        double remainingPct = totalCredit.compareTo(BigDecimal.ZERO) > 0
                ? totalRemaining.multiply(BigDecimal.valueOf(100)).divide(totalCredit, 1, RoundingMode.HALF_UP).doubleValue()
                : 0.0;

        LocalDate today = LocalDate.now();
        List<Customer> todayActivity = customers.stream()
                .filter(c -> today.equals(c.getPurchaseDate()))
                .toList();

        return Map.of(
                "today", today.toString(),
                "summary", Map.of(
                        "totalCredit", totalCredit,
                        "totalReceived", totalReceived,
                        "totalRemaining", totalRemaining,
                        "receivedPercentage", receivedPct,
                        "remainingPercentage", remainingPct,
                        "totalCustomers", customers.size(),
                        "dueRemindersCount", reminderRepository.countByStatus("DUE_TODAY")
                ),
                "todayActivity", todayActivity
        );
    }

    @GetMapping("/customers")
    public List<Customer> listCustomers(@RequestParam(required = false) String q) {
        return service.listCustomers(q);
    }

    @GetMapping("/customers/{identifier}")
    public Customer getCustomer(@PathVariable String identifier) {
        return service.resolveCustomer(identifier);
    }

    @PostMapping("/customers")
    public ResponseEntity<Customer> createCustomer(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createCustomer(body));
    }

    @GetMapping("/payments")
    public Map<String, Object> listPayments() {
        List<Customer> customers = customerRepository.findAll();
        BigDecimal totalCollected = customers.stream().map(Customer::getAmountPaid).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalPending = customers.stream().map(Customer::getRemainingBalance).reduce(BigDecimal.ZERO, BigDecimal::add);
        List<CreditTransaction> payments = transactionRepository.findByTransactionTypeOrderByTransactionDateDescIdDesc("PAYMENT_RECEIVED");
        return Map.of(
                "summary", Map.of("totalCollected", totalCollected, "totalPending", totalPending),
                "payments", payments
        );
    }

    @PostMapping("/payments")
    public ResponseEntity<Map<String, Object>> recordPayment(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.recordManualPayment(body));
    }

    @GetMapping("/transactions")
    public List<CreditTransaction> listTransactions(@RequestParam(defaultValue = "ALL") String channel) {
        List<CreditTransaction> all = transactionRepository.findAllByOrderByTransactionDateDescIdDesc();
        if ("ONLINE".equalsIgnoreCase(channel)) {
            return all.stream().filter(t -> List.of("GPay", "UPI").contains(t.getPaymentMode())).toList();
        }
        if ("CASH".equalsIgnoreCase(channel)) {
            return all.stream().filter(t -> "Cash in-hand".equals(t.getPaymentMode())).toList();
        }
        return all;
    }

    @GetMapping("/reminders")
    public List<ReminderMessage> listReminders() {
        service.syncMonthlyReminders();
        return reminderRepository.findAllByOrderByDueDateAscIdDesc();
    }

    @PostMapping("/reminders/sync")
    public Map<String, Object> syncReminders() {
        int created = service.syncMonthlyReminders();
        return Map.of("synced", true, "created", created);
    }

    @PostMapping("/reminders/{id}/send")
    public ReminderMessage sendReminder(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        return service.markReminderSent(id, payload);
    }

    @PostMapping("/reminders/{id}/dismiss")
    public ReminderMessage dismissReminder(@PathVariable Long id) {
        return service.dismissReminder(id);
    }

    @GetMapping("/reports/analytics")
    public Map<String, Object> getAnalytics() {
        return service.getAnalytics();
    }

    @GetMapping("/statement/{tokenOrId}")
    public Map<String, Object> getStatement(@PathVariable String tokenOrId) {
        Customer customer = service.resolveCustomer(tokenOrId);
        var shop = service.getDefaultShop();
        List<CreditTransaction> txs = transactionRepository.findByCustomerIdOrderByTransactionDateDescIdDesc(customer.getId());
        return Map.of(
                "shop", Map.of(
                        "shop_name", shop.getShopName(),
                        "phone", shop.getPhone(),
                        "upi_id", shop.getUpiId()
                ),
                "customer", Map.ofEntries(
                        Map.entry("id", customer.getId()),
                        Map.entry("customer_code", customer.getCustomerCode()),
                        Map.entry("name", customer.getName()),
                        Map.entry("phone", customer.getPhone()),
                        Map.entry("product_purchased", customer.getProductPurchased()),
                        Map.entry("category", customer.getCategory()),
                        Map.entry("total_credit", customer.getTotalCredit()),
                        Map.entry("amount_paid", customer.getAmountPaid()),
                        Map.entry("remaining_balance", customer.getRemainingBalance()),
                        Map.entry("purchase_date", customer.getPurchaseDate()),
                        Map.entry("monthly_due_day", customer.getMonthlyDueDay()),
                        Map.entry("statement_token", customer.getStatementToken())
                ),
                "transactions", txs
        );
    }
}
