# 🚀 Postman Testing Guide for CategoryController

This guide will help you test all endpoints in the `CategoryController` using Postman.

## 📋 Prerequisites

1. **Ensure the expense-service is running**
   - Service runs on port **8082**
   - Make sure it's registered with Eureka (port 8761)

2. **Optional: API Gateway Setup**
   - API Gateway runs on port **8080**
   - Routes `/api/v1/categories/**` to expense-service
   - You can test through gateway OR directly to the service

3. **Database Connection**
   - PostgreSQL database should be accessible
   - Categories table will be auto-created by Hibernate

---

## 🎯 Base URLs

You have **two options** to test:

### Option 1: Direct Service Access (Recommended for Testing)
```
http://localhost:8082
```

### Option 2: Through API Gateway
```
http://localhost:8080
```

**Note:** The API Gateway routes `/api/v1/categories/**` to the expense-service, so the full path remains the same.

---

## 📝 Endpoints Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/categories` | Get all categories |
| GET | `/api/v1/categories/default` | Get default categories |
| GET | `/api/v1/categories/{id}` | Get category by ID |
| POST | `/api/v1/categories/seed` | Seed default categories |

---

## 🧪 Step-by-Step Testing Instructions

### **Test 1: Seed Default Categories (First Test)**

This endpoint creates default categories in the database. Run this **first** if your database is empty.

**Request Setup:**
- **Method:** `POST`
- **URL:** `http://localhost:8082/api/v1/categories/seed`
- **Headers:** 
  - `Content-Type: application/json`
- **Body:** None (no body required)

**Expected Response:**
- **Status Code:** `200 OK`
- **Response Body:**
```json
"Categories seeded successfully"
```

**Postman Steps:**
1. Open Postman
2. Create a new request
3. Select method: **POST**
4. Enter URL: `http://localhost:8082/api/v1/categories/seed`
5. Go to **Headers** tab
6. Add header: `Content-Type: application/json`
7. Click **Send**

**Note:** If categories already exist, you'll still get a 200 response, but no new categories will be created.

---

### **Test 2: Get All Categories**

Retrieves all categories from the database.

**Request Setup:**
- **Method:** `GET`
- **URL:** `http://localhost:8082/api/v1/categories`
- **Headers:** None required
- **Body:** None

**Expected Response:**
- **Status Code:** `200 OK`
- **Response Body:** Array of category objects
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Food & Dining",
    "description": "Restaurants, groceries",
    "icon": "🍔",
    "color": "#FF6B6B",
    "categoryType": "EXPENSE",
    "isDefault": true
  },
  {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "name": "Transportation",
    "description": "Gas, public transport",
    "icon": "🚗",
    "color": "#4ECDC4",
    "categoryType": "EXPENSE",
    "isDefault": true
  },
  // ... more categories
]
```

**Postman Steps:**
1. Create a new request
2. Select method: **GET**
3. Enter URL: `http://localhost:8082/api/v1/categories`
4. Click **Send**

**Cache Note:** This endpoint uses Redis caching. The first call will fetch from database, subsequent calls within the cache TTL will return cached data.

---

### **Test 3: Get Default Categories Only**

Retrieves only categories marked as `isDefault: true`.

**Request Setup:**
- **Method:** `GET`
- **URL:** `http://localhost:8082/api/v1/categories/default`
- **Headers:** None required
- **Body:** None

**Expected Response:**
- **Status Code:** `200 OK`
- **Response Body:** Array of default category objects (similar to Test 2, but filtered)

**Postman Steps:**
1. Create a new request
2. Select method: **GET**
3. Enter URL: `http://localhost:8082/api/v1/categories/default`
4. Click **Send**

**Expected Categories:**
- Food & Dining
- Transportation
- Shopping
- Entertainment
- Healthcare
- Utilities
- Salary
- Investment
- Other

---

### **Test 4: Get Category by ID**

Retrieves a specific category using its UUID.

**Request Setup:**
- **Method:** `GET`
- **URL:** `http://localhost:8082/api/v1/categories/{id}`
  - Replace `{id}` with an actual category UUID from Test 2
- **Headers:** None required
- **Body:** None

**Example URL:**
```
http://localhost:8082/api/v1/categories/550e8400-e29b-41d4-a716-446655440000
```

**Expected Response (Success):**
- **Status Code:** `200 OK`
- **Response Body:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Food & Dining",
  "description": "Restaurants, groceries",
  "icon": "🍔",
  "color": "#FF6B6B",
  "categoryType": "EXPENSE",
  "isDefault": true
}
```

**Expected Response (Category Not Found):**
- **Status Code:** `500 Internal Server Error`
- **Response Body:**
```json
{
  "error": "Category not found with id: {your-id}"
}
```

**Postman Steps:**
1. First, run **Test 2** to get all categories and copy one of the `id` values
2. Create a new request
3. Select method: **GET**
4. Enter URL: `http://localhost:8082/api/v1/categories/{paste-the-id-here}`
5. Click **Send**

**To Test Error Case:**
- Use an invalid UUID: `http://localhost:8082/api/v1/categories/00000000-0000-0000-0000-000000000000`

---

## 🔄 Testing Through API Gateway

If you want to test through the API Gateway (port 8080), simply replace the base URL:

**Change from:**
```
http://localhost:8082/api/v1/categories
```

**To:**
```
http://localhost:8080/api/v1/categories
```

The API Gateway will automatically route the request to the expense-service using service discovery.

---

## 📦 Postman Collection Setup

### Create a Postman Collection

1. In Postman, click **New** → **Collection**
2. Name it: `WealthWise - Category API`
3. Create the following requests:

#### Request 1: Seed Categories
- **Name:** `Seed Default Categories`
- **Method:** POST
- **URL:** `{{baseUrl}}/api/v1/categories/seed`
- **Headers:** `Content-Type: application/json`

#### Request 2: Get All Categories
- **Name:** `Get All Categories`
- **Method:** GET
- **URL:** `{{baseUrl}}/api/v1/categories`

#### Request 3: Get Default Categories
- **Name:** `Get Default Categories`
- **Method:** GET
- **URL:** `{{baseUrl}}/api/v1/categories/default`

#### Request 4: Get Category by ID
- **Name:** `Get Category by ID`
- **Method:** GET
- **URL:** `{{baseUrl}}/api/v1/categories/{{categoryId}}`

### Create Environment Variables

1. Click **Environments** → **Create Environment**
2. Name it: `WealthWise Local`
3. Add variables:
   - `baseUrl`: `http://localhost:8082` (for direct service)
   - OR `baseUrl`: `http://localhost:8080` (for gateway)
   - `categoryId`: `550e8400-e29b-41d4-a716-446655440000` (example, update after Test 2)

4. Select this environment from the dropdown at the top right

---

## ✅ Verification Checklist

- [ ] Service is running on port 8082
- [ ] Database connection is working
- [ ] Can seed categories successfully
- [ ] Can retrieve all categories
- [ ] Can retrieve default categories only
- [ ] Can retrieve category by valid ID
- [ ] Error handling works for invalid ID
- [ ] Response format matches expected structure

---

## 🐛 Troubleshooting

### Issue: Connection Refused (port 8082)
**Solution:** 
- Ensure expense-service is running
- Check logs for startup errors
- Verify no other service is using port 8082

### Issue: 404 Not Found
**Solution:**
- Verify the URL path is correct: `/api/v1/categories`
- Check if service is registered with Eureka
- Try accessing through API Gateway instead

### Issue: Empty Array Response
**Solution:**
- Run the seed endpoint first (Test 1)
- Check database connection
- Verify Hibernate created the `categories` table

### Issue: 500 Internal Server Error
**Solution:**
- Check application logs
- Verify database is accessible
- Check Redis connection (for caching)

### Issue: CORS Errors (if testing from browser)
**Solution:**
- Use Postman (it doesn't have CORS restrictions)
- Or check CORS configuration in the service

---

## 📊 Expected Default Categories

After seeding, you should see these 9 default categories:

| Name | Type | Icon | Description |
|------|------|------|-------------|
| Food & Dining | EXPENSE | 🍔 | Restaurants, groceries |
| Transportation | EXPENSE | 🚗 | Gas, public transport |
| Shopping | EXPENSE | 🛍️ | Clothing, electronics |
| Entertainment | EXPENSE | 🎬 | Movies, games |
| Healthcare | EXPENSE | 🏥 | Doctor, medicine |
| Utilities | EXPENSE | 💡 | Electricity, water, internet |
| Salary | INCOME | 💰 | Monthly salary |
| Investment | INCOME | 📈 | Stocks, dividends |
| Other | BOTH | 📦 | Miscellaneous |

---

## 🔍 Additional Testing Tips

1. **Test Cache Behavior:**
   - Call GET all categories twice
   - Check logs - second call should show cache hit

2. **Test Error Scenarios:**
   - Invalid UUID format
   - Non-existent UUID
   - Malformed requests

3. **Test Response Times:**
   - First request (cache miss) vs subsequent requests (cache hit)

4. **Test Through Gateway:**
   - Compare response times
   - Verify routing works correctly

---

## 📝 Quick Reference

```
Base URL (Direct):     http://localhost:8082
Base URL (Gateway):    http://localhost:8080

GET    /api/v1/categories           → Get all categories
GET    /api/v1/categories/default   → Get default categories
GET    /api/v1/categories/{id}      → Get category by ID
POST   /api/v1/categories/seed      → Seed default categories
```

---

## 🎉 Success Criteria

Your API is working correctly if:
1. ✅ Seed endpoint returns success message
2. ✅ GET all returns array of categories
3. ✅ GET default returns filtered array
4. ✅ GET by ID returns single category object
5. ✅ Invalid ID returns appropriate error

---

**Happy Testing! 🚀**

