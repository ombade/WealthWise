# RAG Application - Setup Guide

## Overview

This guide will help you set up the RAG (Retrieval-Augmented Generation) application with document processing, vector database, and financial analysis tools.

## Services

1. **document-rag-service** (Port 8084) - Document processing and RAG
2. **financial-tools-service** (Port 8085) - Financial analysis tools

## Prerequisites

- Java 17+
- Maven 3.6+
- Supabase account (free tier works)
- Google Cloud account (for Gemini AI and embeddings)
- Optional: SerpAPI account (for web search)

## Step 1: Supabase Setup

### 1.1 Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Note down your project URL and anon key

### 1.2 Enable pgvector Extension

1. Go to SQL Editor in Supabase dashboard
2. Run: `CREATE EXTENSION IF NOT EXISTS vector;`

### 1.3 Create Database Schema

Run the SQL script from `services/document-rag-service/SUPABASE_SETUP.md`

## Step 2: Google Cloud Setup

### 2.1 Create Google Cloud Project

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project
3. Enable Vertex AI API

### 2.2 Create Service Account

1. Go to IAM & Admin > Service Accounts
2. Create a service account with "Vertex AI User" role
3. Download the JSON key file
4. Save it securely (e.g., `~/.gcp/wealthwise-key.json`)

## Step 3: Environment Variables

Create a `.env` file in the project root:

```bash
# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-anon-key
SUPABASE_DB_URL=jdbc:postgresql://db.your-project.supabase.co:5432/postgres
SUPABASE_DB_USER=postgres
SUPABASE_DB_PASSWORD=your-db-password

# Google Cloud
GOOGLE_CLOUD_PROJECT_ID=your-project-id
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account-key.json
VERTEX_AI_LOCATION=us-central1

# SerpAPI (Optional - for web search)
SERPAPI_KEY=your-serpapi-key

# Eureka Server
EUREKA_SERVER_URL=http://localhost:8761/eureka/
```

## Step 4: Build Services

```bash
# Build document-rag-service
cd services/document-rag-service
mvn clean install

# Build financial-tools-service
cd ../financial-tools-service
mvn clean install
```

## Step 5: Run Services

### Option 1: Run Individually

```bash
# Terminal 1: Eureka Server (if not already running)
cd infrastructure/eureka-server
mvn spring-boot:run

# Terminal 2: Document RAG Service
cd services/document-rag-service
mvn spring-boot:run

# Terminal 3: Financial Tools Service
cd services/financial-tools-service
mvn spring-boot:run
```

### Option 2: Run with Docker Compose (TODO)

```bash
docker-compose up -d
```

## Step 6: Verify Services

### Check Eureka Dashboard

- Open: <http://localhost:8761>
- Verify both services are registered

### Test Document RAG Service

```bash
# Upload a document
curl -X POST http://localhost:8084/api/documents/upload \
  -F "file=@test.pdf" \
  -F "userId=user123" \
  -F "password=optional-password"

# Search documents
curl "http://localhost:8084/api/documents/search?query=financial%20data&userId=user123&limit=5"
```

### Test Financial Tools Service

```bash
# Get RSI for a stock
curl http://localhost:8085/api/technical-analysis/rsi/AAPL

# Get all technical indicators
curl http://localhost:8085/api/technical-analysis/all/TSLA

# Get fundamental data
curl http://localhost:8085/api/fundamental-analysis/MSFT

# Search news
curl "http://localhost:8085/api/market/news?query=stock%20market&limit=5"
```

## API Endpoints

### Document RAG Service (Port 8084)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/documents/upload` | Upload PDF/Excel file |
| GET | `/api/documents/user/{userId}` | Get user's documents |
| GET | `/api/documents/{documentId}` | Get specific document |
| DELETE | `/api/documents/{documentId}` | Delete document |
| GET | `/api/documents/search` | RAG search |

### Financial Tools Service (Port 8085)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/technical-analysis/rsi/{symbol}` | Calculate RSI |
| GET | `/api/technical-analysis/macd/{symbol}` | Calculate MACD |
| GET | `/api/technical-analysis/bollinger-bands/{symbol}` | Calculate Bollinger Bands |
| GET | `/api/technical-analysis/moving-averages/{symbol}` | Calculate Moving Averages |
| GET | `/api/technical-analysis/all/{symbol}` | Get all indicators |
| GET | `/api/fundamental-analysis/{symbol}` | Get fundamental data |
| GET | `/api/market/price/{symbol}` | Get current price |
| GET | `/api/market/news` | Search market news |

## Troubleshooting

### Issue: "Failed to generate embeddings"

- Check Google Cloud credentials
- Verify Vertex AI API is enabled
- Check project ID is correct

### Issue: "Vector search not working"

- Verify pgvector extension is enabled
- Check if `match_documents` function exists
- Verify embeddings are being stored

### Issue: "Yahoo Finance API errors"

- Yahoo Finance is free but has rate limits
- Try again after a few minutes
- Check internet connection

### Issue: "SerpAPI not working"

- Verify API key is correct
- Check if you have remaining credits
- Service will fall back to mock data if key is missing

## Next Steps

1. Build frontend components (see frontend README)
2. Integrate with AI service for chatbot
3. Deploy to production
4. Set up monitoring and logging

## Support

For issues or questions:

- Check the implementation plan: `docs/implementation_plan.md`
- Review API documentation
- Check service logs for errors
