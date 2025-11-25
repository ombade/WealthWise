package com.wealthwise.expense_service.dto;

import com.wealthwise.expense_service.entity.Budget;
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
public class BudgetResponse {

    private UUID id;
    private UUID userId;
    private UUID categoryId;
    private String categoryName;
    private BigDecimal amount;
    private BigDecimal spentAmount;
    private BigDecimal remainingAmount;
    private BigDecimal percentageUsed;
    private Budget.Period period;
    private LocalDate startDate;
    private LocalDate endDate;
    private BigDecimal alertThreshold;
    private Boolean isActive;
    private Boolean isExceeded;
}
