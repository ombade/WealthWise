package com.wealthwise.expense_service.service;

import com.wealthwise.expense_service.dto.ExpenseRequest;
import com.wealthwise.expense_service.dto.ExpenseResponse;
import com.wealthwise.expense_service.entity.Category;
import com.wealthwise.expense_service.entity.Expense;
import com.wealthwise.expense_service.event.ExpenseEvent;
import com.wealthwise.expense_service.event.ExpenseEventPublisher;
import com.wealthwise.expense_service.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final CategoryService categoryService;
    private final BudgetService budgetService;
    private final ExpenseEventPublisher eventPublisher;

    @Transactional
    public ExpenseResponse createExpense(ExpenseRequest request) {
        Category category = categoryService.getCategoryById(request.getCategoryId());

        Expense expense = Expense.builder()
                .userId(request.getUserId())
                .category(category)
                .amount(request.getAmount())
                .description(request.getDescription())
                .transactionDate(request.getTransactionDate())
                .transactionType(request.getTransactionType())
                .paymentMethod(request.getPaymentMethod())
                .notes(request.getNotes())
                .isRecurring(request.getIsRecurring() != null ? request.getIsRecurring() : false)
                .recurringFrequency(request.getRecurringFrequency())
                .build();

        Expense savedExpense = expenseRepository.save(expense);
        log.info("Created expense: {}", savedExpense.getId());

        // Update budget if expense
        if (savedExpense.getTransactionType() == Expense.TransactionType.EXPENSE) {
            budgetService.updateBudgetSpending(savedExpense.getUserId(), savedExpense.getCategory().getId(), savedExpense.getAmount());
        }

        // Publish Kafka event
        publishExpenseEvent(savedExpense, "CREATED");

        return mapToResponse(savedExpense);
    }

    public List<ExpenseResponse> getUserExpenses(UUID userId) {
        return expenseRepository.findByUserIdOrderByTransactionDateDesc(userId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<ExpenseResponse> getUserExpensesByDateRange(UUID userId, LocalDate startDate, LocalDate endDate) {
        return expenseRepository.findByUserIdAndTransactionDateBetween(userId, startDate, endDate)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public ExpenseResponse getExpenseById(UUID id) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Expense not found with id: " + id));
        return mapToResponse(expense);
    }

    @Transactional
    public ExpenseResponse updateExpense(UUID id, ExpenseRequest request) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Expense not found with id: " + id));

        Category category = categoryService.getCategoryById(request.getCategoryId());

        expense.setCategory(category);
        expense.setAmount(request.getAmount());
        expense.setDescription(request.getDescription());
        expense.setTransactionDate(request.getTransactionDate());
        expense.setTransactionType(request.getTransactionType());
        expense.setPaymentMethod(request.getPaymentMethod());
        expense.setNotes(request.getNotes());
        expense.setIsRecurring(request.getIsRecurring());
        expense.setRecurringFrequency(request.getRecurringFrequency());

        Expense updatedExpense = expenseRepository.save(expense);
        log.info("Updated expense: {}", updatedExpense.getId());

        // Publish Kafka event
        publishExpenseEvent(updatedExpense, "UPDATED");

        return mapToResponse(updatedExpense);
    }

    @Transactional
    public void deleteExpense(UUID id) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Expense not found with id: " + id));

        expenseRepository.delete(expense);
        log.info("Deleted expense: {}", id);

        // Publish Kafka event
        publishExpenseEvent(expense, "DELETED");
    }

    private void publishExpenseEvent(Expense expense, String eventType) {
        ExpenseEvent event = ExpenseEvent.builder()
                .eventType(eventType)
                .expenseId(expense.getId())
                .userId(expense.getUserId())
                .categoryId(expense.getCategory().getId())
                .amount(expense.getAmount())
                .description(expense.getDescription())
                .transactionDate(expense.getTransactionDate())
                .transactionType(expense.getTransactionType())
                .timestamp(System.currentTimeMillis())
                .build();

        if (eventType.equals("CREATED")) {
            eventPublisher.publishExpenseCreated(event);
        } else if (eventType.equals("UPDATED")) {
            eventPublisher.publishExpenseUpdated(event);
        } else if (eventType.equals("DELETED")) {
            eventPublisher.publishExpenseDeleted(event);
        }
    }

    private ExpenseResponse mapToResponse(Expense expense) {
        return ExpenseResponse.builder()
                .id(expense.getId())
                .userId(expense.getUserId())
                .categoryId(expense.getCategory().getId())
                .categoryName(expense.getCategory().getName())
                .amount(expense.getAmount())
                .description(expense.getDescription())
                .transactionDate(expense.getTransactionDate())
                .transactionType(expense.getTransactionType())
                .paymentMethod(expense.getPaymentMethod())
                .notes(expense.getNotes())
                .isRecurring(expense.getIsRecurring())
                .recurringFrequency(expense.getRecurringFrequency())
                .createdAt(expense.getCreatedAt())
                .updatedAt(expense.getUpdatedAt())
                .build();
    }
}
