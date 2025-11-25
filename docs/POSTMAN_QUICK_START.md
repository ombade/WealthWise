# ⚡ Postman Quick Start Guide

## 🎯 Quick Setup (2 Minutes)

### Option 1: Import Postman Collection (Recommended)

1. **Open Postman**
2. Click **Import** button (top left)
3. Select **File** tab
4. Choose: `docs/WealthWise_Category_API.postman_collection.json`
5. Click **Import**

### Option 2: Manual Setup

Follow the detailed guide in `POSTMAN_TESTING_GUIDE.md`

---

## 🚀 Test Your API in 30 Seconds

### Step 1: Set Base URL
- Click on the collection name: `WealthWise - Category API`
- Go to **Variables** tab
- Ensure `baseUrl` is set to: `http://localhost:8082`

### Step 2: Run Tests in Order

1. **Seed Default Categories** (Run first!)
   - Click request: `1. Seed Default Categories`
   - Click **Send**
   - ✅ Should return: `"Categories seeded successfully"`

2. **Get All Categories**
   - Click request: `2. Get All Categories`
   - Click **Send`
   - ✅ Should return array of 9 categories

3. **Get Default Categories**
   - Click request: `3. Get Default Categories`
   - Click **Send**
   - ✅ Should return filtered array

4. **Get Category by ID**
   - Click request: `4. Get Category by ID (Valid)`
   - Click **Send**
   - ✅ Should return single category (ID auto-set from previous request)

5. **Test Error Handling**
   - Click request: `5. Get Category by ID (Invalid)`
   - Click **Send**
   - ✅ Should return error message

---

## 📊 Base URLs

**Direct Service Access:**
```
http://localhost:8082
```

**Through API Gateway:**
```
http://localhost:8080
```

To switch, update the `baseUrl` variable in the collection.

---

## ✅ Expected Results

After running all tests, you should see:
- ✅ 9 default categories created
- ✅ All endpoints return 200 OK (except error test)
- ✅ Category objects have all required fields
- ✅ Default categories filtered correctly

---

## 🐛 Quick Troubleshooting

**Connection Refused?**
- Ensure expense-service is running: `cd expense-service && ./mvnw spring-boot:run`
- Check service logs for errors

**Empty Array?**
- Run the seed endpoint first!
- Check database connection

**404 Not Found?**
- Verify URL: `/api/v1/categories`
- Check if service is registered with Eureka

---

**For detailed information, see:** `POSTMAN_TESTING_GUIDE.md`

