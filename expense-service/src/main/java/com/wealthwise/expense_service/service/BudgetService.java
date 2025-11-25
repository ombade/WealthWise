package com.wealthwise.expense_service.service;

import com.wealthwise.expense_service.dto.BudgetRequest;
import com.wealthwise.expense_service.dto.BudgetResponse;
import com.wealthwise.expense_service.entity.Budget;
import com.wealthwise.expense_service.entity.Category;
import com.wealthwise.expense_service.repository.BudgetRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final CategoryService categoryService;

    @Transactional
    public BudgetResponse createBudget(BudgetRequest request) {
        Category category = null;
        if (request.getCategoryId() != null) {
            category = categoryService.getCategoryById(request.getCategoryId());
        }

        Budget budget = Budget.builder()
                .userId(request.getUserId())
                .category(category)
                .amount(request.getAmount())
                .spentAmount(BigDecimal.ZERO)
                .period(request.getPeriod())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .alertThreshold(request.getAlertThreshold() != null ? request.getAlertThreshold() : new BigDecimal("80.00"))
                .isActive(true)
                .build();

        Budget savedBudget = budgetRepository.save(budget);
        log.info("Created budget: {}", savedBudget.getId());

        return mapToResponse(savedBudget);
    }

    public List<BudgetResponse> getUserBudgets(UUID userId) {
        return budgetRepository.findByUserIdAndIsActiveTrue(userId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public BudgetResponse getBudgetById(UUID id) {
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Budget not found with id: " + id));
        return mapToResponse(budget);
    }

    @Transactional
    public BudgetResponse updateBudget(UUID id, BudgetRequest request) {
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Budget not found with id: " + id));

        Category category = null;
        if (request.getCategoryId() != null) {
            category = categoryService.getCategoryById(request.getCategoryId());
        }

        budget.setCategory(category);
        budget.setAmount(request.getAmount());
        budget.setPeriod(request.getPeriod());
        budget.setStartDate(request.getStartDate());
        budget.setEndDate(request.getEndDate());
        budget.setAlertThreshold(request.getAlertThreshold());

        Budget updatedBudget = budgetRepository.save(budget);
        log.info("Updated budget: {}", updatedBudget.getId());

        return mapToResponse(updatedBudget);
    }

    @Transactional
    public void deleteBudget(UUID id) {
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Budget not found with id: " + id));

        budget.setIsActive(false);
        budgetRepository.save(budget);
        log.info("Deactivated budget: {}", id);
    }

    @Transactional
    public void updateBudgetSpending(UUID userId, UUID categoryId, BigDecimal amount) {
        budgetRepository.findByUserIdAndCategoryIdAndIsActiveTrue(userId, categoryId)
                .ifPresent(budget -> {
                    budget.setSpentAmount(budget.getSpentAmount().add(amount));
                    budgetRepository.save(budget);
                    log.info("Updated budget {} spending: +{}", budget.getId(), amount);

                    // Check if alert threshold exceeded
                    if (budget.getPercentageUsed().compareTo(budget.getAlertThreshold()) >= 0) {
                        log.warn("Budget {} exceeded alert threshold! {}% used", budget.getId(), budget.getPercentageUsed());
                        // TODO: Publish budget alert event to Kafka
                    }
                });
    }

    private BudgetResponse mapToResponse(Budget budget) {
        return BudgetResponse.builder()
                .id(budget.getId())
                .userId(budget.getUserId())
                .categoryId(budget.getCategory() != null ? budget.getCategory().getId() : null)
                .categoryName(budget.getCategory() != null ? budget.getCategory().getName() : "Overall")
                .amount(budget.getAmount())
                .spentAmount(budget.getSpentAmount())
                .remainingAmount(budget.getRemainingAmount())
                .percentageUsed(budget.getPercentageUsed())
                .period(budget.getPeriod())
                .startDate(budget.getStartDate())
                .endDate(budget.getEndDate())
                .alertThreshold(budget.getAlertThreshold())
                .isActive(budget.getIsActive())
                .isExceeded(budget.isExceeded())
                .build();
    }
}
