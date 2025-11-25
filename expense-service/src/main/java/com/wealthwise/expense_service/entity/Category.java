package com.wealthwise.expense_service.entity;

import jakarta.persistence.*;
import lombok.*;

import java.io.Serializable;
import java.util.UUID;

@Entity
@Table(name = "categories")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Category implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true, length = 50)
    private String name;

    @Column(length = 255)
    private String description;

    @Column(length = 20)
    private String icon;

    @Column(length = 7)
    private String color;

    @Enumerated(EnumType.STRING)
    @Column(name = "category_type")
    @Builder.Default
    private CategoryType categoryType = CategoryType.EXPENSE;

    @Builder.Default
    private Boolean isDefault = false;

    public enum CategoryType {
        INCOME, EXPENSE, BOTH
    }
}
