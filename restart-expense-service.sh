#!/bin/bash

echo "🔄 Restarting Expense Service..."
echo ""

# Navigate to expense-service directory
cd "$(dirname "$0")/expense-service" || exit 1

# Kill any existing process on port 8082
echo "📋 Checking for existing processes on port 8082..."
PID=$(lsof -ti:8082)
if [ -n "$PID" ]; then
    echo "⚠️  Found process $PID on port 8082. Stopping it..."
    kill -9 "$PID"
    sleep 2
else
    echo "✅ No existing process found on port 8082"
fi

# Clean and rebuild
echo ""
echo "🧹 Cleaning and rebuilding..."
./mvnw clean package -DskipTests

# Check if build was successful
if [ $? -ne 0 ]; then
    echo "❌ Build failed! Please check the errors above."
    exit 1
fi

echo ""
echo "✅ Build successful!"
echo ""
echo "🚀 Starting Expense Service..."
echo "   Access at: http://localhost:8082"
echo "   Health check: http://localhost:8082/api/v1/health"
echo ""
echo "Press Ctrl+C to stop the service"
echo ""

# Start the service
./mvnw spring-boot:run

