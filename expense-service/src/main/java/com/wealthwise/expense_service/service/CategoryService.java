package com.wealthwise.expense_service.service;

import com.wealthwise.expense_service.dto.CategoryRequest;
import com.wealthwise.expense_service.entity.Category;
import com.wealthwise.expense_service.exception.ResourceNotFoundException;
import com.wealthwise.expense_service.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class CategoryService {

    private final CategoryRepository categoryRepository;

    @Cacheable(value = "categories", key = "'all'")
    public List<Category> getAllCategories() {
        log.info("Fetching all categories from database (cache miss)");
        return categoryRepository.findAll();
    }

    @Cacheable(value = "categories", key = "'default'")
    public List<Category> getDefaultCategories() {
        log.info("Fetching default categories from database (cache miss)");
        return categoryRepository.findByIsDefaultTrue();
    }

    public Category getCategoryById(UUID id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category", id.toString()));
    }

    @Transactional
    public Category createCategory(CategoryRequest request) {
        // Check if category with same name already exists
        if (categoryRepository.findByName(request.getName()).isPresent()) {
            throw new IllegalArgumentException("Category with name '" + request.getName() + "' already exists");
        }

        log.info("Creating new category: {}", request.getName());
        Category category = Category.builder()
                .name(request.getName())
                .description(request.getDescription())
                .icon(request.getIcon())
                .color(request.getColor())
                .categoryType(request.getCategoryType())
                .isDefault(false) // Custom categories are never default
                .build();

        return categoryRepository.save(category);
    }

    @Transactional
    public void seedDefaultCategories() {
        if (categoryRepository.count() > 0) {
            log.info("Categories already exist, skipping seed");
            return;
        }

        log.info("Seeding default categories");
        List<Category> defaultCategories = List.of(
                Category.builder().name("Food & Dining").description("Restaurants, groceries").icon("🍔")
                        .color("#FF6B6B").isDefault(true).categoryType(Category.CategoryType.EXPENSE).build(),
                Category.builder().name("Transportation").description("Gas, public transport").icon("🚗")
                        .color("#4ECDC4").isDefault(true).categoryType(Category.CategoryType.EXPENSE).build(),
                Category.builder().name("Shopping").description("Clothing, electronics").icon("🛍️").color("#95E1D3")
                        .isDefault(true).categoryType(Category.CategoryType.EXPENSE).build(),
                Category.builder().name("Entertainment").description("Movies, games").icon("🎬").color("#F38181")
                        .isDefault(true).categoryType(Category.CategoryType.EXPENSE).build(),
                Category.builder().name("Healthcare").description("Doctor, medicine").icon("🏥").color("#AA96DA")
                        .isDefault(true).categoryType(Category.CategoryType.EXPENSE).build(),
                Category.builder().name("Utilities").description("Electricity, water, internet").icon("💡")
                        .color("#FCBAD3").isDefault(true).categoryType(Category.CategoryType.EXPENSE).build(),
                Category.builder().name("Salary").description("Monthly salary").icon("💰").color("#A8E6CF")
                        .isDefault(true).categoryType(Category.CategoryType.INCOME).build(),
                Category.builder().name("Investment").description("Stocks, dividends").icon("📈").color("#FFD3B6")
                        .isDefault(true).categoryType(Category.CategoryType.INCOME).build(),
                Category.builder().name("Other").description("Miscellaneous").icon("📦").color("#FFAAA5")
                        .isDefault(true).categoryType(Category.CategoryType.BOTH).build());

        categoryRepository.saveAll(defaultCategories);
        log.info("Seeded {} default categories", defaultCategories.size());
    }
}
