package com.credittracker;

import com.credittracker.entity.User;
import com.credittracker.repository.UserRepository;
import com.credittracker.service.CreditTrackerService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.annotation.EnableScheduling;

import java.time.LocalDate;
import java.util.Map;

@SpringBootApplication
@EnableScheduling
public class CreditTrackerApplication {

    public static void main(String[] args) {
        SpringApplication.run(CreditTrackerApplication.class, args);
    }

    @Bean
    CommandLineRunner seedData(UserRepository userRepository, CreditTrackerService service) {
        return args -> {
            if (userRepository.count() == 0) {
                User shop = new User();
                shop.setShopName("Sri Murugan Retail & Appliances");
                shop.setOwnerName("Karthik Sundaram");
                shop.setEmail("karthik@srimuruganstore.in");
                shop.setPhone("+91 98401 22410");
                shop.setPreferredLanguage("en");
                shop.setUpiId("srimurugan.shop@okicici");
                userRepository.save(shop);

                int todayDay = Math.min(28, LocalDate.now().getDayOfMonth());
                service.createCustomer(Map.of(
                        "name", "Arunachalam Pillai",
                        "phone", "+91 98412 45101",
                        "email", "arun.pillai@example.com",
                        "product_purchased", "Samsung 253L Frost-Free Refrigerator",
                        "category", "Home Appliances",
                        "total_credit", 26500,
                        "amount_paid", 8000,
                        "purchase_date", LocalDate.now().toString(),
                        "monthly_due_day", todayDay,
                        "payment_mode", "GPay"
                ));

                service.createCustomer(Map.of(
                        "name", "Meenakshi Sundaresan",
                        "phone", "+91 98422 78219",
                        "email", "meenakshi.s@example.com",
                        "product_purchased", "Preethi Zodiac Mixer Grinder",
                        "category", "Kitchen & Dining",
                        "total_credit", 11200,
                        "amount_paid", 4200,
                        "purchase_date", LocalDate.now().toString(),
                        "monthly_due_day", todayDay,
                        "payment_mode", "UPI"
                ));
            }
            service.syncMonthlyReminders();
        };
    }
}
