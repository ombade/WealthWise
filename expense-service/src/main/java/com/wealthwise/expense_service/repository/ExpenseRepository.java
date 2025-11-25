package com.wealthwise.expense_service.repository;

import com.wealthwise.expense_service.entity.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, UUID> {

    List<Expense> findByUserIdOrderByTransactionDateDesc(UUID userId);

    List<Expense> findByUserIdAndTransactionDateBetween(
            UUID userId, LocalDate startDate, LocalDate endDate);

    List<Expense> findByUserIdAndCategoryId(UUID userId, UUID categoryId);

    @Query("SELECT SUM(e.amount) FROM Expense e WHERE e.userId = :userId " +
           "AND e.transactionDate BETWEEN :startDate AND :endDate " +
           "AND e.transactionType = 'EXPENSE'")
    BigDecimal getTotalExpensesByUserAndDateRange(
            @Param("userId") UUID userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @Query("SELECT SUM(e.amount) FROM Expense e WHERE e.userId = :userId " +
           "AND e.category.id = :categoryId " +
           "AND e.transactionDate BETWEEN :startDate AND :endDate " +
           "AND e.transactionType = 'EXPENSE'")
    BigDecimal getTotalExpensesByCategoryAndDateRange(
            @Param("userId") UUID userId,
            @Param("categoryId") UUID categoryId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);
}
