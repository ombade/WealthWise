# Day 1 Complete - Quick Reference

## Start All Services

```bash
./start-day1.sh
```

## URLs

- Eureka: <http://localhost:8761>
- API Gateway: <http://localhost:8080>
- User Service: <http://localhost:8081>
- MinIO: <http://localhost:9001> (admin/password123)

## Test Commands

### Register

```bash
curl -X POST http://localhost:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123","firstName":"Test","lastName":"User"}'
```

### Login

```bash
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123"}'
```

## What's Next?

See `DAY1_COMPLETE.md` for full documentation.

Ready for Day 2: Expense Service! 🚀
