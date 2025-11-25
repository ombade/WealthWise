package com.wealthwise.expense_service.repository;

import com.wealthwise.expense_service.entity.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, UUID> {

    List<Budget> findByUserIdAndIsActiveTrue(UUID userId);

    List<Budget> findByUserId(UUID userId);

    Optional<Budget> findByUserIdAndCategoryIdAndIsActiveTrue(UUID userId, UUID categoryId);
}
