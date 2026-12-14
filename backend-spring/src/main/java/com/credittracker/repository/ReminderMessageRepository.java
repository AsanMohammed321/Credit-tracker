package com.credittracker.repository;

import com.credittracker.entity.ReminderMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ReminderMessageRepository extends JpaRepository<ReminderMessage, Long> {
    Optional<ReminderMessage> findByCustomerIdAndDueDate(Long customerId, LocalDate dueDate);
    long countByStatus(String status);
    List<ReminderMessage> findByCustomerIdAndStatusIn(Long customerId, List<String> statuses);
    List<ReminderMessage> findAllByOrderByDueDateAscIdDesc();
}
