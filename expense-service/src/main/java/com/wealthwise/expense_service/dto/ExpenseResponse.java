package com.wealthwise.expense_service.dto;

import com.wealthwise.expense_service.entity.Expense;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExpenseResponse {

    private UUID id;
    private UUID userId;
    private UUID categoryId;
    private String categoryName;
    private BigDecimal amount;
    private String description;
    private LocalDate transactionDate;
    private Expense.TransactionType transactionType;
    private String paymentMethod;
    private String notes;
    private Boolean isRecurring;
    private Expense.RecurringFrequency recurringFrequency;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
