# WealthWise - Personal Finance Management Platform

## 🎯 Project Status

### ✅ Day 1 - Complete

- Eureka Server (Service Discovery)
- API Gateway (Routing)
- User Service with JWT Authentication
- Docker Infrastructure (Redis, Kafka, MinIO)

### 🚧 Day 2 - Not Started

- Expense Service
- Budget Management
- Kafka Events
- Redis Caching

[View Complete Implementation Plan](docs/5-DAY-IMPLEMENTATION-PLAN.md)

---

## 🚀 Quick Start

```bash
# Start all Day 1 services
./start-day1.sh

# Or start manually
docker-compose up -d
cd infrastructure/eureka-server && ./mvnw spring-boot:run
cd user-service && ./mvnw spring-boot:run
cd infrastructure/api-gateway && ./mvnw spring-boot:run
```

**Access Points:**

- Eureka Dashboard: <http://localhost:8761>
- API Gateway: <http://localhost:8080>
- User Service: <http://localhost:8081>

---

## 📚 Documentation

- [Day 1 Complete Guide](DAY1_COMPLETE.md)
- [Quick Start Reference](QUICK_START.md)
- [5-Day Implementation Plan](docs/5-DAY-IMPLEMENTATION-PLAN.md)
- [Project Overview](docs/README.md)

---

## 🧪 Test Authentication

### Register

```bash
curl -X POST http://localhost:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "firstName": "Test",
    "lastName": "User"
  }'
```

### Login

```bash
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

---

## 🏗️ Architecture

```
┌─────────────┐
│   Client    │
└──────┬──────┘
       │
       ▼
┌─────────────────┐
│  API Gateway    │  :8080
└──────┬──────────┘
       │
       ├──────────────────────┐
       │                      │
       ▼                      ▼
┌──────────────┐    ┌──────────────────┐
│ User Service │    │ Expense Service  │
│    :8081     │    │     :8082        │
└──────────────┘    └──────────────────┘
       │                     │
       └───────┬─────────────┘
               ▼
        ┌─────────────┐
        │   Eureka    │  :8761
        └─────────────┘
```

---

## 📦 Tech Stack

- **Backend:** Spring Boot 3.2.0, Java 17
- **Database:** PostgreSQL (Neon)
- **Cache:** Redis
- **Message Queue:** Apache Kafka
- **Storage:** MinIO (S3-compatible)
- **Service Discovery:** Eureka
- **API Gateway:** Spring Cloud Gateway
- **Security:** JWT Authentication

---

## 👨‍💻 Development

### Build All Services

```bash
# User Service
cd user-service && ./mvnw clean package

# Eureka Server
cd infrastructure/eureka-server && ./mvnw clean package

# API Gateway
cd infrastructure/api-gateway && ./mvnw clean package
```

### Stop All Services

```bash
# Stop Docker
docker-compose down

# Stop Spring Boot apps (Ctrl+C in their terminals)
```

---

## 🎯 Next Steps

1. ✅ **Day 1:** Infrastructure & User Service (DONE)
2. 🚧 **Day 2:** Expense Service with Kafka & Redis
3. 📅 **Day 3:** Document & Stock Services
4. 📅 **Day 4:** AI Service (Google Gemini) & Integration
5. 📅 **Day 5:** Testing & Deployment

---

## 📝 Notes

- All services register with Eureka on startup
- JWT tokens expire after 1 hour
- Database tables are auto-created on first run
- Use same JWT secret across all services
- MinIO credentials: admin/password123

---

**Status:** Day 1 Complete ✅ | Ready for Day 2 🚀
