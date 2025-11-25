# 🐳 Installing Docker Compose

## Current Situation

- ✅ Docker is installed (version 28.2.2)
- ❌ Docker Compose is NOT installed

## Quick Fix: Install Docker Compose

### Option 1: Install Docker Compose Plugin (Recommended)

```bash
# Update package index
sudo apt-get update

# Install Docker Compose plugin
sudo apt-get install -y docker-compose-plugin

# Verify installation
docker compose version
```

### Option 2: Install Standalone Docker Compose

```bash
# Download Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose

# Make it executable
sudo chmod +x /usr/local/bin/docker-compose

# Verify installation
docker-compose --version
```

### After Installation

Run the startup script:

```bash
./start-day1.sh
```

---

## Alternative: Skip Docker (Start Services Manually)

If you don't want to install Docker Compose, you can skip the infrastructure and start services manually:

### Start Backend Services Only

```bash
# Terminal 1: Eureka Server
cd infrastructure/eureka-server
./mvnw spring-boot:run

# Terminal 2: User Service
cd user-service
./mvnw spring-boot:run

# Terminal 3: Expense Service (optional, if you want expense features)
cd expense-service
./mvnw spring-boot:run

# Terminal 4: API Gateway
cd infrastructure/api-gateway
./mvnw spring-boot:run
```

**Note:** Without Docker/Redis/Kafka:

- ❌ Caching won't work
- ❌ Event publishing won't work
- ✅ Core CRUD operations will work
- ✅ Authentication will work
- ✅ Frontend will work

---

## Recommended Approach

**For full features:** Install Docker Compose (Option 1 above)
**For quick testing:** Start services manually

---

## After Starting Services

1. **Frontend:** Already running at <http://localhost:5173>
2. **API Gateway:** Will be at <http://localhost:8080>
3. **Test:** Try registering and logging in!
