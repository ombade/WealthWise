# Database Design - WealthWise

> Comprehensive database schema design with Neon PostgreSQL

---

## 🎯 Database Strategy

### Why Database-per-Service?

**Industry Practice:** Each microservice owns its database to ensure:
- **Loose Coupling:** Services can evolve independently
- **Scalability:** Scale databases based on service needs
- **Fault Isolation:** Database failure in one service doesn't affect others
- **Technology Flexibility:** Use different databases if needed (PostgreSQL, MongoDB, etc.)

**Trade-offs:**
- ✅ Independence and scalability
- ❌ No foreign key constraints across services
- ❌ Distributed transactions are complex (use Saga pattern)

---

## 🗄️ Database Overview

### Using Neon PostgreSQL

**Why Neon?**
- **Serverless:** Auto-scaling, pay per use
- **Branching:** Instant database branches for staging/testing
- **Fast:** Separation of storage and compute
- **Free Tier:** Great for learning and development
- **Connection Pooling:** Built-in pgBouncer

**Connection Configuration:**
```yaml
spring:
  datasource:
    url: jdbc:postgresql://ep-xyz.us-east-2.aws.neon.tech/wealthwise_db?sslmode=require
    username: ${DB_USERNAME}
    password: ${DB_PASSWORD}
    driver-class-name: org.postgresql.Driver
    hikari:
      maximum-pool-size: 10
      minimum-idle: 2
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000
  
  jpa:
    hibernate:
      ddl-auto: validate  # Never use 'update' in production!
    show-sql: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.PostgreSQLDialect
        format_sql: true
        use_sql_comments: true
```

**Multi-Database Setup:**
Each service connects to its own Neon database:
- `wealthwise_user_db` - User Service
- `wealthwise_expense_db` - Expense Service
- `wealthwise_stock_db` - Stock Service
- `wealthwise_document_db` - Document Service
- `wealthwise_ai_db` - AI Service

---

## 📊 Database Schemas

### 1. User Service Database (`wealthwise_user_db`)

#### **users** table
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL, -- BCrypt hash
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20),
    date_of_birth DATE,
    profile_picture_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    is_email_verified BOOLEAN DEFAULT FALSE,
    email_verification_token VARCHAR(255),
    password_reset_token VARCHAR(255),
    password_reset_expiry TIMESTAMP,
    last_login_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT email_lowercase CHECK (email = LOWER(email)),
    CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$')
);

-- Indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_email_verification_token ON users(email_verification_token);
CREATE INDEX idx_users_password_reset_token ON users(password_reset_token);
```

**Learning Points:**
- `UUID` instead of auto-increment: Better for distributed systems, no conflicts
- `UNIQUE` constraint on email: Business rule enforcement
- `CHECK` constraints: Data validation at database level
- Indexes on frequently queried columns: Faster lookups
- `created_at`/`updated_at`: Audit trail (use triggers to auto-update)

#### **roles** table
```sql
CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO roles (name, description) VALUES
    ('ROLE_USER', 'Standard user with basic features'),
    ('ROLE_PREMIUM', 'Premium user with advanced features'),
    ('ROLE_ADMIN', 'Administrator with full access');
```

#### **user_roles** table (Many-to-Many)
```sql
CREATE TABLE user_roles (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role_id INTEGER REFERENCES roles(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    PRIMARY KEY (user_id, role_id)
);

CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);
```

**Learning Point:**
- **Junction Table:** Implements many-to-many relationship
- **Composite Primary Key:** Prevents duplicate role assignments
- **CASCADE Delete:** When user deleted, roles are automatically removed

#### **refresh_tokens** table
```sql
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(512) NOT NULL UNIQUE,
    expiry_date TIMESTAMP NOT NULL,
    is_revoked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT expiry_in_future CHECK (expiry_date > created_at)
);

CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_token ON refresh_tokens(token);
CREATE INDEX idx_refresh_tokens_expiry ON refresh_tokens(expiry_date);
```

---

### 2. Expense Service Database (`wealthwise_expense_db`)

#### **categories** table
```sql
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    type VARCHAR(20) NOT NULL, -- 'DEBIT' or 'CREDIT'
    icon VARCHAR(50),
    color VARCHAR(7), -- Hex color: #FF5733
    description TEXT,
    is_system BOOLEAN DEFAULT FALSE, -- System categories can't be deleted
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT valid_type CHECK (type IN ('DEBIT', 'CREDIT')),
    CONSTRAINT valid_hex_color CHECK (color ~* '^#[0-9A-F]{6}$')
);

-- Seed data
INSERT INTO categories (name, type, icon, color, is_system) VALUES
    ('Food & Dining', 'DEBIT', 'utensils', '#FF6B6B', TRUE),
    ('Transportation', 'DEBIT', 'car', '#4ECDC4', TRUE),
    ('Shopping', 'DEBIT', 'shopping-bag', '#45B7D1', TRUE),
    ('Entertainment', 'DEBIT', 'film', '#FFA07A', TRUE),
    ('Bills & Utilities', 'DEBIT', 'file-text', '#98D8C8', TRUE),
    ('Healthcare', 'DEBIT', 'heart', '#FF6B9D', TRUE),
    ('Education', 'DEBIT', 'book', '#95E1D3', TRUE),
    ('Salary', 'CREDIT', 'briefcase', '#4CAF50', TRUE),
    ('Investment Returns', 'CREDIT', 'trending-up', '#2196F3', TRUE),
    ('Other Income', 'CREDIT', 'dollar-sign', '#9C27B0', TRUE);
```

#### **transactions** table (Core table)
```sql
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL, -- FK to users service (no DB constraint - microservice pattern)
    type VARCHAR(20) NOT NULL,
    amount NUMERIC(15, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'INR',
    category_id INTEGER REFERENCES categories(id),
    sub_category VARCHAR(100),
    description TEXT NOT NULL,
    transaction_date DATE NOT NULL,
    source VARCHAR(50) DEFAULT 'MANUAL', -- MANUAL, BANK_STATEMENT, EMAIL, API
    source_document_id UUID, -- FK to document service (logical, not DB constraint)
    tags TEXT[], -- Array of tags
    notes TEXT,
    is_recurring BOOLEAN DEFAULT FALSE,
    recurring_frequency VARCHAR(20), -- DAILY, WEEKLY, MONTHLY, YEARLY
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT valid_type CHECK (type IN ('DEBIT', 'CREDIT')),
    CONSTRAINT positive_amount CHECK (amount > 0),
    CONSTRAINT valid_currency CHECK (currency IN ('INR', 'USD', 'EUR', 'GBP')),
    CONSTRAINT valid_source CHECK (source IN ('MANUAL', 'BANK_STATEMENT', 'EMAIL', 'API')),
    CONSTRAINT recurring_check CHECK (
        (is_recurring = FALSE AND recurring_frequency IS NULL) OR
        (is_recurring = TRUE AND recurring_frequency IS NOT NULL)
    )
);

-- Indexes for performance (CRITICAL for queries)
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_date ON transactions(transaction_date);
CREATE INDEX idx_transactions_category ON transactions(category_id);
CREATE INDEX idx_transactions_user_date ON transactions(user_id, transaction_date DESC);
CREATE INDEX idx_transactions_user_category_date ON transactions(user_id, category_id, transaction_date);
CREATE INDEX idx_transactions_tags ON transactions USING GIN(tags); -- GIN index for array search
```

**Learning Points:**
- **NUMERIC(15,2):** Precise decimal storage (never use FLOAT for money!)
- **CHECK Constraints:** Multiple business rules enforced at DB level
- **Array Data Type:** PostgreSQL-specific, efficient for tags
- **Composite Indexes:** Optimize common query patterns (user + date)
- **GIN Index:** Fast array element searches
- **No Foreign Key to Other Services:** Microservices pattern (validate in code)

#### **budgets** table
```sql
CREATE TABLE budgets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    category_id INTEGER REFERENCES categories(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    amount NUMERIC(15, 2) NOT NULL,
    period VARCHAR(20) NOT NULL, -- MONTHLY, QUARTERLY, YEARLY
    start_date DATE NOT NULL,
    end_date DATE,
    alert_threshold INTEGER DEFAULT 80, -- Alert at 80% of budget
    current_spent NUMERIC(15, 2) DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT positive_amount CHECK (amount > 0),
    CONSTRAINT valid_period CHECK (period IN ('MONTHLY', 'QUARTERLY', 'YEARLY')),
    CONSTRAINT valid_threshold CHECK (alert_threshold BETWEEN 1 AND 100),
    CONSTRAINT valid_date_range CHECK (end_date IS NULL OR end_date > start_date)
);

CREATE INDEX idx_budgets_user_id ON budgets(user_id);
CREATE INDEX idx_budgets_user_active ON budgets(user_id, is_active);
```

**Trigger to Update current_spent:**
```sql
CREATE OR REPLACE FUNCTION update_budget_spent()
RETURNS TRIGGER AS $$
BEGIN
    -- When a transaction is added, update the corresponding budget
    IF TG_OP = 'INSERT' AND NEW.type = 'DEBIT' THEN
        UPDATE budgets
        SET current_spent = current_spent + NEW.amount,
            updated_at = CURRENT_TIMESTAMP
        WHERE user_id = NEW.user_id
          AND category_id = NEW.category_id
          AND is_active = TRUE
          AND NEW.transaction_date BETWEEN start_date AND COALESCE(end_date, '9999-12-31');
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_budget
AFTER INSERT ON transactions
FOR EACH ROW
EXECUTE FUNCTION update_budget_spent();
```

**Learning Point:**
- **Database Triggers:** Auto-update budgets when transactions are added
- **COALESCE:** Handle NULL end_date (ongoing budgets)

---

### 3. Document Service Database (`wealthwise_document_db`)

#### **documents** table
```sql
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    original_file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(50) NOT NULL, -- BANK_STATEMENT, STOCK_STATEMENT, CREDIT_CARD, INVOICE
    file_size_bytes BIGINT NOT NULL,
    mime_type VARCHAR(100),
    s3_bucket VARCHAR(100) NOT NULL,
    s3_key VARCHAR(500) NOT NULL UNIQUE,
    upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processing_status VARCHAR(50) DEFAULT 'PENDING',
    processing_started_at TIMESTAMP,
    processing_completed_at TIMESTAMP,
    error_message TEXT,
    extracted_transactions_count INTEGER DEFAULT 0,
    confidence_score NUMERIC(3, 2), -- 0.00 to 1.00
    metadata JSONB, -- Flexible metadata (bank name, statement period, etc.)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT valid_file_type CHECK (file_type IN ('BANK_STATEMENT', 'STOCK_STATEMENT', 'CREDIT_CARD', 'INVOICE', 'OTHER')),
    CONSTRAINT valid_status CHECK (processing_status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')),
    CONSTRAINT positive_file_size CHECK (file_size_bytes > 0),
    CONSTRAINT valid_confidence CHECK (confidence_score IS NULL OR (confidence_score >= 0 AND confidence_score <= 1))
);

CREATE INDEX idx_documents_user_id ON documents(user_id);
CREATE INDEX idx_documents_status ON documents(processing_status);
CREATE INDEX idx_documents_upload_date ON documents(upload_date DESC);
CREATE INDEX idx_documents_metadata ON documents USING GIN(metadata); -- Fast JSONB queries
```

**Learning Points:**
- **JSONB:** Flexible schema for different document types
- **GIN Index on JSONB:** Enables fast queries on JSON fields
- **s3_key UNIQUE:** Prevents duplicate uploads
- **Confidence Score:** ML/AI quality metric

#### **extracted_transactions** table
```sql
CREATE TABLE extracted_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    transaction_date DATE NOT NULL,
    description TEXT NOT NULL,
    amount NUMERIC(15, 2) NOT NULL,
    transaction_type VARCHAR(20), -- DEBIT or CREDIT
    balance_after_transaction NUMERIC(15, 2),
    raw_data JSONB, -- Original extracted data
    confidence_score NUMERIC(3, 2),
    is_approved BOOLEAN DEFAULT FALSE, -- User confirms this transaction
    approved_at TIMESTAMP,
    expense_transaction_id UUID, -- Linked to expense service (if approved)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT valid_type CHECK (transaction_type IN ('DEBIT', 'CREDIT', 'UNKNOWN'))
);

CREATE INDEX idx_extracted_transactions_document ON extracted_transactions(document_id);
CREATE INDEX idx_extracted_transactions_approved ON extracted_transactions(is_approved);
```

**Workflow:**
1. User uploads document → `processing_status = PENDING`
2. Background job extracts data → Create `extracted_transactions`
3. User reviews → Mark `is_approved = TRUE`
4. Create expense transaction → Store `expense_transaction_id`

---

### 4. Stock Service Database (`wealthwise_stock_db`)

#### **portfolios** table
```sql
CREATE TABLE portfolios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    total_invested NUMERIC(15, 2) DEFAULT 0,
    current_value NUMERIC(15, 2) DEFAULT 0,
    realized_gains NUMERIC(15, 2) DEFAULT 0, -- From sold stocks
    unrealized_gains NUMERIC(15, 2) DEFAULT 0, -- Current holdings
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT unique_user_portfolio_name UNIQUE (user_id, name)
);

CREATE INDEX idx_portfolios_user_id ON portfolios(user_id);
CREATE UNIQUE INDEX idx_portfolios_user_default ON portfolios(user_id, is_default) 
    WHERE is_default = TRUE; -- Only one default portfolio per user
```

**Learning Point:**
- **Partial Unique Index:** Ensures only ONE default portfolio per user

#### **holdings** table
```sql
CREATE TABLE holdings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    portfolio_id UUID NOT NULL REFERENCES portfolios(id) ON DELETE CASCADE,
    symbol VARCHAR(20) NOT NULL, -- RELIANCE.NS, AAPL, etc.
    company_name VARCHAR(200) NOT NULL,
    exchange VARCHAR(50) NOT NULL, -- NSE, BSE, NASDAQ, NYSE
    quantity INTEGER NOT NULL,
    avg_buy_price NUMERIC(15, 4) NOT NULL, -- High precision for stocks
    current_price NUMERIC(15, 4),
    invested_amount NUMERIC(15, 2) GENERATED ALWAYS AS (quantity * avg_buy_price) STORED,
    current_value NUMERIC(15, 2) GENERATED ALWAYS AS (quantity * COALESCE(current_price, avg_buy_price)) STORED,
    unrealized_pnl NUMERIC(15, 2) GENERATED ALWAYS AS (
        (quantity * COALESCE(current_price, avg_buy_price)) - (quantity * avg_buy_price)
    ) STORED,
    unrealized_pnl_percentage NUMERIC(7, 2) GENERATED ALWAYS AS (
        CASE WHEN avg_buy_price > 0 
        THEN ((COALESCE(current_price, avg_buy_price) - avg_buy_price) / avg_buy_price * 100)
        ELSE 0 END
    ) STORED,
    last_price_updated_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT positive_quantity CHECK (quantity > 0),
    CONSTRAINT positive_prices CHECK (avg_buy_price > 0 AND (current_price IS NULL OR current_price > 0)),
    CONSTRAINT unique_portfolio_symbol UNIQUE (portfolio_id, symbol)
);

CREATE INDEX idx_holdings_portfolio ON holdings(portfolio_id);
CREATE INDEX idx_holdings_symbol ON holdings(symbol);
```

**Learning Points:**
- **GENERATED Columns:** Auto-calculated (never manually set)
- **STORED vs VIRTUAL:** STORED saves to disk (faster reads, uses space)
- **High Precision:** NUMERIC(15,4) for accurate stock prices

#### **stock_transactions** table
```sql
CREATE TABLE stock_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    holding_id UUID NOT NULL REFERENCES holdings(id) ON DELETE CASCADE,
    transaction_type VARCHAR(20) NOT NULL,
    quantity INTEGER NOT NULL,
    price_per_unit NUMERIC(15, 4) NOT NULL,
    total_amount NUMERIC(15, 2) GENERATED ALWAYS AS (quantity * price_per_unit) STORED,
    transaction_date DATE NOT NULL,
    broker_name VARCHAR(100),
    broker_fees NUMERIC(10, 2) DEFAULT 0,
    taxes NUMERIC(10, 2) DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT valid_transaction_type CHECK (transaction_type IN ('BUY', 'SELL', 'DIVIDEND', 'BONUS', 'SPLIT')),
    CONSTRAINT positive_quantity CHECK (quantity > 0),
    CONSTRAINT positive_price CHECK (price_per_unit > 0)
);

CREATE INDEX idx_stock_transactions_holding ON stock_transactions(holding_id);
CREATE INDEX idx_stock_transactions_date ON stock_transactions(transaction_date DESC);
```

#### **watchlist** table
```sql
CREATE TABLE watchlist (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    symbol VARCHAR(20) NOT NULL,
    company_name VARCHAR(200) NOT NULL,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    target_price NUMERIC(15, 4),
    notes TEXT,
    
    CONSTRAINT unique_user_watchlist_symbol UNIQUE (user_id, symbol)
);

CREATE INDEX idx_watchlist_user_id ON watchlist(user_id);
```

#### **stock_prices_cache** table (Optional - for historical data)
```sql
CREATE TABLE stock_prices_cache (
    symbol VARCHAR(20) NOT NULL,
    price_date DATE NOT NULL,
    open_price NUMERIC(15, 4) NOT NULL,
    high_price NUMERIC(15, 4) NOT NULL,
    low_price NUMERIC(15, 4) NOT NULL,
    close_price NUMERIC(15, 4) NOT NULL,
    volume BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    PRIMARY KEY (symbol, price_date)
);

CREATE INDEX idx_stock_prices_symbol_date ON stock_prices_cache(symbol, price_date DESC);
```

**Learning Point:**
- **Caching Historical Data:** Avoid repeated API calls
- **Composite Primary Key:** One price per symbol per day

---

### 5. AI Service Database (`wealthwise_ai_db`)

#### **conversations** table
```sql
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    title VARCHAR(200) DEFAULT 'New Conversation',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_conversations_updated_at ON conversations(updated_at DESC);
```

#### **chat_messages** table
```sql
CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL, -- 'user' or 'assistant'
    content TEXT NOT NULL,
    tokens_used INTEGER,
    model VARCHAR(50), -- gpt-4-turbo, llama3, etc.
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT valid_role CHECK (role IN ('user', 'assistant', 'system'))
);

CREATE INDEX idx_chat_messages_conversation ON chat_messages(conversation_id, created_at);
```

#### **ai_insights** table
```sql
CREATE TABLE ai_insights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    insight_type VARCHAR(50) NOT NULL, -- SPENDING_ALERT, SAVING_TIP, INVESTMENT_IDEA
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    priority VARCHAR(20) DEFAULT 'MEDIUM', -- LOW, MEDIUM, HIGH
    is_read BOOLEAN DEFAULT FALSE,
    is_dismissed BOOLEAN DEFAULT FALSE,
    related_data JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT valid_priority CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH'))
);

CREATE INDEX idx_ai_insights_user_id ON ai_insights(user_id, is_read);
CREATE INDEX idx_ai_insights_created_at ON ai_insights(created_at DESC);
```

---

## 🔧 Database Best Practices

### 1. Timestamps & Audit Trails
**Auto-update `updated_at` timestamp:**
```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at
CREATE TRIGGER trigger_update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
```

### 2. Soft Deletes (Optional)
```sql
ALTER TABLE users ADD COLUMN deleted_at TIMESTAMP;

-- Query only active users
SELECT * FROM users WHERE deleted_at IS NULL;
```

### 3. Migrations with Flyway
**File:** `V1__init_user_schema.sql`
```sql
-- Version controlled schema changes
CREATE TABLE users (
    -- schema here
);
```

**Configuration:**
```yaml
spring:
  flyway:
    enabled: true
    baseline-on-migrate: true
    locations: classpath:db/migration
```

### 4. Connection Pooling (HikariCP)
```yaml
spring:
  datasource:
    hikari:
      maximum-pool-size: 10     # Max connections
      minimum-idle: 2           # Min idle connections
      connection-timeout: 30000 # 30 seconds
      idle-timeout: 600000      # 10 minutes
      max-lifetime: 1800000     # 30 minutes
      leak-detection-threshold: 60000 # Detect connection leaks
```

**Learning Point:**
- Don't over-provision pools (more isn't always better)
- For Neon: 10-20 connections per service is usually enough

### 5. Query Optimization
```sql
-- EXPLAIN ANALYZE shows query performance
EXPLAIN ANALYZE
SELECT * FROM transactions 
WHERE user_id = 'abc-123' 
  AND transaction_date BETWEEN '2024-01-01' AND '2024-12-31';

-- Look for "Seq Scan" (bad) vs "Index Scan" (good)
```

---

## 📈 Scaling Strategies

### Read Replicas (Neon Feature)
```yaml
# Master (write)
spring.datasource.url=jdbc:postgresql://main.neon.tech/db

# Replica (read-only)
spring.datasource.read-replica.url=jdbc:postgresql://replica.neon.tech/db
```

### Partitioning (For Large Tables)
```sql
-- Partition transactions by year
CREATE TABLE transactions_2024 PARTITION OF transactions
    FOR VALUES FROM ('2024-01-01') TO ('2025-01-01');
```

### Archival Strategy
```sql
-- Move old data to archive table
CREATE TABLE transactions_archive AS 
SELECT * FROM transactions 
WHERE transaction_date < '2023-01-01';

DELETE FROM transactions 
WHERE transaction_date < '2023-01-01';
```

---

## 🎓 Key Takeaways

1. **Normalization:** Reduce redundancy (categories in separate table)
2. **Denormalization:** Generated columns for performance (current_value)
3. **Indexes:** Essential for performance (always on FK and WHERE/ORDER BY columns)
4. **Constraints:** Enforce business rules at DB level (data integrity)
5. **Triggers:** Auto-update related data (budgets, timestamps)
6. **JSONB:** Flexibility for varying data structures
7. **Database per Service:** Microservices independence
8. **Migrations:** Version control for schema changes (Flyway)
9. **Connection Pooling:** Efficient resource usage
10. **Monitoring:** Track slow queries, connection usage

This schema is production-ready and interview-worthy! 🚀
