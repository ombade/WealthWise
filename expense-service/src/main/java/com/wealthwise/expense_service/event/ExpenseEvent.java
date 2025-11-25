package com.wealthwise.expense_service.event;

import com.wealthwise.expense_service.entity.Expense;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExpenseEvent {

    private String eventType; // CREATED, UPDATED, DELETED
    private UUID expenseId;
    private UUID userId;
    private UUID categoryId;
    private BigDecimal amount;
    private String description;
    private LocalDate transactionDate;
    private Expense.TransactionType transactionType;
    private Long timestamp;
}
