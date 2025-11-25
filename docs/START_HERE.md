# 🚀 WealthWise - Quick Start Guide

## Current Status

- ✅ Frontend running at <http://localhost:5173> (beautifully styled!)
- ✅ Docker installed
- ❌ Docker Compose NOT installed

---

## Option 1: Install Docker Compose (5 minutes)

### Quick Install

```bash
sudo apt-get update
sudo apt-get install -y docker-compose-plugin
docker compose version
```

### Then run

```bash
./start-day1.sh
```

---

## Option 2: Start Without Docker (Fastest!)

### Use the no-Docker script

```bash
./start-no-docker.sh
```

This starts:

- ✅ Eureka Server (8761)
- ✅ User Service (8081)
- ✅ API Gateway (8080)

**What works:**

- ✅ Authentication (register/login)
- ✅ Frontend UI
- ✅ Core features

**What doesn't work (needs Docker):**

- ❌ Redis caching
- ❌ Kafka events
- ❌ MinIO file storage

---

## Option 3: Manual Start (Most Control)

```bash
# Terminal 1: Eureka
cd infrastructure/eureka-server && ./mvnw spring-boot:run

# Terminal 2: User Service
cd user-service && ./mvnw spring-boot:run

# Terminal 3: API Gateway (with CORS fix)
cd infrastructure/api-gateway && ./mvnw spring-boot:run
```

---

## After Starting Backend

1. **Open:** <http://localhost:5173>
2. **Register** a new account
3. **Login** and test!

---

## Important: CORS Fix Applied

The API Gateway now has CORS configuration to allow frontend requests. Make sure to restart the API Gateway after starting it for the first time.

---

## Recommendation

**Fastest to test:** Use `./start-no-docker.sh` (Option 2)
**Full features:** Install Docker Compose (Option 1)

See `INSTALL_DOCKER_COMPOSE.md` for detailed Docker Compose installation.
