# 🔧 Fix: 503 Error from API Gateway (Port 8080)

## 🔴 The Problem

You're accessing via **API Gateway** (`http://localhost:8080`) but getting a 503 error. This means:

1. **Expense-service is not running**, OR
2. **Expense-service is not registered with Eureka**, OR  
3. **Eureka Server is not running**

The API Gateway uses service discovery (Eureka) to find services. If expense-service isn't registered, it can't route requests.

---

## ✅ Solutions (Choose One)

### **Solution 1: Access Directly (Easiest for Testing)**

**Skip the Gateway** and access the expense-service directly:

```bash
# Instead of:
http://localhost:8080/api/v1/categories  ❌

# Use:
http://localhost:8082/api/v1/categories  ✅
```

**Why this works:**
- No Eureka needed
- Direct connection to expense-service
- Faster for testing

---

### **Solution 2: Start All Services (Full Setup)**

To use the API Gateway, you need all services running:

```bash
# Terminal 1: Eureka Server
cd infrastructure/eureka-server
./mvnw spring-boot:run

# Terminal 2: Expense Service
cd expense-service
./mvnw spring-boot:run

# Terminal 3: API Gateway
cd infrastructure/api-gateway
./mvnw spring-boot:run
```

**Wait for:**
- Eureka: `Started EurekaServerApplication`
- Expense Service: `Started ExpenseServiceApplication`
- Gateway: `Started APIGatewayApplication`

**Then check:**
1. Eureka Dashboard: http://localhost:8761
   - Should see `EXPENSE-SERVICE` in the list
2. Test Gateway: http://localhost:8080/api/v1/categories

---

### **Solution 3: Check Service Status**

**Step 1: Is Expense Service Running?**
```bash
curl http://localhost:8082/api/v1/health
```

- ✅ **200 OK** → Service is running
- ❌ **Connection refused** → Service is NOT running → Start it!

**Step 2: Is Service Registered with Eureka?**
```bash
# Check Eureka dashboard
open http://localhost:8761

# Or check via API
curl http://localhost:8761/eureka/apps/EXPENSE-SERVICE
```

- ✅ **Found** → Service is registered
- ❌ **404** → Service is NOT registered → Check Eureka connection

---

## 🔍 Diagnostic Commands

```bash
# 1. Check if expense-service is running
curl -v http://localhost:8082/api/v1/health

# 2. Check if Eureka is running
curl http://localhost:8761

# 3. Check if expense-service is registered
curl http://localhost:8761/eureka/apps/EXPENSE-SERVICE

# 4. Check gateway logs (if gateway is running)
# Look for errors about service discovery
```

---

## 📋 Quick Checklist

- [ ] **Expense-service is running on port 8082**
  ```bash
  curl http://localhost:8082/api/v1/health
  ```

- [ ] **Eureka Server is running on port 8761**
  ```bash
  curl http://localhost:8761
  ```

- [ ] **Expense-service is registered with Eureka**
  - Check: http://localhost:8761 (should see EXPENSE-SERVICE)

- [ ] **API Gateway is running on port 8080**
  - Check logs for startup message

---

## 🎯 Recommended Approach for Testing

**For quick testing, use direct access:**

1. **Start only expense-service:**
   ```bash
   cd expense-service
   ./mvnw spring-boot:run
   ```

2. **Use direct URL:**
   ```
   http://localhost:8082/api/v1/categories  ✅
   ```

3. **Update Postman Collection:**
   - Change `baseUrl` to `http://localhost:8082`
   - Skip the gateway for now

**For production setup, start all services in order:**
1. Eureka Server
2. Expense Service
3. API Gateway

---

## 🔧 Gateway Error Handling

I've also added error handling to the API Gateway so it returns JSON errors instead of Whitelabel pages. After rebuilding the gateway:

```bash
cd infrastructure/api-gateway
./mvnw clean package
./mvnw spring-boot:run
```

You'll get JSON errors like:
```json
{
  "error": "SERVICE_UNAVAILABLE",
  "message": "The requested service is currently unavailable...",
  "status": 503,
  "path": "/api/v1/categories",
  "timestamp": "2025-11-25T12:38:23"
}
```

---

## ✅ Quick Fix Summary

**Immediate solution:** Use direct service access
```
http://localhost:8082/api/v1/categories
```

**Full solution:** Start all services in correct order
1. Eureka → 2. Expense Service → 3. Gateway

---

**Try direct access first (port 8082) - it's faster and doesn't need Eureka!** 🚀

