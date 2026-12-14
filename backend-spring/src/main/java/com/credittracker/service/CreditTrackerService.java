package com.credittracker.service;

import com.credittracker.entity.CreditTransaction;
import com.credittracker.entity.Customer;
import com.credittracker.entity.ReminderMessage;
import com.credittracker.entity.User;
import com.credittracker.exception.BadRequestException;
import com.credittracker.exception.DuplicateResourceException;
import com.credittracker.exception.ResourceNotFoundException;
import com.credittracker.repository.CreditTransactionRepository;
import com.credittracker.repository.CustomerRepository;
import com.credittracker.repository.ReminderMessageRepository;
import com.credittracker.repository.UserRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class CreditTrackerService {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final CreditTransactionRepository transactionRepository;
    private final ReminderMessageRepository reminderRepository;

    public CreditTrackerService(
            UserRepository userRepository,
            CustomerRepository customerRepository,
            CreditTransactionRepository transactionRepository,
            ReminderMessageRepository reminderRepository
    ) {
        this.userRepository = userRepository;
        this.customerRepository = customerRepository;
        this.transactionRepository = transactionRepository;
        this.reminderRepository = reminderRepository;
    }

    public User getDefaultShop() {
        return userRepository.findFirstByOrderByIdAsc()
                .orElseThrow(() -> new ResourceNotFoundException("Shop profile not initialized."));
    }

    @Transactional
    public User updateShop(Map<String, String> payload) {
        User shop = getDefaultShop();
        if (payload.containsKey("shop_name") && !payload.get("shop_name").isBlank()) {
            shop.setShopName(payload.get("shop_name").trim());
        }
        if (payload.containsKey("owner_name") && !payload.get("owner_name").isBlank()) {
            shop.setOwnerName(payload.get("owner_name").trim());
        }
        if (payload.containsKey("phone")) {
            shop.setPhone(payload.get("phone").trim());
        }
        if (payload.containsKey("email")) {
            shop.setEmail(payload.get("email").trim());
        }
        if (payload.containsKey("upi_id")) {
            shop.setUpiId(payload.get("upi_id").trim());
        }
        if (payload.containsKey("preferred_language")) {
            String lang = "ta".equals(payload.get("preferred_language")) ? "ta" : "en";
            shop.setPreferredLanguage(lang);
        }
        return userRepository.save(shop);
    }

    @Transactional(readOnly = true)
    public List<Customer> listCustomers(String query) {
        List<Customer> all = customerRepository.findAllByOrderByIdDesc();
        if (query == null || query.isBlank()) {
            return all;
        }
        String q = query.trim().toLowerCase();
        return all.stream()
                .filter(c -> c.getName().toLowerCase().contains(q)
                        || c.getPhone().toLowerCase().contains(q)
                        || c.getEmail().toLowerCase().contains(q)
                        || c.getProductPurchased().toLowerCase().contains(q)
                        || c.getCustomerCode().toLowerCase().contains(q))
                .toList();
    }

    @Transactional(readOnly = true)
    public Customer resolveCustomer(String identifier) {
        if (identifier == null || identifier.isBlank()) {
            throw new BadRequestException("Customer identifier is required.");
        }
        String clean = identifier.trim();
        if (clean.matches("^\\d+$")) {
            return customerRepository.findById(Long.parseLong(clean))
                    .orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + clean));
        }
        return customerRepository.findByCustomerCodeIgnoreCase(clean)
                .or(() -> customerRepository.findByStatementToken(clean))
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + clean));
    }

    @Transactional
    public Customer createCustomer(Map<String, Object> body) {
        User shop = getDefaultShop();
        String name = String.valueOf(body.getOrDefault("name", "")).trim();
        String phone = String.valueOf(body.getOrDefault("phone", "")).trim();
        String email = String.valueOf(body.getOrDefault("email", "")).trim();
        String product = String.valueOf(body.getOrDefault("product_purchased", "")).trim();
        String category = String.valueOf(body.getOrDefault("category", "General Retail")).trim();
        String paymentMode = String.valueOf(body.getOrDefault("payment_mode", "Cash in-hand")).trim();

        if (name.isEmpty() || phone.isEmpty() || product.isEmpty()) {
            throw new BadRequestException("Name, phone number, and product purchased are required.");
        }

        if (customerRepository.existsByPhone(phone)) {
            throw new DuplicateResourceException("A customer with phone " + phone + " already exists.");
        }

        BigDecimal totalCredit = new BigDecimal(String.valueOf(body.getOrDefault("total_credit", "0")));
        BigDecimal initialPaid = new BigDecimal(String.valueOf(body.getOrDefault("amount_paid", "0")));

        if (totalCredit.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Total credit must be greater than zero.");
        }
        if (initialPaid.compareTo(BigDecimal.ZERO) < 0 || initialPaid.compareTo(totalCredit) > 0) {
            throw new BadRequestException("Initial payment must be between 0 and total credit.");
        }

        LocalDate purchaseDate = body.get("purchase_date") != null
                ? LocalDate.parse(String.valueOf(body.get("purchase_date")))
                : LocalDate.now();

        int dueDay = body.get("monthly_due_day") != null
                ? Integer.parseInt(String.valueOf(body.get("monthly_due_day")))
                : Math.min(28, purchaseDate.getDayOfMonth());
        dueDay = Math.min(28, Math.max(1, dueDay));

        BigDecimal remaining = totalCredit.subtract(initialPaid).setScale(2, RoundingMode.HALF_UP);
        String status = initialPaid.compareTo(totalCredit) >= 0 ? "PAID_FULL"
                : initialPaid.compareTo(BigDecimal.ZERO) > 0 ? "PARTIAL" : "CREDIT_ONLY";

        long nextCodeNum = 1001L + customerRepository.count();
        String code = "CUST-" + nextCodeNum;
        while (customerRepository.findByCustomerCodeIgnoreCase(code).isPresent()) {
            nextCodeNum++;
            code = "CUST-" + nextCodeNum;
        }

        Customer customer = new Customer();
        customer.setUser(shop);
        customer.setCustomerCode(code);
        customer.setName(name);
        customer.setPhone(phone);
        customer.setEmail(email.isEmpty() ? code.toLowerCase() + "@customer.local" : email);
        customer.setProductPurchased(product);
        customer.setCategory(category.isEmpty() ? "General Retail" : category);
        customer.setTotalCredit(totalCredit);
        customer.setAmountPaid(initialPaid);
        customer.setRemainingBalance(remaining);
        customer.setInitialPaymentStatus(status);
        customer.setPurchaseDate(purchaseDate);
        customer.setMonthlyDueDay(dueDay);
        customer.setStatementToken("stmt-" + nextCodeNum + "-" + UUID.randomUUID().toString().substring(0, 5));

        Customer saved = customerRepository.save(customer);

        CreditTransaction creditTx = new CreditTransaction();
        creditTx.setUser(shop);
        creditTx.setCustomer(saved);
        creditTx.setTransactionType("CREDIT_ISSUED");
        creditTx.setPaymentMode("Store Credit");
        creditTx.setAmount(totalCredit);
        creditTx.setBalanceAfter(totalCredit);
        creditTx.setReferenceNote("Credit billed for " + product);
        creditTx.setTransactionDate(purchaseDate.atTime(9, 30));
        transactionRepository.save(creditTx);

        if (initialPaid.compareTo(BigDecimal.ZERO) > 0) {
            CreditTransaction payTx = new CreditTransaction();
            payTx.setUser(shop);
            payTx.setCustomer(saved);
            payTx.setTransactionType("PAYMENT_RECEIVED");
            payTx.setPaymentMode(("GPay".equals(paymentMode) || "UPI".equals(paymentMode)) ? paymentMode : "Cash in-hand");
            payTx.setAmount(initialPaid);
            payTx.setBalanceAfter(remaining);
            payTx.setReferenceNote("Initial payment for " + product);
            payTx.setTransactionDate(purchaseDate.atTime(9, 35));
            transactionRepository.save(payTx);
        }

        syncMonthlyReminders();
        return saved;
    }

    @Transactional
    public Map<String, Object> recordManualPayment(Map<String, Object> body) {
        User shop = getDefaultShop();
        String identifier = String.valueOf(body.getOrDefault("customer_identifier", "")).trim();
        Customer customer = resolveCustomer(identifier);

        BigDecimal payAmount = new BigDecimal(String.valueOf(body.getOrDefault("amount", "0")));
        if (payAmount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Payment amount must be greater than zero.");
        }
        if (customer.getRemainingBalance().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Customer already has zero remaining balance.");
        }
        if (payAmount.compareTo(customer.getRemainingBalance()) > 0) {
            throw new BadRequestException("Payment exceeds current remaining balance.");
        }

        String mode = String.valueOf(body.getOrDefault("payment_mode", "Cash in-hand")).trim();
        if (!List.of("GPay", "UPI", "Cash in-hand").contains(mode)) {
            mode = "Cash in-hand";
        }
        String note = String.valueOf(body.getOrDefault("reference_note", "")).trim();
        if (note.isEmpty()) {
            note = "Manual " + mode + " payment";
        }

        BigDecimal newPaid = customer.getAmountPaid().add(payAmount);
        BigDecimal newRemaining = customer.getRemainingBalance().subtract(payAmount).max(BigDecimal.ZERO);
        customer.setAmountPaid(newPaid);
        customer.setRemainingBalance(newRemaining);
        Customer updated = customerRepository.save(customer);

        CreditTransaction tx = new CreditTransaction();
        tx.setUser(shop);
        tx.setCustomer(updated);
        tx.setTransactionType("PAYMENT_RECEIVED");
        tx.setPaymentMode(mode);
        tx.setAmount(payAmount);
        tx.setBalanceAfter(newRemaining);
        tx.setReferenceNote(note);
        tx.setTransactionDate(LocalDateTime.now());
        CreditTransaction savedTx = transactionRepository.save(tx);

        List<ReminderMessage> openReminders = reminderRepository.findByCustomerIdAndStatusIn(
                updated.getId(), List.of("DUE_TODAY", "UPCOMING"));
        for (ReminderMessage r : openReminders) {
            r.setDueAmount(newRemaining);
            if (newRemaining.compareTo(BigDecimal.ZERO) == 0) {
                r.setStatus("SENT");
                r.setSentAt(LocalDateTime.now());
            }
            reminderRepository.save(r);
        }

        return Map.of("customer", updated, "transaction", savedTx);
    }

    @Scheduled(cron = "0 0 8 * * *")
    @Transactional
    public int syncMonthlyReminders() {
        User shop = userRepository.findFirstByOrderByIdAsc().orElse(null);
        if (shop == null) return 0;

        LocalDate today = LocalDate.now();
        int todayDay = today.getDayOfMonth();
        List<Customer> dueCustomers = customerRepository.findByRemainingBalanceGreaterThan(BigDecimal.ZERO);

        int created = 0;
        for (Customer c : dueCustomers) {
            int dueDay = Math.min(28, Math.max(1, c.getMonthlyDueDay()));
            LocalDate dueDate = LocalDate.of(today.getYear(), today.getMonth(), dueDay);
            int diffDays = dueDay - todayDay;
            if (diffDays <= 7) {
                String status = diffDays <= 0 ? "DUE_TODAY" : "UPCOMING";
                Optional<ReminderMessage> existing = reminderRepository.findByCustomerIdAndDueDate(c.getId(), dueDate);
                if (existing.isEmpty()) {
                    ReminderMessage r = new ReminderMessage();
                    r.setUser(shop);
                    r.setCustomer(c);
                    r.setDueDate(dueDate);
                    r.setDueAmount(c.getRemainingBalance());
                    r.setStatus(status);
                    r.setChannel("WhatsApp");
                    r.setLanguage(shop.getPreferredLanguage());
                    r.setMessageText(buildReminderMessage(
                            c.getName(), c.getProductPurchased(), c.getRemainingBalance(),
                            dueDate.toString(), shop.getShopName(), shop.getPreferredLanguage()));
                    reminderRepository.save(r);
                    created++;
                }
            }
        }
        return created;
    }

    @Transactional
    public ReminderMessage markReminderSent(Long id, Map<String, String> payload) {
        ReminderMessage reminder = reminderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Reminder not found: " + id));
        reminder.setStatus("SENT");
        reminder.setChannel("SMS".equals(payload.get("channel")) ? "SMS" : "WhatsApp");
        reminder.setLanguage("ta".equals(payload.get("language")) ? "ta" : "en");
        if (payload.get("message_text") != null && !payload.get("message_text").isBlank()) {
            reminder.setMessageText(payload.get("message_text").trim());
        }
        reminder.setSentAt(LocalDateTime.now());
        return reminderRepository.save(reminder);
    }

    @Transactional
    public ReminderMessage dismissReminder(Long id) {
        ReminderMessage reminder = reminderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Reminder not found: " + id));
        reminder.setStatus("DISMISSED");
        return reminderRepository.save(reminder);
    }

    public String buildReminderMessage(
            String name, String product, BigDecimal amount, String dueDate, String shopName, String lang) {
        String formattedAmt = "Rs." + amount.setScale(0, RoundingMode.HALF_UP);
        if ("ta".equals(lang)) {
            return "\u0BB5\u0BA3\u0B95\u0BCD\u0B95\u0BAE\u0BCD " + name + ", " + shopName
                    + " \u0B95\u0B9F\u0BC8\u0BAF\u0BBF\u0BB2\u0BBF\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4\u0BC1 \u0BAE\u0BBE\u0BA4\u0BBE\u0BA8\u0BCD\u0BA4\u0BBF\u0BB0 \u0B95\u0B9F\u0BA9\u0BCD \u0BA8\u0BBF\u0BA9\u0BC8\u0BB5\u0BC2\u0B9F\u0BCD\u0B9F\u0BB2\u0BCD. "
                    + product + " \u0B95\u0BC1\u0BB1\u0BBF\u0BA4\u0BCD\u0BA4 \u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8\u0BA4\u0BCD \u0BA4\u0BCA\u0B95\u0BC8 " + formattedAmt
                    + " (\u0B95\u0B9F\u0BC8\u0B9A\u0BBF \u0BA4\u0BC7\u0BA4\u0BBF: " + dueDate + "). \u0BA8\u0BA9\u0BCD\u0BB1\u0BBF!";
        }
        return "Hello " + name + ", gentle monthly credit reminder from " + shopName
                + ". Your pending balance for " + product + " is " + formattedAmt
                + " (Due Date: " + dueDate + "). Please pay via GPay/UPI or Cash. Thank you!";
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getAnalytics() {
        List<Customer> customers = customerRepository.findAll();
        List<CreditTransaction> txs = transactionRepository.findAllByOrderByTransactionDateDescIdDesc();

        BigDecimal totalCredit = customers.stream().map(Customer::getTotalCredit).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalCollected = customers.stream().map(Customer::getAmountPaid).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalPending = customers.stream().map(Customer::getRemainingBalance).reduce(BigDecimal.ZERO, BigDecimal::add);

        List<Map<String, Object>> monthlyTrends = new ArrayList<>();
        YearMonth current = YearMonth.now();
        DateTimeFormatter keyFmt = DateTimeFormatter.ofPattern("yyyy-MM");
        DateTimeFormatter labelFmt = DateTimeFormatter.ofPattern("MMM yy", Locale.ENGLISH);

        for (int i = 5; i >= 0; i--) {
            YearMonth ym = current.minusMonths(i);
            String ymKey = ym.format(keyFmt);
            BigDecimal creditGiven = txs.stream()
                    .filter(t -> "CREDIT_ISSUED".equals(t.getTransactionType())
                            && t.getTransactionDate().format(keyFmt).equals(ymKey))
                    .map(CreditTransaction::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal collected = txs.stream()
                    .filter(t -> "PAYMENT_RECEIVED".equals(t.getTransactionType())
                            && t.getTransactionDate().format(keyFmt).equals(ymKey))
                    .map(CreditTransaction::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal profitLoss = collected.subtract(creditGiven.multiply(new BigDecimal("0.72")));

            monthlyTrends.add(Map.of(
                    "key", ymKey,
                    "label", ym.format(labelFmt),
                    "creditGiven", creditGiven,
                    "collected", collected,
                    "profitLoss", profitLoss.setScale(0, RoundingMode.HALF_UP)
            ));
        }

        return Map.of(
                "monthlyTrends", monthlyTrends,
                "cashFlowMindMap", Map.of(
                        "totalCredit", totalCredit,
                        "totalCollected", totalCollected,
                        "totalPending", totalPending
                )
        );
    }
}
