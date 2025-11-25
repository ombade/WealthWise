# 🔧 Troubleshooting 503 Service Unavailable Error

## ✅ Fixes Applied

All the following fixes have been implemented in your codebase:

### 1. **Global Exception Handler** ✅
- Created `GlobalExceptionHandler` to replace Whitelabel Error Page
- Provides proper JSON error responses
- Handles all exception types gracefully

### 2. **Custom Exceptions** ✅
- Created `ResourceNotFoundException` for better error handling
- Created `ErrorResponse` DTO for consistent error format

### 3. **Optional Dependencies** ✅
- Redis is now optional (caching disabled if not available)
- Kafka is now optional (events skipped if not available)
- Service will start even if Redis/Kafka are down

### 4. **Health Check Endpoint** ✅
- Added `/api/v1/health` endpoint for service monitoring

---

## 🚨 Common Causes of 503 Error

### **Issue 1: Service Not Running**

**Check:**
```bash
# Check if service is running on port 8082
curl http://localhost:8082/api/v1/health

# Or check process
ps aux | grep expense-service
```

**Solution:**
```bash
cd expense-service
./mvnw spring-boot:run
```

---

### **Issue 2: Service Not Registered with Eureka (If using Gateway)**

**Check:**
1. Open Eureka dashboard: http://localhost:8761
2. Look for `EXPENSE-SERVICE` in the list

**Solution:**
- Ensure Eureka Server is running on port 8761
- Check `application.yml` - Eureka config should be correct
- Service will still work directly on port 8082 even if Eureka is down

---

### **Issue 3: Database Connection Failure**

**Check logs for:**
```
org.postgresql.util.PSQLException
Connection refused
```

**Solution:**
- Verify database credentials in `application.yml`
- Check if Neon database is accessible
- Test connection:
```bash
psql "postgresql://neondb_owner:npg_S8XFywX7Spgf@ep-wild-hall-a14lqxvi.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
```

---

### **Issue 4: Port Already in Use**

**Check:**
```bash
# Check what's using port 8082
lsof -i :8082
# or
netstat -tulpn | grep 8082
```

**Solution:**
```bash
# Kill the process using port 8082
kill -9 <PID>

# Or change port in application.yml
server:
  port: 8083
```

---

### **Issue 5: Missing Dependencies (Redis/Kafka)**

**Before Fix:** Service would fail to start if Redis/Kafka unavailable

**After Fix:** Service starts successfully, but:
- Caching is disabled (NoOpCacheManager used)
- Events are skipped (logged as warnings)

**Verify:**
```bash
# Check service logs - should see warnings like:
# "Redis not available. Using NoOpCacheManager (caching disabled)"
# "Kafka not available, skipping event publication"
```

---

## 🔍 Step-by-Step Debugging

### **Step 1: Check Service Status**

```bash
# Test health endpoint
curl http://localhost:8082/api/v1/health

# Expected response:
# {"status":"UP","service":"expense-service","timestamp":"...","version":"1.0.0"}
```

### **Step 2: Check Service Logs**

Look for:
- ✅ `Started ExpenseServiceApplication` - Service started successfully
- ❌ `Failed to start` - Service failed to start
- ❌ `Connection refused` - Cannot connect to dependency
- ❌ `Port already in use` - Port conflict

### **Step 3: Test Category Endpoints**

```bash
# Test direct service access
curl http://localhost:8082/api/v1/categories

# Test through gateway (if running)
curl http://localhost:8080/api/v1/categories
```

### **Step 4: Check Error Response Format**

With the new exception handler, errors should return JSON:

```json
{
  "error": "RESOURCE_NOT_FOUND",
  "message": "Category not found with id: xxx",
  "path": "/api/v1/categories/xxx",
  "timestamp": "2025-11-25T12:14:26"
}
```

**If you still see Whitelabel Error Page:**
- Service might not have restarted with new code
- Rebuild and restart: `./mvnw clean spring-boot:run`

---

## 🛠️ Quick Fix Checklist

- [ ] Service is running (`curl http://localhost:8082/api/v1/health`)
- [ ] Database is accessible (check logs for connection errors)
- [ ] Port 8082 is available (not in use by another process)
- [ ] Application.yml has correct configuration
- [ ] Service has been rebuilt after code changes (`mvn clean install`)
- [ ] Check service logs for specific error messages

---

## 📋 Testing the Fixes

### **Test 1: Service Health**

```bash
curl http://localhost:8082/api/v1/health
```

**Expected:** `200 OK` with health status

### **Test 2: Error Handling**

```bash
# Test with invalid category ID
curl http://localhost:8082/api/v1/categories/00000000-0000-0000-0000-000000000000
```

**Expected:** JSON error response (NOT Whitelabel page)
```json
{
  "error": "RESOURCE_NOT_FOUND",
  "message": "Category not found with id: 00000000-0000-0000-0000-000000000000",
  ...
}
```

### **Test 3: Category Endpoints**

```bash
# Seed categories
curl -X POST http://localhost:8082/api/v1/categories/seed

# Get all categories
curl http://localhost:8082/api/v1/categories

# Get default categories
curl http://localhost:8082/api/v1/categories/default
```

**Expected:** All endpoints return `200 OK` with JSON data

---

## 🎯 Service Startup Order (Recommended)

1. **Start Infrastructure** (Optional):
   ```bash
   docker-compose up -d  # Redis, Kafka, MinIO
   ```

2. **Start Eureka Server** (Optional):
   ```bash
   cd infrastructure/eureka-server
   ./mvnw spring-boot:run
   ```

3. **Start Expense Service**:
   ```bash
   cd expense-service
   ./mvnw spring-boot:run
   ```

4. **Start API Gateway** (Optional):
   ```bash
   cd infrastructure/api-gateway
   ./mvnw spring-boot:run
   ```

**Note:** With the fixes, expense-service can start independently without Redis, Kafka, or Eureka.

---

## 📞 Still Having Issues?

1. **Check Full Logs:**
   ```bash
   tail -f expense-service/logs/application.log
   # or if running in terminal, check the console output
   ```

2. **Verify Java Version:**
   ```bash
   java -version  # Should be Java 17+
   ```

3. **Check Maven Build:**
   ```bash
   cd expense-service
   ./mvnw clean install
   ```

4. **Test Database Connection:**
   - Verify credentials in `application.yml`
   - Check if database URL is accessible
   - Test connection with psql or database client

---

## ✅ Success Indicators

After applying fixes, you should see:

1. ✅ Service starts without errors
2. ✅ Health endpoint returns `200 OK`
3. ✅ Category endpoints work correctly
4. ✅ Errors return JSON (not Whitelabel page)
5. ✅ Service works even if Redis/Kafka are down

---

**All fixes have been applied to your codebase!** 🎉

Simply rebuild and restart the service:
```bash
cd expense-service
./mvnw clean spring-boot:run
```

