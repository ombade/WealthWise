package com.wealthwise.expense_service.controller;

import com.wealthwise.expense_service.dto.CategoryRequest;
import com.wealthwise.expense_service.entity.Category;
import com.wealthwise.expense_service.service.CategoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @GetMapping
    public ResponseEntity<List<Category>> getAllCategories() {
        return ResponseEntity.ok(categoryService.getAllCategories());
    }

    @GetMapping("/default")
    public ResponseEntity<List<Category>> getDefaultCategories() {
        return ResponseEntity.ok(categoryService.getDefaultCategories());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Category> getCategoryById(@PathVariable UUID id) {
        return ResponseEntity.ok(categoryService.getCategoryById(id));
    }

    @PostMapping
    public ResponseEntity<Category> createCategory(@Valid @RequestBody CategoryRequest request) {
        Category category = categoryService.createCategory(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(category);
    }

    @PostMapping("/seed")
    public ResponseEntity<String> seedCategories() {
        categoryService.seedDefaultCategories();
        return ResponseEntity.ok("Categories seeded successfully");
    }
}
