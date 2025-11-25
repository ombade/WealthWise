# Microservices Architecture - WealthWise

> Detailed architecture guide with industry best practices

---

## 🏗️ System Architecture Overview

### High-Level Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        WEB[Web Browser]
        MOBILE[Mobile App]
    end
    
    subgraph "Edge Layer"
        GATEWAY[API Gateway :8080<br/>Spring Cloud Gateway<br/>• Authentication<br/>• Rate Limiting<br/>• Routing]
    end
    
    subgraph "Service Discovery"
        EUREKA[Eureka Server :8761<br/>• Service Registration<br/>• Health Checks]
    end
    
    subgraph "Microservices"
        USER[User Service :8081<br/>• Auth & JWT<br/>• User Management]
        EXPENSE[Expense Service :8082<br/>• Transactions<br/>• Budgets]
        DOCUMENT[Document Service :8083<br/>• PDF Processing<br/>• S3 Storage]
        STOCK[Stock Service :8084<br/>• Portfolio<br/>• Market Data]
        AI[AI Service :8085<br/>• Spring AI<br/>• Chatbot]
        ANALYTICS[Analytics Service :8086<br/>• Reporting<br/>• Dashboards]
    end
    
    subgraph "Data Layer - Neon PostgreSQL"
        DB1[(User DB)]
        DB2[(Expense DB)]
        DB3[(Document DB)]
        DB4[(Stock DB)]
        DB5[(AI DB)]
    end
    
    subgraph "Caching & Messaging"
        REDIS[Redis<br/>• Session Store<br/>• Cache]
        KAFKA[Apache Kafka<br/>• Event Streaming]
    end
    
    subgraph "Storage & External"
        S3[MinIO/S3<br/>• Document Storage]
        MARKET[Market APIs<br/>• Yahoo Finance<br/>• Alpha Vantage]
        OPENAI[OpenAI API<br/>• GPT-4]
    end
    
    WEB --> GATEWAY
    MOBILE --> GATEWAY
    GATEWAY --> EUREKA
    
    GATEWAY --> USER
    GATEWAY --> EXPENSE
    GATEWAY --> DOCUMENT
    GATEWAY --> STOCK
    GATEWAY --> AI
    GATEWAY --> ANALYTICS
    
    USER --> DB1
    EXPENSE --> DB2
    DOCUMENT --> DB3
    STOCK --> DB4
    AI --> DB5
    
    USER -.-> EUREKA
    EXPENSE -.-> EUREKA
    DOCUMENT -.-> EUREKA
    STOCK -.-> EUREKA
    AI -.-> EUREKA
    ANALYTICS -.-> EUREKA
    
    EXPENSE --> REDIS
    STOCK --> REDIS
    USER --> REDIS
    
    EXPENSE --> KAFKA
    DOCUMENT --> KAFKA
    STOCK --> KAFKA
    AI --> KAFKA
    
    DOCUMENT --> S3
    STOCK --> MARKET
    AI --> OPENAI
```

---

## 🎯 Microservices Breakdown

### Service Responsibilities Matrix

| Service | Port | Database | Primary Responsibility | Dependencies |
|---------|------|----------|------------------------|--------------|
| **API Gateway** | 8080 | - | Routing, Auth, Rate Limiting | Eureka, Redis |
| **Eureka Server** | 8761 | - | Service Discovery | None |
| **User Service** | 8081 | Neon (user_db) | Authentication, User Management | Redis |
| **Expense Service** | 8082 | Neon (expense_db) | Transactions, Budgets | Kafka, Redis |
| **Document Service** | 8083 | Neon (document_db) | PDF Processing, S3 Storage | Kafka, S3/MinIO |
| **Stock Service** | 8084 | Neon (stock_db) | Portfolio, Market Data | Kafka, Yahoo Finance, Redis |
| **AI Service** | 8085 | Neon (ai_db) | Chatbot, Insights | OpenAI, Kafka |
| **Analytics Service** | 8086 | - (reads from all DBs via APIs) | Reporting, Dashboards | All services |

---

## 🔄 Inter-Service Communication

### Synchronous Communication (REST)

**When to use:** Immediate response needed (e.g., user login, fetch data)

```mermaid
sequenceDiagram
    participant Client
    participant Gateway
    participant ExpenseService
    participant UserService
    
    Client->>Gateway: GET /api/v1/expenses
    Gateway->>Gateway: Validate JWT
    Gateway->>ExpenseService: GET /expenses<br/>(with userId from JWT)
    ExpenseService->>ExpenseService: Query database
    ExpenseService-->>Gateway: Return expenses
    Gateway-->>Client: Return response
```

**Implementation using Feign Client:**

```java
// In Expense Service - calling User Service
@FeignClient(name = "user-service", url = "${user-service.url}")
public interface UserServiceClient {
    
    @GetMapping("/api/internal/users/{userId}")
    UserDTO getUser(@PathVariable String userId);
}

// Usage in service
@Service
public class ExpenseService {
    
    private final UserServiceClient userClient;
    
    public ExpenseDTO createExpense(CreateExpenseDTO dto, String userId) {
        // Validate user exists
        UserDTO user = userClient.getUser(userId);
        
        // Create expense
        Expense expense = expenseRepository.save(dto.toEntity(userId));
        
        return expenseMapper.toDTO(expense);
    }
}
```

**Learning Points:**

- **Feign Client:** Declarative REST client (cleaner than RestTemplate)
- **Circuit Breaker:** Add Resilience4j to handle failures
- **Fallback:** Return cached data if service is down

---

### Asynchronous Communication (Kafka)

**When to use:** Non-critical operations, event notifications, decoupling services

```mermaid
sequenceDiagram
    participant ExpenseService
    participant Kafka
    participant AnalyticsService
    participant AIService
    
    ExpenseService->>Kafka: Publish "expense-created" event
    Note over ExpenseService: Returns immediately<br/>User doesn't wait
    
    Kafka->>AnalyticsService: Consume event
    AnalyticsService->>AnalyticsService: Update aggregations
    
    Kafka->>AIService: Consume event
    AIService->>AIService: Check for spending patterns
    AIService->>AIService: Generate insights if needed
```

**Implementation:**

**Producer (Expense Service):**

```java
@Service
public class ExpenseEventPublisher {
    
    private final KafkaTemplate<String, ExpenseCreatedEvent> kafkaTemplate;
    private static final String TOPIC = "expense-created";
    
    public void publishExpenseCreated(Expense expense) {
        ExpenseCreatedEvent event = ExpenseCreatedEvent.builder()
            .expenseId(expense.getId())
            .userId(expense.getUserId())
            .amount(expense.getAmount())
            .category(expense.getCategory().getName())
            .date(expense.getTransactionDate())
            .timestamp(Instant.now())
            .build();
        
        kafkaTemplate.send(TOPIC, expense.getUserId(), event);
    }
}
```

**Consumer (Analytics Service):**

```java
@Service
public class ExpenseEventConsumer {
    
    @KafkaListener(topics = "expense-created", groupId = "analytics-service")
    public void handleExpenseCreated(ExpenseCreatedEvent event) {
        log.info("Received expense-created event: {}", event);
        
        // Update monthly aggregations
        analyticsService.updateMonthlyStats(
            event.getUserId(), 
            event.getAmount(), 
            event.getCategory()
        );
    }
}
```

**Kafka Configuration:**

```yaml
spring:
  kafka:
    bootstrap-servers: localhost:9092
    consumer:
      group-id: ${spring.application.name}
      auto-offset-reset: earliest
      key-deserializer: org.apache.kafka.common.serialization.StringDeserializer
      value-deserializer: org.springframework.kafka.support.serializer.JsonDeserializer
      properties:
        spring.json.trusted.packages: "*"
    producer:
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.springframework.kafka.support.serializer.JsonSerializer
```

**Learning Points:**

- **Event-Driven:** Services don't directly call each other
- **Loose Coupling:** New consumers can be added without changing producer
- **Scalability:** Kafka handles high throughput
- **Resilience:** Messages are persisted, can be replayed

---

## 🛡️ Security Architecture

### JWT Authentication Flow

```mermaid
sequenceDiagram
    participant Client
    participant Gateway
    participant UserService
    participant Redis
    participant ExpenseService
    
    Client->>Gateway: POST /auth/login<br/>{email, password}
    Gateway->>UserService: Forward request
    UserService->>UserService: Validate credentials (BCrypt)
    UserService->>UserService: Generate JWT (Access + Refresh)
    UserService->>Redis: Store refresh token
    UserService-->>Gateway: Return tokens
    Gateway-->>Client: {accessToken, refreshToken}
    
    Note over Client: Later request with token
    
    Client->>Gateway: GET /expenses<br/>Header: Authorization: Bearer <token>
    Gateway->>Gateway: Validate JWT signature<br/>Extract userId from claims
    Gateway->>ExpenseService: Forward with userId in header
    ExpenseService->>ExpenseService: Get user's expenses
    ExpenseService-->>Gateway: Return data
    Gateway-->>Client: Return response
```

**JWT Structure:**

```json
{
  "header": {
    "alg": "RS256",
    "typ": "JWT"
  },
  "payload": {
    "sub": "user-id-123",
    "email": "user@example.com",
    "roles": ["ROLE_USER"],
    "iat": 1700000000,
    "exp": 1700003600
  },
  "signature": "..."
}
```

**Implementation:**

**User Service - Generate JWT:**

```java
@Service
public class JwtService {
    
    @Value("${jwt.secret}")
    private String secret;
    
    @Value("${jwt.expiration:3600000}") // 1 hour
    private long accessTokenExpiration;
    
    @Value("${jwt.refresh-expiration:604800000}") // 7 days
    private long refreshTokenExpiration;
    
    public String generateAccessToken(User user) {
        return Jwts.builder()
            .setSubject(user.getId().toString())
            .claim("email", user.getEmail())
            .claim("roles", user.getRoles().stream()
                .map(Role::getName)
                .collect(Collectors.toList()))
            .setIssuedAt(new Date())
            .setExpiration(new Date(System.currentTimeMillis() + accessTokenExpiration))
            .signWith(SignatureAlgorithm.HS512, secret)
            .compact();
    }
    
    public String extractUserId(String token) {
        return getClaims(token).getSubject();
    }
    
    public boolean isTokenValid(String token) {
        try {
            getClaims(token);
            return true;
        } catch (JwtException e) {
            return false;
        }
    }
    
    private Claims getClaims(String token) {
        return Jwts.parser()
            .setSigningKey(secret)
            .parseClaimsJws(token)
            .getBody();
    }
}
```

**API Gateway - JWT Filter:**

```java
@Component
public class JwtAuthenticationFilter implements GatewayFilter {
    
    private final JwtService jwtService;
    
    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        
        // Skip authentication for public endpoints
        if (isPublicEndpoint(request.getPath().toString())) {
            return chain.filter(exchange);
        }
        
        // Extract JWT from Authorization header
        String authHeader = request.getHeaders().getFirst("Authorization");
        
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
            return exchange.getResponse().setComplete();
        }
        
        String token = authHeader.substring(7);
        
        // Validate token
        if (!jwtService.isTokenValid(token)) {
            exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
            return exchange.getResponse().setComplete();
        }
        
        // Extract user ID and add to request header
        String userId = jwtService.extractUserId(token);
        ServerHttpRequest modifiedRequest = request.mutate()
            .header("X-User-Id", userId)
            .build();
        
        return chain.filter(exchange.mutate().request(modifiedRequest).build());
    }
    
    private boolean isPublicEndpoint(String path) {
        return path.startsWith("/api/v1/auth/") || 
               path.equals("/actuator/health");
    }
}
```

**Learning Points:**

- **Stateless:** No session storage, scales horizontally
- **Gateway validates:** Other services trust the gateway
- **X-User-Id header:** Services get user context without parsing JWT again
- **RS256 (better):** Use asymmetric keys in production (public key in gateway)

---

## 📊 Service Discovery with Eureka

**Why Service Discovery?**

- **Dynamic IPs:** Services can start on any port/IP (especially in Docker/K8s)
- **Load Balancing:** Distribute requests across multiple instances
- **Health Checks:** Automatically remove unhealthy instances

**Eureka Server:**

```yaml
# eureka-server/application.yml
server:
  port: 8761

eureka:
  client:
    register-with-eureka: false  # Don't register itself
    fetch-registry: false
  server:
    enable-self-preservation: false  # Disable in dev
```

**Eureka Client (Expense Service):**

```yaml
# expense-service/application.yml
eureka:
  client:
    service-url:
      defaultZone: http://localhost:8761/eureka/
    register-with-eureka: true
    fetch-registry: true
  instance:
    prefer-ip-address: true
    lease-renewal-interval-in-seconds: 30
    lease-expiration-duration-in-seconds: 90
```

```java
@SpringBootApplication
@EnableEurekaClient  // or @EnableDiscoveryClient
public class ExpenseServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(ExpenseServiceApplication.class, args);
    }
}
```

**Load-Balanced Feign Client:**

```java
@FeignClient(name = "expense-service")  // Service name from Eureka
public interface ExpenseServiceClient {
    @GetMapping("/api/v1/expenses")
    List<ExpenseDTO> getExpenses();
}
```

**Learning Point:**

- Spring automatically discovers `expense-service` from Eureka
- Multiple instances? Ribbon (or Spring Cloud LoadBalancer) distributes requests

---

## 🔧 Configuration Management

### Spring Cloud Config Server

**Why?**

- **Centralized:** One place for all service configurations
- **Environment-specific:** Dev, staging, production configs
- **Dynamic Refresh:** Update configs without restarting services
- **Version Control:** Git-backed, track changes

**Config Server:**

```yaml
# config-server/application.yml
server:
  port: 8888

spring:
  cloud:
    config:
      server:
        git:
          uri: https://github.com/yourusername/wealthwise-config
          default-label: main
          search-paths: '{application}'
```

**Git Repo Structure:**

```
wealthwise-config/
├── expense-service/
│   ├── expense-service.yml          # Default
│   ├── expense-service-dev.yml      # Development
│   ├── expense-service-prod.yml     # Production
├── user-service/
│   ├── user-service.yml
│   ├── user-service-dev.yml
│   └── user-service-prod.yml
```

**Client (Expense Service):**

```yaml
# expense-service/bootstrap.yml
spring:
  application:
    name: expense-service
  cloud:
    config:
      uri: http://localhost:8888
      fail-fast: true
  profiles:
    active: dev
```

**Refresh Configuration (without restart):**

```java
@RestController
@RefreshScope  // Enable dynamic refresh
public class ExpenseController {
    
    @Value("${expense.max-amount:100000}")
    private BigDecimal maxAmount;
    
    // This value can be updated via POST /actuator/refresh
}
```

```bash
# Update config in Git, then:
curl -X POST http://localhost:8082/actuator/refresh
```

---

## 🚨 Resilience Patterns

### 1. Circuit Breaker (Resilience4j)

**Problem:** If User Service is down, don't keep trying (waste resources)

```java
@Service
public class ExpenseService {
    
    private final UserServiceClient userClient;
    
    @CircuitBreaker(name = "userService", fallbackMethod = "getUserFallback")
    public ExpenseDTO createExpense(CreateExpenseDTO dto, String userId) {
        // This might fail if User Service is down
        UserDTO user = userClient.getUser(userId);
        
        // Create expense
        Expense expense = expenseRepository.save(dto.toEntity(userId));
        return expenseMapper.toDTO(expense);
    }
    
    // Fallback method (same signature + Throwable)
    private ExpenseDTO getUserFallback(CreateExpenseDTO dto, String userId, Throwable t) {
        log.error("User Service unavailable, using fallback", t);
        
        // Still create expense, but skip user validation
        Expense expense = expenseRepository.save(dto.toEntity(userId));
        return expenseMapper.toDTO(expense);
    }
}
```

**Configuration:**

```yaml
resilience4j:
  circuitbreaker:
    instances:
      userService:
        sliding-window-size: 10
        failure-rate-threshold: 50  # Open circuit if 50% fail
        wait-duration-in-open-state: 10s
        permitted-number-of-calls-in-half-open-state: 3
```

**States:**

1. **CLOSED:** Normal operation
2. **OPEN:** Service down, all calls fail fast (use fallback)
3. **HALF_OPEN:** Testing if service recovered

---

### 2. Retry Pattern

```java
@Retry(name = "marketData", fallbackMethod = "getStockPriceFallback")
public BigDecimal getStockPrice(String symbol) {
    return yahooFinanceClient.getPrice(symbol);
}

private BigDecimal getStockPriceFallback(String symbol, Throwable t) {
    // Return cached price
    return redisTemplate.opsForValue().get("stock:price:" + symbol);
}
```

```yaml
resilience4j:
  retry:
    instances:
      marketData:
        max-attempts: 3
        wait-duration: 1s
        exponential-backoff-multiplier: 2  # 1s, 2s, 4s
```

---

### 3. Rate Limiting

```java
@RateLimiter(name = "aiService")
public ChatResponse chat(String message) {
    return chatClient.call(message);
}
```

```yaml
resilience4j:
  ratelimiter:
    instances:
      aiService:
        limit-for-period: 10      # 10 requests
        limit-refresh-period: 1m  # per minute
        timeout-duration: 0       # Fail immediately if limit exceeded
```

---

## 📦 Docker Configuration

### Service Dockerfile (Expense Service)

```dockerfile
FROM eclipse-temurin:17-jdk-alpine AS build

WORKDIR /app

# Copy Maven wrapper and pom.xml
COPY .mvn/ .mvn
COPY mvnw pom.xml ./

# Download dependencies (cached layer)
RUN ./mvnw dependency:go-offline

# Copy source code
COPY src ./src

# Build application
RUN ./mvnw clean package -DskipTests

# Production image
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

# Copy jar from build stage
COPY --from=build /app/target/*.jar app.jar

# Non-root user for security
RUN addgroup -S spring && adduser -S spring -G spring
USER spring:spring

EXPOSE 8082

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:8082/actuator/health || exit 1

ENTRYPOINT ["java", "-jar", "app.jar"]
```

### docker-compose.yml

```yaml
version: '3.8'

services:
  # Infrastructure
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 3s
      retries: 5

  zookeeper:
    image: confluentinc/cp-zookeeper:latest
    environment:
      ZOOKEEPER_CLIENT_PORT: 2181

  kafka:
    image: confluentinc/cp-kafka:latest
    depends_on:
      - zookeeper
    ports:
      - "9092:9092"
    environment:
      KAFKA_ZOOKEEPER_CONNECT: zookeeper:2181
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://localhost:9092
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1

  minio:
    image: minio/minio:latest
    command: server /data --console-address ":9001"
    ports:
      - "9000:9000"
      - "9001:9001"
    environment:
      MINIO_ROOT_USER: admin
      MINIO_ROOT_PASSWORD: password123
    volumes:
      - minio-data:/data

  # Service Discovery
  eureka-server:
    build: ./infrastructure/eureka-server
    ports:
      - "8761:8761"
    environment:
      SPRING_PROFILES_ACTIVE: docker

  # Microservices
  user-service:
    build: ./services/user-service
    depends_on:
      - eureka-server
      - redis
    ports:
      - "8081:8081"
    environment:
      SPRING_PROFILES_ACTIVE: docker
      EUREKA_CLIENT_SERVICE_URL_DEFAULTZONE: http://eureka-server:8761/eureka/
      SPRING_DATASOURCE_URL: ${USER_DB_URL}
      SPRING_DATASOURCE_USERNAME: ${USER_DB_USERNAME}
      SPRING_DATASOURCE_PASSWORD: ${USER_DB_PASSWORD}
      SPRING_REDIS_HOST: redis
      SPRING_REDIS_PORT: 6379

  expense-service:
    build: ./services/expense-service
    depends_on:
      - eureka-server
      - kafka
      - redis
    ports:
      - "8082:8082"
    environment:
      SPRING_PROFILES_ACTIVE: docker
      EUREKA_CLIENT_SERVICE_URL_DEFAULTZONE: http://eureka-server:8761/eureka/
      SPRING_DATASOURCE_URL: ${EXPENSE_DB_URL}
      SPRING_KAFKA_BOOTSTRAP_SERVERS: kafka:9092
      SPRING_REDIS_HOST: redis

  # ... other services

volumes:
  minio-data:
```

**.env file:**

```bash
# Neon Database URLs
USER_DB_URL=jdbc:postgresql://ep-xxx.us-east-2.aws.neon.tech/wealthwise_user_db?sslmode=require
USER_DB_USERNAME=your_username
USER_DB_PASSWORD=your_password

EXPENSE_DB_URL=jdbc:postgresql://ep-yyy.us-east-2.aws.neon.tech/wealthwise_expense_db?sslmode=require
# ... other DB URLs
```

**Run:**

```bash
docker-compose up -d
```

---

## 🎓 Key Architecture Learnings

| Concept | What You Learn | Interview Points |
|---------|----------------|------------------|
| **Microservices** | Service decomposition, bounded contexts | "Separated by business domain (DDD), independent deployment" |
| **API Gateway** | Single entry point, cross-cutting concerns | "Authentication, rate limiting at gateway, not in each service" |
| **Service Discovery** | Dynamic service registration | "No hardcoded IPs, automatic load balancing" |
| **Event-Driven** | Async communication, loose coupling | "Kafka for eventual consistency, Saga pattern for distributed transactions" |
| **Circuit Breaker** | Fault tolerance, graceful degradation | "Prevent cascade failures, fallback to cached data" |
| **Database per Service** | Data independence | "Loose coupling, but need to handle distributed transactions" |
| **Docker** | Containerization, consistency | "Same environment dev→prod, easy scaling" |
| **Config Server** | Externalized configuration | "12-factor app principle, change configs without rebuild" |

This architecture is production-grade and demonstrates SDE-2/SDE-3 level thinking! 🚀
