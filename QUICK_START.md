# Quick Setup Guide - RAG Application

## 🚀 Get Started in 5 Minutes

### 1. Get API Keys

**Gemini AI API Key** (Required for embeddings):

1. Go to <https://makersuite.google.com/app/apikey>
2. Click "Create API Key"
3. Copy your API key

**Supabase** (Required for vector database):

1. Go to <https://supabase.com>
2. Create a new project
3. Go to Settings > API
4. Copy your project URL and anon key
5. Go to Settings > Database
6. Copy your database password

**SerpAPI** (Optional for web search):

1. Go to <https://serpapi.com>
2. Sign up for free account
3. Copy your API key

### 2. Configure Environment

Create `.env` file in project root:

```bash
# Copy from .env.example
cp .env.example .env

# Edit with your values
nano .env
```

**Minimum required:**

```bash
GEMINI_API_KEY=your-gemini-api-key-here
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-anon-key
SUPABASE_DB_URL=jdbc:postgresql://db.your-project.supabase.co:5432/postgres
SUPABASE_DB_USER=postgres
SUPABASE_DB_PASSWORD=your-password
```

### 3. Setup Supabase Database

1. Go to your Supabase project
2. Click on "SQL Editor"
3. Run this SQL:

```sql
-- Enable vector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Run the full schema from:
-- services/document-rag-service/SUPABASE_SETUP.md
```

### 4. Start All Services

```bash
# Make script executable
chmod +x start-day1.sh

# Start everything
./start-day1.sh
```

This will start:

- Eureka Server (8761)
- User Service (8081)
- Expense Service (8082)
- API Gateway (8080)
- **Document RAG Service (8084)** ← NEW
- **Financial Tools Service (8085)** ← NEW
- Frontend (5173)

### 5. Access the Application

Open your browser:

- **Frontend**: <http://localhost:5173>
- **Login** with your credentials
- Navigate to:
  - **Documents** - Upload and manage PDFs/Excel files
  - **Financial Analysis** - View stock analysis with RSI, MACD, etc.

## 📋 Environment Variables Location

The `.env` file should be in the **project root**:

```
/home/om/Downloads/Java_Project/.env
```

Each service will automatically load these variables when started via the script.

## 🧪 Test the Services

### Upload a Document

```bash
curl -X POST http://localhost:8084/api/documents/upload \
  -F "file=@test.pdf" \
  -F "userId=user123"
```

### Get Stock Analysis

```bash
curl http://localhost:8085/api/technical-analysis/rsi/AAPL
```

## 🎯 New Features Available

### Documents Page

- Drag & drop PDF/Excel upload
- Password protection support
- Document preview
- Vector search ready

### Financial Analysis Page

- RSI with visual indicator
- MACD signals
- Bollinger Bands
- Moving Averages
- Fundamental data (P/E, EPS, etc.)
- Latest market news

## 🔧 Troubleshooting

**Services not starting?**

- Check if ports are available: `lsof -i :8084` and `lsof -i :8085`
- View logs: `tmux attach -t wealthwise`

**Gemini API errors?**

- Verify API key is correct
- Check you have quota remaining
- Try with a smaller text first

**Supabase connection failed?**

- Verify database URL and credentials
- Check if pgvector extension is enabled
- Ensure your IP is whitelisted (if using Supabase)

## 📚 Documentation

- **Full Setup**: `RAG_SETUP_GUIDE.md`
- **Database Schema**: `services/document-rag-service/SUPABASE_SETUP.md`
- **Implementation Details**: `walkthrough.md`
- **Environment Variables**: `.env.example`

## 🎉 You're Ready

Navigate to <http://localhost:5173> and start using the new RAG features!
