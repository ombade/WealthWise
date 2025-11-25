# 🚨 Docker Not Installed

## Issue

The `start-day1.sh` script requires Docker to run the infrastructure services (Redis, Kafka, MinIO), but Docker is not installed on your system.

---

## Option 1: Install Docker (Recommended)

### Install Docker on Ubuntu/Debian

```bash
# Update package index
sudo apt-get update

# Install Docker
sudo apt-get install -y docker.io

# Start Docker service
sudo systemctl start docker
sudo systemctl enable docker

# Add your user to docker group (to run without sudo)
sudo usermod -aG docker $USER

# Log out and log back in, then test
docker --version
```

### After Installing Docker

```bash
# Run the startup script
./start-day1.sh
```

---

## Option 2: Start Services Manually (Without Docker)

If you don't want to install Docker, you can start the backend services without the infrastructure:

### Start Backend Services Only

```bash
# Terminal 1: Eureka Server
cd infrastructure/eureka-server
./mvnw spring-boot:run

# Terminal 2: User Service  
cd user-service
./mvnw spring-boot:run

# Terminal 3: Expense Service
cd expense-service
./mvnw spring-boot:run

# Terminal 4: API Gateway
cd infrastructure/api-gateway
./mvnw spring-boot:run

# Terminal 5: Frontend
cd frontend
npm run dev
```

**Note:** Without Docker, you won't have:

- Redis (caching won't work)
- Kafka (events won't be published)
- MinIO (file storage won't work)

But the core functionality (authentication, CRUD operations) will still work!

---

## Option 3: Use Docker Desktop (GUI)

Download and install Docker Desktop:

- **Linux:** <https://docs.docker.com/desktop/install/linux-install/>
- **Windows:** <https://docs.docker.com/desktop/install/windows-install/>
- **Mac:** <https://docs.docker.com/desktop/install/mac-install/>

---

## Quick Test (Frontend Only)

The frontend is already running! Test it now:

1. Open: <http://localhost:5173>
2. You'll see the beautiful login page
3. Registration/login won't work yet (needs backend)

---

## Recommendation

**For full functionality:** Install Docker (Option 1)
**For quick testing:** Start services manually (Option 2)
**For development:** Use Docker Desktop (Option 3)
