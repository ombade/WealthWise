# Industry Best Practices - Learning Guide

> Everything you need to know about industry-standard practices demonstrated in WealthWise

---

## 🎯 SOLID Principles Explained

### 1. Single Responsibility Principle (SRP)

**Definition:** A class should have only ONE reason to change.

**Bad Example:**
```java
// ❌ This class has multiple responsibilities
public class UserService {
    public void createUser(User user) {
        // 1. Validate user
        if (user.getEmail() == null) throw new ValidationException();
        
        // 2. Hash password
        String hashedPassword = BCrypt.hashpw(user.getPassword(), BCrypt.gensalt());
        user.setPassword(hashedPassword);
        
        // 3. Save to database
        userRepository.save(user);
        
        // 4. Send email
        emailService.sendWelcomeEmail(user.getEmail());
        
        // 5. Log activity
        activityLogger.log("User created: " + user.getId());
    }
}
```

**Good Example:**
```java
// ✅ Separated responsibilities

// 1. Validation
@Component
public class UserValidator {
    public void validate(User user) {
        if (user.getEmail() == null || !user.getEmail().contains("@")) {
            throw new ValidationException("Invalid email");
        }
        if (user.getPassword().length() < 8) {
            throw new ValidationException("Password too short");
        }
    }
}

// 2. Password handling
@Component
public class PasswordEncoder {
    public String encode(String rawPassword) {
        return BCrypt.hashpw(rawPassword, BCrypt.gensalt());
    }
}

// 3. Email notifications
@Component
public class EmailNotificationService {
    public void sendWelcomeEmail(String email) {
        // Email logic
    }
}

// 4. Main service (orchestrates)
@Service
public class UserService {
    private final UserValidator validator;
    private final PasswordEncoder passwordEncoder;
    private final UserRepository repository;
    private final EmailNotificationService emailService;
    
    public User createUser(CreateUserDTO dto) {
        // Validate
        validator.validate(dto.toEntity());
        
        // Hash password
        String hashedPassword = passwordEncoder.encode(dto.getPassword());
        
        // Save
        User user = User.builder()
            .email(dto.getEmail())
            .password(hashedPassword)
            .build();
        User saved = repository.save(user);
        
        // Notify (async)
        emailService.sendWelcomeEmail(saved.getEmail());
        
        return saved;
    }
}
```

**Benefits:**
- Easier to test each component
- Changes to email logic don't affect validation
- Can reuse PasswordEncoder across services

---

### 2. Open/Closed Principle (OCP)

**Definition:** Classes should be OPEN for extension, CLOSED for modification.

**Scenario:** Different banks have different PDF formats

**Bad Example:**
```java
// ❌ Need to modify this class for every new bank
public class BankStatementParser {
    public List<Transaction> parse(File pdf, String bankName) {
        if (bankName.equals("ICICI")) {
            // ICICI parsing logic
        } else if (bankName.equals("HDFC")) {
            // HDFC parsing logic
        } else if (bankName.equals("SBI")) {
            // SBI parsing logic
        }
        // Adding new bank? Modify this method!
    }
}
```

**Good Example:**
```java
// ✅ Using Strategy Pattern

// Interface (contract)
public interface BankStatementParser {
    List<Transaction> parse(File pdf);
    boolean supports(String bankName);
}

// ICICI implementation
@Component
public class ICICIBankParser implements BankStatementParser {
    @Override
    public List<Transaction> parse(File pdf) {
        // ICICI-specific logic
        Pattern pattern = Pattern.compile("(\\d{2}/\\d{2}/\\d{4})\\s+(.+?)\\s+(\\d+\\.\\d{2})");
        // ... parsing
    }
    
    @Override
    public boolean supports(String bankName) {
        return "ICICI".equalsIgnoreCase(bankName);
    }
}

// HDFC implementation
@Component
public class HDFCBankParser implements BankStatementParser {
    @Override
    public List<Transaction> parse(File pdf) {
        // HDFC-specific logic
    }
    
    @Override
    public boolean supports(String bankName) {
        return "HDFC".equalsIgnoreCase(bankName);
    }
}

// Factory to select parser
@Component
public class BankParserFactory {
    
    private final List<BankStatementParser> parsers;
    
    // Spring auto-injects ALL implementations
    public BankParserFactory(List<BankStatementParser> parsers) {
        this.parsers = parsers;
    }
    
    public BankStatementParser getParser(String bankName) {
        return parsers.stream()
            .filter(p -> p.supports(bankName))
            .findFirst()
            .orElseThrow(() -> new UnsupportedBankException(bankName));
    }
}

// Usage
public class DocumentService {
    private final BankParserFactory factory;
    
    public List<Transaction> parseStatement(File pdf, String bankName) {
        BankStatementParser parser = factory.getParser(bankName);
        return parser.parse(pdf);
    }
}
```

**Benefits:**
- Adding new bank? Just create new class implementing `BankStatementParser`
- No modifications to existing code
- Spring auto-discovers new implementations

---

### 3. Liskov Substitution Principle (LSP)

**Definition:** Subtypes must be substitutable for their base types without altering correctness.

**Example: Different price data sources**

```java
// Interface
public interface StockPriceProvider {
    BigDecimal getCurrentPrice(String symbol);
}

// Yahoo Finance implementation
@Component
@Primary  // Default implementation
public class YahooFinancePriceProvider implements StockPriceProvider {
    @Override
    public BigDecimal getCurrentPrice(String symbol) {
        // API call to Yahoo Finance
        return yahooClient.getQuote(symbol).getPrice();
    }
}

// Alpha Vantage implementation
@Component
public class AlphaVantagePriceProvider implements StockPriceProvider {
    @Override
    public BigDecimal getCurrentPrice(String symbol) {
        // API call to Alpha Vantage
        return alphaVantageClient.getPrice(symbol);
    }
}

// Cached implementation (decorator pattern)
@Component
public class CachedPriceProvider implements StockPriceProvider {
    
    private final StockPriceProvider delegate;
    private final RedisTemplate<String, BigDecimal> redis;
    
    public CachedPriceProvider(@Qualifier("yahooFinancePriceProvider") StockPriceProvider delegate,
                               RedisTemplate<String, BigDecimal> redis) {
        this.delegate = delegate;
        this.redis = redis;
    }
    
    @Override
    public BigDecimal getCurrentPrice(String symbol) {
        // Check cache first
        BigDecimal cachedPrice = redis.opsForValue().get("price:" + symbol);
        if (cachedPrice != null) {
            return cachedPrice;
        }
        
        // Fetch from delegate
        BigDecimal price = delegate.getCurrentPrice(symbol);
        
        // Cache for 15 minutes
        redis.opsForValue().set("price:" + symbol, price, Duration.ofMinutes(15));
        
        return price;
    }
}

// Usage - any implementation works
@Service
public class PortfolioService {
    
    private final StockPriceProvider priceProvider;
    
    // Spring injects any implementation
    public PortfolioService(StockPriceProvider priceProvider) {
        this.priceProvider = priceProvider;
    }
    
    public BigDecimal calculatePortfolioValue(List<Holding> holdings) {
        return holdings.stream()
            .map(h -> priceProvider.getCurrentPrice(h.getSymbol())
                .multiply(BigDecimal.valueOf(h.getQuantity())))
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
```

**Benefits:**
- Can swap implementations (testing, fallback)
- Caching layer transparent to caller
- Easy A/B testing (Yahoo vs Alpha Vantage)

---

### 4. Interface Segregation Principle (ISP)

**Definition:** Clients shouldn't depend on interfaces they don't use.

**Bad Example:**
```java
// ❌ Fat interface
public interface TransactionOperations {
    void create(Transaction t);
    void update(Transaction t);
    void delete(String id);
    void sendEmailNotification(String id);
    void exportToPDF(List<Transaction> transactions);
    void generateAnalytics(String userId);
}

// Some clients only need CRUD, not analytics!
```

**Good Example:**
```java
// ✅ Segregated interfaces

public interface TransactionRepository {
    Transaction save(Transaction t);
    Optional<Transaction> findById(String id);
    void deleteById(String id);
}

public interface TransactionNotificationService {
    void sendCreatedNotification(Transaction t);
    void sendDeletedNotification(String id);
}

public interface TransactionExportService {
    byte[] exportToPDF(List<Transaction> transactions);
    byte[] exportToExcel(List<Transaction> transactions);
}

public interface TransactionAnalyticsService {
    MonthlyStats getMonthlyAnalytics(String userId);
}

// Clients only depend on what they need
@Service
public class ExpenseService {
    private final TransactionRepository repo;  // Only CRUD
    
    public Transaction create(Transaction t) {
        return repo.save(t);
    }
}

@Service
public class AnalyticsService {
    private final TransactionAnalyticsService analytics;  // Only analytics
    
    public MonthlyStats getStats(String userId) {
        return analytics.getMonthlyAnalytics(userId);
    }
}
```

---

### 5. Dependency Inversion Principle (DIP)

**Definition:** Depend on abstractions (interfaces), not concrete implementations.

**Bad Example:**
```java
// ❌ Depends on concrete class
@Service
public class ExpenseService {
    private final PostgresExpenseRepository repository;  // Concrete!
    
    public ExpenseService() {
        this.repository = new PostgresExpenseRepository();  // Tightly coupled
    }
}
```

**Good Example:**
```java
// ✅ Depends on abstraction

// Interface (abstraction)
public interface ExpenseRepository extends JpaRepository<Expense, UUID> {
    List<Expense> findByUserId(UUID userId);
}

// Implementation (Spring Data JPA generates this automatically)
// @Repository annotation makes it a Spring bean

@Service
public class ExpenseService {
    
    private final ExpenseRepository repository;  // Interface, not concrete class
    
    // Constructor injection (recommended)
    public ExpenseService(ExpenseRepository repository) {
        this.repository = repository;
    }
    
    public List<Expense> getUserExpenses(UUID userId) {
        return repository.findByUserId(userId);
    }
}
```

**Benefits:**
- Easy to mock in tests: `@MockBean ExpenseRepository`
- Can swap implementations (e.g., MongoDB instead of PostgreSQL)
- Testable without database

---

## 🧹 DRY Principle (Don't Repeat Yourself)

### Example 1: Base Entity Class

**Problem:** Every entity has `id`, `createdAt`, `updatedAt`

**Solution:**
```java
// Base class with common fields
@MappedSuperclass
public abstract class BaseEntity {
    
    @Id
    @GeneratedValue(generator = "UUID")
    @GenericGenerator(name = "UUID", strategy = "org.hibernate.id.UUIDGenerator")
    private UUID id;
    
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @Column(nullable = false)
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
    
    // Getters/Setters
}

// Use in entities
@Entity
@Table(name = "expenses")
public class Expense extends BaseEntity {  // Inherits id, createdAt, updatedAt
    private BigDecimal amount;
    private String description;
    // ...
}
```

### Example 2: Global Exception Handler

**Problem:** Same error handling in every controller

**Solution:**
```java
@RestControllerAdvice
public class GlobalExceptionHandler {
    
    @ExceptionHandler(ValidationException.class)
    public ResponseEntity<ErrorResponse> handleValidation(ValidationException ex) {
        return ResponseEntity.badRequest().body(
            new ErrorResponse("VALIDATION_ERROR", ex.getMessage())
        );
    }
    
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(ResourceNotFoundException ex) {
        return ResponseEntity.status(404).body(
            new ErrorResponse("NOT_FOUND", ex.getMessage())
        );
    }
    
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneric(Exception ex) {
        log.error("Unexpected error", ex);
        return ResponseEntity.status(500).body(
            new ErrorResponse("INTERNAL_ERROR", "An error occurred")
        );
    }
}
```

Now ALL controllers get consistent error responses!

---

## 📚 Design Patterns Used

### 1. Repository Pattern

**What:** Abstraction over data access

```java
public interface ExpenseRepository extends JpaRepository<Expense, UUID> {
    List<Expense> findByUserIdAndTransactionDateBetween(
        UUID userId, 
        LocalDate start, 
        LocalDate end
    );
    
    @Query("SELECT e FROM Expense e WHERE e.userId = :userId AND e.amount > :amount")
    List<Expense> findLargeExpenses(@Param("userId") UUID userId, 
                                   @Param("amount") BigDecimal amount);
}
```

**Benefits:** Abstract database operations, easy to test, swap DB

---

### 2. DTO Pattern

**What:** Separate API models from domain models

```java
// Domain model (database entity)
@Entity
public class User {
    private UUID id;
    private String email;
    private String passwordHash;  // Never expose this!
    private Set<Role> roles;
}

// DTO (API response)
public record UserDTO(
    UUID id,
    String email,
    String firstName,
    String lastName,
    List<String> roles  // Just role names
) {}

// Mapper
@Component
public class UserMapper {
    public UserDTO toDTO(User user) {
        return new UserDTO(
            user.getId(),
            user.getEmail(),
            user.getFirstName(),
            user.getLastName(),
            user.getRoles().stream()
                .map(Role::getName)
                .toList()
        );
    }
}
```

**Benefits:**
- Security (don't expose password hash)
- Flexibility (API structure independent of DB)
- Versioning (different DTOs for different API versions)

---

### 3. Factory Pattern

Already shown in BankParserFactory above

---

### 4. Observer Pattern (Event-Driven)

```java
// Event
public record ExpenseCreatedEvent(
    UUID expenseId,
    UUID userId,
    BigDecimal amount,
    String category,
    LocalDate date
) {}

// Publisher
@Service
public class ExpenseService {
    private final ApplicationEventPublisher eventPublisher;
    
    public Expense create(Expense expense) {
        Expense saved = repository.save(expense);
        
        // Publish event
        eventPublisher.publishEvent(new ExpenseCreatedEvent(
            saved.getId(),
            saved.getUserId(),
            saved.getAmount(),
            saved.getCategory().getName(),
            saved.getTransactionDate()
        ));
        
        return saved;
    }
}

// Listener 1: Update budget
@Component
public class BudgetListener {
    @EventListener
    public void handleExpenseCreated(ExpenseCreatedEvent event) {
        budgetService.updateBudget(event.userId(), event.amount());
    }
}

// Listener 2: Send notification
@Component
public class NotificationListener {
    @EventListener
    @Async  // Don't block
    public void handleExpenseCreated(ExpenseCreatedEvent event) {
        if (event.amount().compareTo(new BigDecimal("10000")) > 0) {
            emailService.sendAlert(event.userId(), "Large expense detected!");
        }
    }
}
```

---

## 🧪 Testing Best Practices

### Unit Tests
```java
@ExtendWith(MockitoExtension.class)
class ExpenseServiceTest {
    
    @Mock
    private ExpenseRepository repository;
    
    @Mock
    private EventPublisher eventPublisher;
    
    @InjectMocks
    private ExpenseService expenseService;
    
    @Test
    void createExpense_shouldSaveAndPublishEvent() {
        // Given
        Expense expense = new Expense();
        expense.setAmount(new BigDecimal("100"));
        
        when(repository.save(any())).thenReturn(expense);
        
        // When
        Expense result = expenseService.create(expense);
        
        // Then
        assertThat(result).isNotNull();
        verify(repository).save(expense);
        verify(eventPublisher).publishCreated(expense);
    }
}
```

### Integration Tests (with TestContainers)
```java
@SpringBootTest
@Testcontainers
class ExpenseServiceIntegrationTest {
    
    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:15")
        .withDatabaseName("test_db");
    
    @DynamicPropertySource
    static void configureProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
    }
    
    @Autowired
    private ExpenseService service;
    
    @Test
    void createExpense_shouldPersistToDatabase() {
        Expense expense = new Expense();
        expense.setAmount(new BigDecimal("50.00"));
        
        Expense saved = service.create(expense);
        
        assertThat(saved.getId()).isNotNull();
    }
}
```

---

## 📊 Key Metrics to Track

| Metric | Tool | Target |
|--------|------|--------|
| Code Coverage | JaCoCo | > 80% |
| API Response Time | Prometheus | < 200ms (p95) |
| Error Rate | Grafana | < 1% |
| Database Query Time | Hibernate Stats | < 50ms (avg) |
| Kafka Consumer Lag | Kafka Manager | < 100 messages |

---

## 🎓 Interview Talking Points

When discussing this project:

1. **SOLID:** "I applied SRP by separating validation, encoding, and persistence into different classes"
2. **DRY:** "I created a BaseEntity class to avoid repeating id/timestamp fields"
3. **Design Patterns:** "Used Strategy pattern for different bank parsers, easy to extend"
4. **Testing:** "Wrote unit tests with Mockito, integration tests with TestContainers"
5. **Performance:** "Implemented caching with Redis, reduced API calls by 80%"
6. **Scalability:** "Event-driven with Kafka, services can scale independently"
7. **Security:** "JWT with RS256, stateless authentication, rate limiting"

This demonstrates production-level thinking! 🚀
