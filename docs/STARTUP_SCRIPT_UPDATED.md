# ✅ Startup Script Updated

## 🎯 What Changed

The `start-day1.sh` script has been updated to include:

### **New Services Added:**
1. ✅ **Expense Service** (port 8082)
2. ✅ **Frontend** (port 5173)

### **Updated Service Order:**
1. Docker Infrastructure (Redis, Kafka, MinIO)
2. Eureka Server (port 8761)
3. User Service (port 8081)
4. **Expense Service (port 8082)** ← NEW
5. API Gateway (port 8080)
6. **Frontend (port 5173)** ← NEW

---

## 🚀 How to Use

### **Run the Script:**
```bash
cd /home/om/Downloads/Java_Project
./start-day1.sh
```

### **What Happens:**
1. Starts Docker containers (Redis, Kafka, MinIO)
2. Opens 5 terminal windows:
   - Eureka Server
   - User Service
   - Expense Service
   - API Gateway
   - Frontend
3. Each service starts automatically

---

## 📊 Services Started

| Service | Port | URL |
|---------|------|-----|
| Eureka Server | 8761 | http://localhost:8761 |
| API Gateway | 8080 | http://localhost:8080 |
| User Service | 8081 | http://localhost:8081 |
| **Expense Service** | **8082** | **http://localhost:8082** |
| **Frontend** | **5173** | **http://localhost:5173** |
| Redis | 6379 | localhost:6379 |
| Kafka | 9092 | localhost:9092 |
| MinIO Console | 9001 | http://localhost:9001 |

---

## ✅ Verification

After running the script:

1. **Check Eureka Dashboard:**
   ```bash
   open http://localhost:8761
   ```
   Should see: USER-SERVICE and EXPENSE-SERVICE registered

2. **Test Expense Service:**
   ```bash
   curl http://localhost:8082/api/v1/health
   curl http://localhost:8082/api/v1/categories
   ```

3. **Open Frontend:**
   ```bash
   open http://localhost:5173
   ```

---

## 🛑 Stopping Services

To stop all services:
1. Close all terminal windows
2. Run:
   ```bash
   docker-compose down
   ```

---

**All services are now included in the startup script!** 🎉

