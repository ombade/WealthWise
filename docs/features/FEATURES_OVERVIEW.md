# WealthWise - Features Overview

> A comprehensive guide to all features in the WealthWise Personal Finance Management Platform

---

## 🎯 Core Features

### 1. 📊 Expense & Income Tracker

**What it does:**
Track all your financial transactions manually or automatically through document uploads.

**User Flows:**

```mermaid
graph LR
    A[User] --> B{Add Transaction}
    B --> C[Manual Entry]
    B --> D[Upload Statement]
    C --> E[Select Category]
    E --> F[Add Tags]
    F --> G[Save Transaction]
    D --> H[PDF Processing]
    H --> I[Auto-Extract Transactions]
    I --> J[Review & Confirm]
    J --> G
    G --> K[Transaction Saved]
    K --> L[Budget Updated]
    K --> M[Analytics Updated]
```

**Key Features:**

| Feature | Description | Industry Practice |
|---------|-------------|-------------------|
| **Manual Entry** | Add expenses/income with date, amount, category | CRUD operations with validation |
| **Auto-Categorization** | AI suggests categories based on description | Machine Learning classification |
| **Tags** | Custom tags for better organization | Flexible taxonomy system |
| **Recurring Transactions** | Set up monthly bills (rent, subscriptions) | Scheduled jobs with cron |
| **Bulk Import** | Upload CSV files | Batch processing |
| **Search & Filter** | Filter by date, category, amount range | Indexed database queries |
| **Budget Tracking** | Set monthly budgets per category | Real-time aggregation |
| **Budget Alerts** | Get notified when approaching limits | Event-driven notifications |

**API Endpoints:**
```
POST   /api/v1/expenses              - Create new expense
GET    /api/v1/expenses              - List all expenses (paginated)
GET    /api/v1/expenses/{id}         - Get specific expense
PUT    /api/v1/expenses/{id}         - Update expense
DELETE /api/v1/expenses/{id}         - Delete expense
GET    /api/v1/expenses/search       - Advanced search
POST   /api/v1/budgets               - Create budget
GET    /api/v1/budgets/status        - Check budget status
```

**Technical Implementation:**
- **Validation:** JSR-303 Bean Validation
- **Pagination:** Spring Data JPA Pageable
- **Filtering:** Specification Pattern (dynamic queries)
- **Caching:** Redis for category lists
- **Events:** Kafka event on each transaction

**Example Code Flow:**
```java
@PostMapping("/expenses")
public ResponseEntity<ExpenseDTO> createExpense(
    @Valid @RequestBody CreateExpenseDTO dto,
    @AuthenticationPrincipal UserDetails user
) {
    // 1. Validate input (done automatically by @Valid)
    // 2. Map DTO to Entity
    Expense expense = expenseMapper.toEntity(dto);
    expense.setUserId(user.getUserId());
    
    // 3. Save to database (transactional)
    Expense saved = expenseService.create(expense);
    
    // 4. Publish event to Kafka
    eventPublisher.publishExpenseCreated(saved);
    
    // 5. Update budget (async)
    budgetService.updateBudgetAsync(saved);
    
    // 6. Return response
    return ResponseEntity.status(201).body(
        expenseMapper.toDTO(saved)
    );
}
```

---

### 2. 📄 Document Processing & Data Extraction

**What it does:**
Upload bank statements, Groww statements, or credit card PDFs to automatically extract transactions.

**Processing Flow:**

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant APIGateway
    participant DocumentService
    participant S3/MinIO
    participant KafkaQueue
    participant ExpenseService
    
    User->>Frontend: Upload PDF
    Frontend->>APIGateway: POST /api/v1/documents/upload
    APIGateway->>DocumentService: Forward request
    DocumentService->>S3/MinIO: Store file
    S3/MinIO-->>DocumentService: Return S3 key
    DocumentService->>DocumentService: Save metadata to DB
    DocumentService->>KafkaQueue: Publish "document-uploaded"
    DocumentService-->>User: Return document ID (202 Accepted)
    
    KafkaQueue->>DocumentService: Consume event
    DocumentService->>S3/MinIO: Fetch PDF
    DocumentService->>DocumentService: Extract text & tables
    DocumentService->>DocumentService: Parse transactions
    DocumentService->>KafkaQueue: Publish "document-processed"
    
    KafkaQueue->>ExpenseService: Consume event
    ExpenseService->>ExpenseService: Create transactions
    ExpenseService-->>User: Notification (WebSocket)
```

**Supported Document Types:**

| Document Type | Extraction Method | Confidence Level |
|---------------|-------------------|------------------|
| ICICI Bank Statement | Regex + Table extraction | 95% |
| HDFC Bank Statement | PDF Table parsing | 90% |
| SBI Bank Statement | Mixed text + table | 85% |
| Groww Portfolio | JSON-like structure | 98% |
| Credit Card (Most banks) | Table extraction | 88% |
| Scanned PDFs | OCR (Tesseract) | 70-80% |

**Technologies Used:**
- **Apache PDFBox:** PDF manipulation and text extraction
- **Tabula-Java:** Table extraction from PDFs
- **Tesseract OCR:** For scanned documents
- **Spring AI:** Intelligent field recognition and validation
- **MinIO/S3:** Document storage (scalable, industry-standard)

**Why This Approach? (Industry Learning):**

1. **Async Processing:** Large PDFs take time; don't block the user
2. **Event-Driven:** Decouple document upload from transaction creation
3. **Storage Separation:** Don't store large files in database (anti-pattern)
4. **Idempotency:** Each document gets unique ID; reprocessing is safe
5. **Error Handling:** Retry logic with exponential backoff

**Example Parser Strategy:**
```java
public interface DocumentParser {
    List<Transaction> parse(File pdf) throws ParseException;
    boolean supports(DocumentType type);
    float getConfidenceScore();
}

@Component
public class ICICIBankParser implements DocumentParser {
    
    @Override
    public List<Transaction> parse(File pdf) {
        try (PDDocument doc = PDDocument.load(pdf)) {
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(doc);
            
            // Regex pattern for ICICI statement format
            Pattern pattern = Pattern.compile(
                "(\\d{2}/\\d{2}/\\d{4})\\s+(.+?)\\s+(-?\\d+\\.\\d{2})"
            );
            
            Matcher matcher = pattern.matcher(text);
            List<Transaction> transactions = new ArrayList<>();
            
            while (matcher.find()) {
                transactions.add(Transaction.builder()
                    .date(parseDate(matcher.group(1)))
                    .description(matcher.group(2).trim())
                    .amount(new BigDecimal(matcher.group(3)))
                    .build()
                );
            }
            
            return transactions;
        }
    }
    
    @Override
    public boolean supports(DocumentType type) {
        return type == DocumentType.ICICI_BANK;
    }
}

// Factory to get the right parser
@Component
public class DocumentParserFactory {
    
    private final List<DocumentParser> parsers;
    
    public DocumentParserFactory(List<DocumentParser> parsers) {
        this.parsers = parsers; // Spring auto-injects all implementations
    }
    
    public DocumentParser getParser(DocumentType type) {
        return parsers.stream()
            .filter(p -> p.supports(type))
            .findFirst()
            .orElseThrow(() -> new UnsupportedDocumentException(type));
    }
}
```

**Learning Points:**
- **Strategy Pattern:** Different parsers for different banks (Open/Closed principle)
- **Factory Pattern:** Centralized parser selection
- **Dependency Injection:** Spring auto-discovers all DocumentParser implementations
- **Error Recovery:** Parse what you can, flag uncertain data

---

### 3. 🤖 AI-Powered Financial Chatbot

**What it does:**
Chat with your financial data using natural language. Get insights, ask questions, and receive personalized advice.

**Chat Interaction Flow:**

```mermaid
graph TB
    A[User Question] --> B{AI Service}
    B --> C[Fetch User Context]
    C --> D[Last 30 days expenses]
    C --> E[Portfolio data]
    C --> F[Budget status]
    C --> G[Recent transactions]
    
    D --> H[Build Prompt]
    E --> H
    F --> H
    G --> H
    
    H --> I[Spring AI ChatClient]
    I --> J{OpenAI GPT-4}
    J --> K[Generate Response]
    K --> L[Save Conversation History]
    L --> M[Return to User]
```

**Sample Conversations:**

| User Question | AI Response | Data Sources Used |
|---------------|-------------|-------------------|
| "How much did I spend on food last month?" | "You spent ₹12,450 on food in October. That's 15% more than September." | Expense Service |
| "Should I buy Apple stock now?" | "Apple (AAPL) is trading at $175. P/E ratio is 28.5 (above historical avg). RSI is 62 (neutral). Market cap: $2.8T. Consider your risk tolerance." | Stock Service + Market Data |
| "Am I over budget this month?" | "Yes, you're at 105% of your monthly budget. Top overspending: Entertainment (+₹3,200)" | Budget Service |
| "What's my net worth?" | "Current net worth: ₹8,45,000. Breakdown: Stocks (₹5,20,000), Cash (₹3,25,000)" | Analytics Service |

**Technical Implementation:**

```java
@Service
public class FinancialChatbotService {
    
    private final ChatClient chatClient;
    private final ExpenseServiceClient expenseClient;
    private final StockServiceClient stockClient;
    private final ConversationRepository conversationRepo;
    
    public ChatResponse chat(String userId, String message) {
        // 1. Build user financial context
        UserFinancialContext context = buildContext(userId);
        
        // 2. Get conversation history (last 5 messages for context)
        List<ChatMessage> history = conversationRepo
            .findByUserIdOrderByCreatedAtDesc(userId, 5);
        
        // 3. Create system prompt with user context
        String systemPrompt = """
            You are WealthWise AI, a personal financial advisor.
            
            User's Financial Snapshot:
            - Monthly Income: ₹{income}
            - Total Expenses (This Month): ₹{expenses}
            - Savings Rate: {savingsRate}%
            - Top Spending Category: {topCategory}
            - Portfolio Value: ₹{portfolioValue}
            - Portfolio Returns: {returns}% (All-time)
            - Budget Status: {budgetStatus}
            
            Important Guidelines:
            - Be concise and actionable
            - Use Indian Rupee (₹) for currency
            - Provide specific numbers when available
            - Suggest next steps when relevant
            - Don't give specific stock buy/sell advice (regulatory)
            """.replace("{income}", context.getIncome().toString())
               .replace("{expenses}", context.getExpenses().toString())
               // ... other replacements
        
        // 4. Build messages list
        List<Message> messages = new ArrayList<>();
        messages.add(new SystemMessage(systemPrompt));
        
        // Add history
        history.forEach(h -> messages.add(
            h.isUser() ? new UserMessage(h.getContent()) 
                      : new AssistantMessage(h.getContent())
        ));
        
        // Add current message
        messages.add(new UserMessage(message));
        
        // 5. Call Spring AI
        ChatResponse response = chatClient.call(
            new Prompt(
                messages,
                ChatOptions.builder()
                    .withModel("gpt-4-turbo")
                    .withTemperature(0.7) // Creative but consistent
                    .withMaxTokens(300)   // Keep responses concise
                    .build()
            )
        );
        
        // 6. Save conversation
        conversationRepo.save(new ChatMessage(userId, message, true));
        conversationRepo.save(new ChatMessage(
            userId, 
            response.getResult().getOutput().getContent(), 
            false
        ));
        
        return response;
    }
    
    private UserFinancialContext buildContext(String userId) {
        // Call multiple services to build context
        ExpenseSummary expenses = expenseClient
            .getMonthlySummary(userId, LocalDate.now());
        
        PortfolioSummary portfolio = stockClient
            .getPortfolioSummary(userId);
        
        BudgetStatus budget = expenseClient
            .getBudgetStatus(userId);
        
        return UserFinancialContext.builder()
            .income(expenses.getTotalIncome())
            .expenses(expenses.getTotalExpenses())
            .topCategory(expenses.getTopCategory())
            .portfolioValue(portfolio.getCurrentValue())
            .returns(portfolio.getReturnsPercentage())
            .budgetStatus(budget.getStatus())
            .build();
    }
}
```

**Spring AI Configuration:**
```yaml
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
      chat:
        options:
          model: gpt-4-turbo
          temperature: 0.7
          max-tokens: 500
      
    # Alternative: Use Ollama for local deployment (free)
    ollama:
      base-url: http://localhost:11434
      chat:
        options:
          model: llama3  # or mistral, codellama
```

**Why Spring AI? (Learning Point):**
- **Abstraction:** Same code works with OpenAI, Azure OpenAI, Ollama, etc.
- **Enterprise-Ready:** Built for production use
- **Integration:** Works seamlessly with Spring Boot ecosystem
- **Observability:** Built-in metrics and tracing

**Advanced Features:**
1. **Function Calling:** AI can trigger actions (e.g., "Create a budget for food")
2. **RAG (Retrieval Augmented Generation):** Search through all your transactions
3. **Streaming Responses:** Real-time token streaming for better UX

---

### 4. 📈 Stock Portfolio Management & Analysis

**What it does:**
Track your stock investments, analyze performance, and get AI-powered insights using technical and fundamental analysis.

**Portfolio Dashboard:**

```
┌─────────────────────────────────────────────────────┐
│  My Portfolio                          ₹5,20,000    │
│  Total Returns: +₹92,000 (+21.5%) 📈               │
├─────────────────────────────────────────────────────┤
│  Stock          Qty    Avg Price   Current   P/L    │
├─────────────────────────────────────────────────────┤
│  RELIANCE.NS    50     ₹2,350     ₹2,580   +₹11,500│
│  TCS.NS         30     ₹3,200     ₹3,850   +₹19,500│
│  INFY.NS        100    ₹1,450     ₹1,620   +₹17,000│
│  HDFCBANK.NS    40     ₹1,600     ₹1,720   +₹4,800 │
│  ITC.NS         200    ₹410       ₹445     +₹7,000 │
└─────────────────────────────────────────────────────┘
```

**Key Features:**

| Feature | Description | Technical Details |
|---------|-------------|-------------------|
| **Portfolio Tracking** | Multiple portfolios (e.g., ISA, Regular) | One-to-many relationship |
| **Real-time Prices** | Live stock prices updated every 15 min | Yahoo Finance API + scheduled jobs |
| **P/L Calculation** | Unrealized & realized gains/losses | FIFO/LIFO accounting methods |
| **Dividend Tracking** | Track dividend income | Separate transaction type |
| **Technical Analysis** | SMA, EMA, RSI, MACD, Bollinger Bands | TA4j library |
| **Fundamental Analysis** | P/E, P/B, Debt-to-Equity, ROE | Financial data APIs |
| **AI Stock Insights** | AI-generated stock analysis | Spring AI + market data |
| **Watchlist** | Track stocks without buying | Bookmark system |

**Stock Analysis Dashboard:**

```mermaid
graph TB
    A[Stock Analysis: RELIANCE.NS] --> B[Fundamental Analysis]
    A --> C[Technical Analysis]
    A --> D[AI Insights]
    
    B --> B1[P/E Ratio: 24.5]
    B --> B2[Market Cap: ₹17.5 Lakh Cr]
    B --> B3[Debt/Equity: 0.68]
    B --> B4[ROE: 11.2%]
    B --> B5[Dividend Yield: 3.2%]
    
    C --> C1[Price: ₹2,580]
    C --> C2[SMA 50: ₹2,520]
    C --> C3[RSI: 58 Neutral]
    C --> C4[MACD: Bullish Crossover]
    C --> C5[Volume: Above Average]
    
    D --> D1[Rating: Buy/Hold/Sell]
    D --> D2[Key Strengths]
    D --> D3[Risk Factors]
    D --> D4[Price Target]
```

**Technical Analysis Implementation:**

```java
@Service
public class TechnicalAnalysisService {
    
    public TechnicalIndicators analyze(String symbol) {
        // 1. Fetch historical data (last 200 days)
        List<StockPrice> prices = marketDataClient
            .getHistoricalPrices(symbol, 200);
        
        // 2. Convert to TA4j BarSeries
        BarSeries series = convertToBarSeries(prices);
        
        // 3. Calculate indicators
        ClosePriceIndicator closePrice = new ClosePriceIndicator(series);
        
        // Simple Moving Average (50 days)
        SMAIndicator sma50 = new SMAIndicator(closePrice, 50);
        
        // Exponential Moving Average (20 days)
        EMAIndicator ema20 = new EMAIndicator(closePrice, 20);
        
        // Relative Strength Index (14 days)
        RSIIndicator rsi = new RSIIndicator(closePrice, 14);
        
        // MACD
        MACDIndicator macd = new MACDIndicator(closePrice, 12, 26);
        EMAIndicator signalLine = new EMAIndicator(macd, 9);
        
        // Bollinger Bands
        BollingerBandsMiddleIndicator bbMiddle = 
            new BollingerBandsMiddleIndicator(sma50);
        BollingerBandsUpperIndicator bbUpper = 
            new BollingerBandsUpperIndicator(bbMiddle, new StandardDeviationIndicator(closePrice, 20), 2);
        BollingerBandsLowerIndicator bbLower = 
            new BollingerBandsLowerIndicator(bbMiddle, new StandardDeviationIndicator(closePrice, 20), 2);
        
        // 4. Get latest values
        int lastIndex = series.getEndIndex();
        
        return TechnicalIndicators.builder()
            .currentPrice(closePrice.getValue(lastIndex).doubleValue())
            .sma50(sma50.getValue(lastIndex).doubleValue())
            .ema20(ema20.getValue(lastIndex).doubleValue())
            .rsi(rsi.getValue(lastIndex).doubleValue())
            .macd(macd.getValue(lastIndex).doubleValue())
            .macdSignal(signalLine.getValue(lastIndex).doubleValue())
            .bbUpper(bbUpper.getValue(lastIndex).doubleValue())
            .bbLower(bbLower.getValue(lastIndex).doubleValue())
            .interpretation(interpretSignals(rsi, macd, signalLine, lastIndex))
            .build();
    }
    
    private TechnicalInterpretation interpretSignals(
        RSIIndicator rsi, 
        MACDIndicator macd, 
        EMAIndicator signal,
        int index
    ) {
        double rsiValue = rsi.getValue(index).doubleValue();
        double macdValue = macd.getValue(index).doubleValue();
        double signalValue = signal.getValue(index).doubleValue();
        
        // RSI interpretation
        String rsiSignal = rsiValue < 30 ? "Oversold (Bullish)" :
                          rsiValue > 70 ? "Overbought (Bearish)" :
                          "Neutral";
        
        // MACD interpretation
        String macdSignal = macdValue > signalValue ? "Bullish Crossover" :
                           macdValue < signalValue ? "Bearish Crossover" :
                           "Neutral";
        
        return new TechnicalInterpretation(rsiSignal, macdSignal);
    }
}
```

**AI Stock Analysis:**

```java
public String analyzeStockWithAI(String symbol) {
    // 1. Gather all data
    TechnicalIndicators technical = technicalAnalysisService.analyze(symbol);
    FundamentalData fundamental = fundamentalDataService.get(symbol);
    List<NewsArticle> news = newsService.getLatest(symbol, 5);
    
    // 2. Create prompt
    String prompt = """
        Analyze stock: %s
        
        Fundamentals:
        - P/E Ratio: %.2f
        - Market Cap: %.2f Cr
        - Debt/Equity: %.2f
        - ROE: %.2f%%
        
        Technicals:
        - Current Price: ₹%.2f
        - RSI: %.2f (%s)
        - MACD: %s
        
        Recent News:
        %s
        
        Provide:
        1. Overall rating (Buy/Hold/Sell)
        2. Key strengths (2-3 points)
        3. Risk factors (2-3 points)
        4. 3-month price target
        
        Keep it concise and data-driven.
        """.formatted(
            symbol,
            fundamental.getPeRatio(),
            fundamental.getMarketCap(),
            // ... other data
            news.stream().map(NewsArticle::getTitle).collect(Collectors.joining("\n- "))
        );
    
    // 3. Call Spring AI
    ChatResponse response = chatClient.call(prompt);
    
    return response.getResult().getOutput().getContent();
}
```

**Scheduled Price Updates:**

```java
@Component
public class StockPriceUpdater {
    
    @Scheduled(cron = "0 */15 9-15 * * MON-FRI") // Every 15 min during market hours
    public void updateStockPrices() {
        List<String> activeSymbols = holdingRepository.findActiveSymbols();
        
        activeSymbols.forEach(symbol -> {
            try {
                StockQuote quote = yahooFinanceClient.getQuote(symbol);
                
                // Update current price in cache (fast read)
                redisTemplate.opsForValue().set(
                    "stock:price:" + symbol,
                    quote.getPrice(),
                    Duration.ofMinutes(15)
                );
                
                // Publish event for interested services
                kafkaTemplate.send("stock-price-updated", 
                    new StockPriceUpdatedEvent(symbol, quote.getPrice())
                );
                
            } catch (Exception e) {
                log.error("Failed to update price for {}", symbol, e);
            }
        });
    }
}
```

---

## 📊 Data Visualization

**Dashboard Widgets:**

1. **Expense Breakdown (Pie Chart)**
   - Category-wise spending
   - Interactive: Click to see transactions

2. **Spending Trends (Line Chart)**
   - Last 6 months comparison
   - Category filters

3. **Budget Progress (Progress Bars)**
   - Green (< 80%), Yellow (80-100%), Red (> 100%)

4. **Net Worth Over Time (Area Chart)**
   - Assets vs Liabilities
   - Includes stock portfolio value

5. **Portfolio Allocation (Doughnut Chart)**
   - Sector-wise breakdown
   - Stock-wise distribution

6. **Cash Flow (Waterfall Chart)**
   - Income vs Expenses
   - Net savings

**Sample API Response for Dashboard:**
```json
{
  "month": "2024-11",
  "summary": {
    "totalIncome": 85000,
    "totalExpenses": 52000,
    "savings": 33000,
    "savingsRate": 38.8
  },
  "expensesByCategory": [
    {"category": "Food", "amount": 12450, "percentage": 23.9},
    {"category": "Transport", "amount": 8200, "percentage": 15.8},
    {"category": "Shopping", "amount": 6800, "percentage": 13.1}
  ],
  "budgetStatus": [
    {"category": "Food", "limit": 15000, "spent": 12450, "percentage": 83},
    {"category": "Transport", "limit": 8000, "spent": 8200, "percentage": 102.5}
  ],
  "portfolio": {
    "totalValue": 520000,
    "invested": 428000,
    "returns": 92000,
    "returnsPercentage": 21.5
  }
}
```

---

## 🔔 Notifications & Alerts

| Alert Type | Trigger | Delivery Method |
|------------|---------|-----------------|
| Budget Alert | 80%, 100% of budget reached | Email + In-app |
| Large Transaction | Single transaction > ₹10,000 | Push notification |
| Document Processed | PDF extraction complete | In-app notification |
| Portfolio Alert | Stock drops > 5% in a day | Email |
| Stock Price Target | Watchlist stock reaches target price | Email + SMS |

---

## 🎓 Key Learning Takeaways

This project teaches you:

1. **Microservices Architecture:** Service decomposition, communication patterns
2. **Event-Driven Design:** Kafka for async processing
3. **Spring AI:** Cutting-edge AI integration
4. **Clean Code:** SOLID principles in practice
5. **Production Patterns:** Caching, retry logic, circuit breakers
6. **Database Design:** Normalization, indexing, transactions
7. **Security:** JWT, RBAC, secure API design
8. **DevOps:** Docker, CI/CD, monitoring
9. **API Design:** RESTful conventions, versioning
10. **Testing:** Unit, integration, end-to-end testing
