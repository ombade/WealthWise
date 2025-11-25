#!/bin/bash

# WealthWise Day 1 - Startup Script
# This script starts all Day 1 services in the correct order

set -e

echo "🚀 Starting WealthWise Day 1 Services..."
echo ""

# Colors for output
GREEN='\033[0.32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Step 1: Start Docker infrastructure
echo -e "${BLUE}📦 Step 1: Starting Docker Infrastructure (Redis, Kafka, MinIO)...${NC}"
docker-compose up -d
echo -e "${GREEN}✅ Docker services started${NC}"
echo ""
sleep 5

# Step 2: Start Eureka Server
echo -e "${BLUE}🔍 Step 2: Starting Eureka Server...${NC}"
cd infrastructure/eureka-server
gnome-terminal -- bash -c "./mvnw spring-boot:run; exec bash" &
EUREKA_PID=$!
echo -e "${GREEN}✅ Eureka Server starting... (Terminal opened)${NC}"
echo "   Access Eureka Dashboard at: http://localhost:8761"
echo ""
sleep 15

# Step 3: Start User Service
echo -e "${BLUE}👤 Step 3: Starting User Service...${NC}"
cd ../../user-service
gnome-terminal -- bash -c "./mvnw spring-boot:run; exec bash" &
USER_PID=$!
echo -e "${GREEN}✅ User Service starting... (Terminal opened)${NC}"
echo "   User Service will run on: http://localhost:8081"
echo ""
sleep 10

# Step 4: Start API Gateway
echo -e "${BLUE}🌐 Step 4: Starting API Gateway...${NC}"
cd ../infrastructure/api-gateway
gnome-terminal -- bash -c "./mvnw spring-boot:run; exec bash" &
GATEWAY_PID=$!
echo -e "${GREEN}✅ API Gateway starting... (Terminal opened)${NC}"
echo "   API Gateway running on: http://localhost:8080"
echo ""
sleep 10

# Summary
echo -e "${GREEN}════════════════════════════════════════════════${NC}"
echo -e "${GREEN}✅ All Day 1 Services Started Successfully!${NC}"
echo -e "${GREEN}════════════════════════════════════════════════${NC}"
echo ""
echo "📊 Service Status:"
echo "  • Eureka Server:     http://localhost:8761"
echo "  • API Gateway:       http://localhost:8080"
echo "  • User Service:      http://localhost:8081"
echo "  • Redis:             localhost:6379"
echo "  • Kafka:             localhost:9092"
echo "  • MinIO Console:     http://localhost:9001"
echo ""
echo "🧪 Test Authentication:"
echo "  curl -X POST http://localhost:8080/api/v1/auth/register \\"
echo "    -H 'Content-Type: application/json' \\"
echo "    -d '{\"email\":\"test@example.com\",\"password\":\"password123\",\"firstName\":\"Test\",\"lastName\":\"User\"}'"
echo ""
echo -e "${BLUE}📝 Check Eureka Dashboard to see all registered services${NC}"
echo ""
echo "To stop all services:"
echo "  - Close terminal windows"
echo "  - Run: docker-compose down"
