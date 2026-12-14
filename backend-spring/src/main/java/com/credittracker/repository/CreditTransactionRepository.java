package com.credittracker.repository;

import com.credittracker.entity.CreditTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CreditTransactionRepository extends JpaRepository<CreditTransaction, Long> {
    List<CreditTransaction> findAllByOrderByTransactionDateDescIdDesc();
    List<CreditTransaction> findByCustomerIdOrderByTransactionDateDescIdDesc(Long customerId);
    List<CreditTransaction> findByTransactionTypeOrderByTransactionDateDescIdDesc(String transactionType);
}
