package com.wealthwise.expense_service.dto;

import com.wealthwise.expense_service.entity.Budget;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
public class BudgetRequest {

    @NotNull(message = "User ID is required")
    private UUID userId;

    private UUID categoryId; // null means overall budget

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "1.00", message = "Budget amount must be at least 1.00")
    private BigDecimal amount;

    @NotNull(message = "Period is required")
    private Budget.Period period;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    @NotNull(message = "End date is required")
    private LocalDate endDate;

    @DecimalMin(value = "0.00", message = "Alert threshold must be between 0 and 100")
    @DecimalMax(value = "100.00", message = "Alert threshold must be between 0 and 100")
    private BigDecimal alertThreshold;
}
