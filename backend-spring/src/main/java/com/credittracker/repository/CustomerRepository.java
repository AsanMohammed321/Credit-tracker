package com.credittracker.repository;

import com.credittracker.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    boolean existsByPhone(String phone);
    Optional<Customer> findByCustomerCodeIgnoreCase(String customerCode);
    Optional<Customer> findByStatementToken(String statementToken);
    List<Customer> findByRemainingBalanceGreaterThan(BigDecimal amount);
    List<Customer> findAllByOrderByIdDesc();
}
