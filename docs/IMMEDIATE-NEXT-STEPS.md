# Immediate Next Steps - START HERE! 🚀

> Your exact step-by-step guide to start coding RIGHT NOW

---

## ❓ ORM Clarification - WE ARE USING ORM

### You asked: "Why are we not using ORM for SQL?"

**We ARE using ORM!** Let me clarify:

| Technology | What It Is | Purpose |
|------------|------------|---------|
| **Spring Data JPA** | ORM Framework | Abstraction over Hibernate |
| **Hibernate** | ORM Implementation | Maps Java objects to database tables |
| **JPA (Java Persistence API)** | Specification | Standard for ORM in Java |

### How It Works

**Instead of writing SQL:**

```sql
-- You DON'T write this
SELECT * FROM expenses WHERE user_id = ? AND amount > ?;
INSERT INTO expenses (id, user_id, amount, description) VALUES (?, ?, ?, ?);
```

**You write Java:**

```java
// You write this instead!
@Entity
@Table(name = "expenses")
public class Expense {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    
    @Column(name = "user_id", nullable = false)
    private UUID userId;
    
    @Column(nullable = false)
    private BigDecimal amount;
    
    private String description;
    
    // Getters/Setters
}

// Repository (NO SQL NEEDED!)
public interface ExpenseRepository extends JpaRepository<Expense, UUID> {
    // Spring Data JPA generates the query automatically!
    List<Expense> findByUserIdAndAmountGreaterThan(UUID userId, BigDecimal amount);
}

// Usage
List<Expense> expenses = expenseRepository.findByUserIdAndAmountGreaterThan(
    userId, 
    new BigDecimal("1000")
);
```

### Magic Behind the Scenes

1. **@Entity** annotation tells Hibernate: "This is a database table"
2. **@Column** maps Java fields to database columns
3. **JpaRepository** gives you CRUD methods for FREE:
   - `save(entity)` → INSERT/UPDATE
   - `findById(id)` → SELECT by ID
   - `findAll()` → SELECT all
   - `delete(entity)` → DELETE
   - Custom queries by method name!

4. **Hibernate generates SQL automatically:**

```java
findByUserIdAndAmountGreaterThan(userId, amount)
// Becomes:
// SELECT * FROM expenses WHERE user_id = ? AND amount > ?
```

### When You'll See SQL in This Project

You'll only write SQL for:

1. **Database schema creation** (CREATE TABLE) - Initial setup
2. **Complex queries** (JOINS across multiple tables) - Use `@Query`
3. **Migrations** (Flyway scripts) - Version control for schema

**99% of the time, you'll use ORM (Spring Data JPA)!**

---

## 🎯 Your First Task: Set Up User Service

### Step 1: Go to Spring Initializr

**URL:** <https://start.spring.io/>

**Configuration:**

| Field | Value |
|-------|-------|
| **Project** | Maven |
| **Language** | Java |
| **Spring Boot** | 3.2.0 (or latest 3.x) |
| **Project Metadata** | |
| Group | `com.wealthwise` |
| Artifact | `user-service` |
| Name | `UserService` |
| Description | `User authentication and management service` |
| Package name | `com.wealthwise.userservice` |
| Packaging | `Jar` |
| Java | `17` |

### Step 2: Add Dependencies

Click "ADD DEPENDENCIES" and search for:

| Dependency | Why We Need It |
|------------|----------------|
| **Spring Web** | REST API controllers |
| **Spring Data JPA** | ORM (Hibernate) |
| **PostgreSQL Driver** | Connect to Neon database |
| **Lombok** | Reduce boilerplate code (@Getter, @Setter, etc.) |
| **Spring Boot DevTools** | Auto-reload during development |
| **Eureka Discovery Client** | Register with Eureka |
| **Spring Security** | Authentication & authorization |
| **Validation** | @Valid, @NotNull annotations |

### Step 3: Generate & Download

1. Click **GENERATE** button
2. Download `user-service.zip`
3. Extract to: `/home/om/Downloads/Java_Project/services/user-service`

### Step 4: Open in IDE

```bash
cd /home/om/Downloads/Java_Project/services/user-service
# If using VS Code:
code .

# If using IntelliJ IDEA:
idea .
```

---

## 📝 Step 5: Configure Application

### Create `application.yml`

Delete `application.properties` and create `application.yml`:

```yaml
server:
  port: 8081
  
spring:
  application:
    name: user-service
  
  # Neon PostgreSQL Configuration
  datasource:
    url: jdbc:postgresql://YOUR-NEON-HOST.neon.tech/wealthwise_user_db?sslmode=require
    username: YOUR_USERNAME
    password: YOUR_PASSWORD
    driver-class-name: org.postgresql.Driver
    
    # Connection Pool (HikariCP)
    hikari:
      maximum-pool-size: 10
      minimum-idle: 2
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000
  
  # JPA/Hibernate Configuration
  jpa:
    hibernate:
      ddl-auto: validate  # Don't auto-create tables (use Flyway)
    show-sql: true  # Print SQL in console (debug only)
    properties:
      hibernate:
        dialect: org.hibernate.dialect.PostgreSQLDialect
        format_sql: true
  
  # Flyway Migration
  flyway:
    enabled: true
    baseline-on-migrate: true
    locations: classpath:db/migration

# Eureka Client Configuration  
eureka:
  client:
    service-url:
      defaultZone: http://localhost:8761/eureka/
    register-with-eureka: true
    fetch-registry: true
  instance:
    prefer-ip-address: true
    instance-id: ${spring.application.name}:${random.value}

# Logging
logging:
  level:
    com.wealthwise: DEBUG
    org.hibernate.SQL: DEBUG
    org.hibernate.type.descriptor.sql.BasicBinder: TRACE
```

### Get Your Neon Database URL

1. Go to <https://console.neon.tech/>
2. Create a new project: "WealthWise"
3. Create database: `wealthwise_user_db`
4. Copy connection string
5. Replace in `application.yml`

---

## 📊 Step 6: Create Database Schema

### Create Migration File

**File:** `src/main/resources/db/migration/V1__init_user_schema.sql`

```sql
-- Create users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    is_email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT email_lowercase CHECK (email = LOWER(email)),
    CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$')
);

-- Create roles table
CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT
);

-- Seed default roles
INSERT INTO roles (name, description) VALUES
    ('ROLE_USER', 'Standard user'),
    ('ROLE_PREMIUM', 'Premium user'),
    ('ROLE_ADMIN', 'Administrator');

-- Create user_roles junction table
CREATE TABLE user_roles (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role_id INTEGER REFERENCES roles(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, role_id)
);

-- Create indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);

-- Create function to auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
CREATE TRIGGER trigger_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
```

---

## 💻 Step 7: Create Java Entities

### User Entity

**File:** `src/main/java/com/wealthwise/userservice/entity/User.java`

```java
package com.wealthwise.userservice.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    
    @Column(nullable = false, unique = true)
    private String email;
    
    @Column(name = "password_hash", nullable = false)
    private String passwordHash;
    
    @Column(name = "first_name", nullable = false)
    private String firstName;
    
    @Column(name = "last_name", nullable = false)
    private String lastName;
    
    @Column(name = "phone_number")
    private String phoneNumber;
    
    @Column(name = "is_active")
    private Boolean isActive = true;
    
    @Column(name = "is_email_verified")
    private Boolean isEmailVerified = false;
    
    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "user_roles",
        joinColumns = @JoinColumn(name = "user_id"),
        inverseJoinColumns = @JoinColumn(name = "role_id")
    )
    @Builder.Default
    private Set<Role> roles = new HashSet<>();
    
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
```

### Role Entity

**File:** `src/main/java/com/wealthwise/userservice/entity/Role.java`

```java
package com.wealthwise.userservice.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "roles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Role {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, unique = true)
    private String name;
    
    private String description;
}
```

---

## 🗄️ Step 8: Create Repositories

### UserRepository

**File:** `src/main/java/com/wealthwise/userservice/repository/UserRepository.java`

```java
package com.wealthwise.userservice.repository;

import com.wealthwise.userservice.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {
    
    // Spring Data JPA generates query automatically!
    Optional<User> findByEmail(String email);
    
    boolean existsByEmail(String email);
}
```

---

## ▶️ Step 9: RUN THE APPLICATION

### Start Eureka First

If you haven't created Eureka yet, that's okay. For now, disable Eureka in `application.yml`:

```yaml
eureka:
  client:
    enabled: false  # Add this line temporarily
```

### Run User Service

```bash
cd /home/om/Downloads/Java_Project/services/user-service
./mvnw spring-boot:run
```

**Or in IDE:** Run `UserServiceApplication.java`

### Check Logs

You should see:

```
Started UserServiceApplication in X seconds
```

### Verify Database Connection

Check logs for:

```
HikariPool-1 - Start completed.
```

This means you're connected to Neon! 🎉

---

## 🧪 Step 10: Test with a Simple Controller

**File:** `src/main/java/com/wealthwise/userservice/controller/TestController.java`

```java
package com.wealthwise.userservice.controller;

import com.wealthwise.userservice.entity.User;
import com.wealthwise.userservice.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/test")
@RequiredArgsConstructor
public class TestController {
    
    private final UserRepository userRepository;
    
    @GetMapping("/users")
    public List<User> getAllUsers() {
        return userRepository.findAll();  // ORM magic!
    }
    
    @PostMapping("/users")
    public User createUser(@RequestBody User user) {
        return userRepository.save(user);  // ORM saves automatically!
    }
}
```

### Test It

**Create a user:**

```bash
curl -X POST http://localhost:8081/api/test/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "passwordHash": "temporary",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

**Get all users:**

```bash
curl http://localhost:8081/api/test/users
```

**If this works, YOU'RE USING ORM! 🎉**

---

## 📋 Summary of Technologies in User Service

| Technology | Version | Purpose |
|------------|---------|---------|
| Spring Boot | 3.2.0 | Framework |
| Spring Data JPA | (included) | **ORM Layer** |
| Hibernate | (included) | **ORM Implementation** |
| PostgreSQL Driver | (included) | Database connection |
| Neon PostgreSQL | Cloud | Database hosting |
| Flyway | (included) | Database migrations |
| Lombok | (included) | Reduce boilerplate |

---

## ✅ What You've Accomplished

By completing these steps, you have:

1. ✅ Created your first microservice
2. ✅ Connected to Neon PostgreSQL cloud database
3. ✅ Used **Spring Data JPA (ORM)** - NO manual SQL!
4. ✅ Created entities with JPA annotations
5. ✅ Used repository pattern
6. ✅ Set up database migrations with Flyway
7. ✅ Created a working REST API

---

## 🚀 Next Steps

1. **Remove test controller** (we'll build proper auth next)
2. **Follow Day 1 plan** from 5-DAY-IMPLEMENTATION-PLAN.md
3. **Create proper UserService and AuthController**
4. **Implement JWT authentication**

---

## 🤔 Common Questions

**Q: Do I need to write SQL queries?**  
A: No! Spring Data JPA generates them. Only write SQL for complex reports.

**Q: Where does Hibernate come from?**  
A: Spring Data JPA includes Hibernate automatically.

**Q: Can I see the generated SQL?**  
A: Yes! Set `spring.jpa.show-sql: true` in application.yml

**Q: What if I need a complex query?**  
A: Use `@Query` annotation:

```java
@Query("SELECT e FROM Expense e WHERE e.userId = :userId AND e.amount > :amount")
List<Expense> findExpensiveTransactions(@Param("userId") UUID userId, 
                                        @Param("amount") BigDecimal amount);
```

---

**You're ready to code! Start with Step 1 above. 💪**
