#!/bin/bash
# ==========================================================
# Build & Push images lên Docker Hub
# Thay YOUR_DOCKERHUB_USERNAME bằng username thật của bạn
# Chạy: bash dockerhub_push.sh
# ==========================================================

DOCKERHUB_USERNAME="YOUR_DOCKERHUB_USERNAME"

echo "🐳 Đăng nhập Docker Hub..."
docker login

echo ""
echo "🔨 Build backend image..."
docker build -t $DOCKERHUB_USERNAME/taskmanager-backend:latest ./backend

echo ""
echo "🔨 Build frontend image..."
docker build -t $DOCKERHUB_USERNAME/taskmanager-frontend:latest ./frontend

echo ""
echo "⬆️  Push backend..."
docker push $DOCKERHUB_USERNAME/taskmanager-backend:latest

echo ""
echo "⬆️  Push frontend..."
docker push $DOCKERHUB_USERNAME/taskmanager-frontend:latest

echo ""
echo "✅ Push hoàn tất!"
echo "   🔗 https://hub.docker.com/r/$DOCKERHUB_USERNAME/taskmanager-backend"
echo "   🔗 https://hub.docker.com/r/$DOCKERHUB_USERNAME/taskmanager-frontend"
