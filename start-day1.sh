#!/bin/bash

set -e

SESSION="wealthwise"
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "🚀 Starting WealthWise Day 1 Services (tmux version)..."
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}📦 Step 1: Starting Docker Infrastructure...${NC}"
docker compose up -d
echo -e "${GREEN}✅ Docker started${NC}"
echo ""

#######################################################
# Safely kill old tmux session (fixes the set -e issue)
#######################################################
set +e
if tmux has-session -t $SESSION 2>/dev/null; then
    echo "🛑 Existing tmux session found — killing it..."
    tmux kill-session -t $SESSION
fi
set -e

echo -e "${BLUE}🧪 Creating tmux session: $SESSION${NC}"
tmux new-session -d -s $SESSION

#############################################
# Window 0: Eureka Server
#############################################
tmux rename-window -t $SESSION:0 'eureka'
tmux send-keys -t $SESSION:0 \
"cd $ROOT_DIR/infrastructure/eureka-server && ./mvnw spring-boot:run" C-m

#############################################
# Window 1: User Service
#############################################
tmux new-window -t $SESSION:1 -n 'user'
tmux send-keys -t $SESSION:1 \
"cd $ROOT_DIR/user-service && ./mvnw spring-boot:run" C-m

#############################################
# Window 2: Expense Service
#############################################
tmux new-window -t $SESSION:2 -n 'expense'
tmux send-keys -t $SESSION:2 \
"cd $ROOT_DIR/expense-service && ./mvnw spring-boot:run" C-m

#############################################
# Window 3: API Gateway
#############################################
tmux new-window -t $SESSION:3 -n 'gateway'
tmux send-keys -t $SESSION:3 \
"cd $ROOT_DIR/infrastructure/api-gateway && ./mvnw spring-boot:run" C-m

#############################################
# Window 4: Document RAG Service
#############################################
tmux new-window -t $SESSION:4 -n 'doc-rag'
tmux send-keys -t $SESSION:4 \
"cd $ROOT_DIR/services/document-rag-service && ./mvnw spring-boot:run" C-m

#############################################
# Window 5: Financial Tools Service
#############################################
tmux new-window -t $SESSION:5 -n 'fin-tools'
tmux send-keys -t $SESSION:5 \
"cd $ROOT_DIR/services/financial-tools-service && ./mvnw spring-boot:run" C-m

#############################################
# Window 6: Frontend (Vite)
#############################################
tmux new-window -t $SESSION:6 -n 'frontend'
tmux send-keys -t $SESSION:6 \
"cd $ROOT_DIR/frontend && npm run dev" C-m

#######################################################
# Final Instructions
#######################################################

echo ""
echo -e "${GREEN}=================================================${NC}"
echo -e "${GREEN}   ✅ All Services Launched in tmux Session     ${NC}"
echo -e "${GREEN}=================================================${NC}"
echo ""
echo "🔍 Use these commands:"
echo "   ➤ Open logs:        tmux attach -t $SESSION"
echo "   ➤ Switch windows:   Ctrl + b, then 0–6"
echo "   ➤ Detach:           Ctrl + b, then d"
echo "   ➤ Kill all:         tmux kill-session -t $SESSION"
echo ""
echo "📋 Services:"
echo "   0: Eureka Server (8761)"
echo "   1: User Service (8081)"
echo "   2: Expense Service (8082)"
echo "   3: API Gateway (8080)"
echo "   4: Document RAG Service (8084)"
echo "   5: Financial Tools Service (8085)"
echo "   6: Frontend (5173)"
echo ""

tmux attach-session -t $SESSION
