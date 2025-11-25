#!/bin/bash

# WealthWise - Manual Startup (No Docker Required)
# This script starts backend services without Docker infrastructure

set -e

echo "🚀 Starting WealthWise Backend Services (No Docker)..."
echo ""
echo "⚠️  Note: Redis, Kafka, and MinIO will not be available"
echo "   Core features (auth, CRUD) will work fine!"
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: Start Eureka Server
echo -e "${BLUE}🔍 Step 1: Starting Eureka Server...${NC}"
cd infrastructure/eureka-server
gnome-terminal -- bash -c "echo 'Starting Eureka Server...'; ./mvnw spring-boot:run; exec bash" &
echo -e "${GREEN}✅ Eureka Server starting...${NC}"
echo "   Access at: http://localhost:8761"
echo ""
sleep 15

# Step 2: Start User Service
echo -e "${BLUE}👤 Step 2: Starting User Service...${NC}"
cd ../../user-service
gnome-terminal -- bash -c "echo 'Starting User Service...'; ./mvnw spring-boot:run; exec bash" &
echo -e "${GREEN}✅ User Service starting...${NC}"
echo "   Running on: http://localhost:8081"
echo ""
sleep 10

# Step 3: Start API Gateway
echo -e "${BLUE}🌐 Step 3: Starting API Gateway...${NC}"
cd ../infrastructure/api-gateway
gnome-terminal -- bash -c "echo 'Starting API Gateway...'; ./mvnw spring-boot:run; exec bash" &
echo -e "${GREEN}✅ API Gateway starting...${NC}"
echo "   Running on: http://localhost:8080"
echo ""
sleep 10

# Summary
echo -e "${GREEN}════════════════════════════════════════════════${NC}"
echo -e "${GREEN}✅ Backend Services Started!${NC}"
echo -e "${GREEN}════════════════════════════════════════════════${NC}"
echo ""
echo "📊 Running Services:"
echo "  • Eureka Server:     http://localhost:8761"
echo "  • API Gateway:       http://localhost:8080"
echo "  • User Service:      http://localhost:8081"
echo "  • Frontend:          http://localhost:5173"
echo ""
echo -e "${YELLOW}⚠️  Not Running (Docker required):${NC}"
echo "  • Redis (caching)"
echo "  • Kafka (events)"
echo "  • MinIO (file storage)"
echo ""
echo "🎯 Test Your Application:"
echo "  1. Open http://localhost:5173"
echo "  2. Register a new account"
echo "  3. Login and explore!"
echo ""
echo -e "${BLUE}📝 Check Eureka Dashboard to see registered services${NC}"
echo ""
