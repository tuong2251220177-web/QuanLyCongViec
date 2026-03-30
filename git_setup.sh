#!/bin/bash
# ==========================================================
# Script khởi tạo Git repo với đầy đủ commit + branch
# Chạy: bash git_setup.sh
# ==========================================================

set -e

echo "🔧 Khởi tạo Git repository..."
git init
git config user.name "Nguyễn Văn Tường"
git config user.email "2251220177@student.edu.vn"

# ---------- BRANCH: main ----------
echo ""
echo "📌 [main] Initial commit..."
git add .gitignore README.md
git commit -m "init: khởi tạo project TaskManager"

# ---------- BRANCH: feature/backend ----------
echo ""
echo "📌 [feature/backend] ..."
git checkout -b feature/backend

git add backend/requirements.txt
git commit -m "feat(backend): thêm dependencies FastAPI, psycopg2, uvicorn"

git add backend/.env backend/.env.example
git commit -m "feat(backend): cấu hình environment variables (.env)"

git add backend/main.py
git commit -m "feat(backend): tạo API CRUD tasks, /health, /about với FastAPI"

git add backend/Dockerfile
git commit -m "feat(backend): thêm Dockerfile cho backend service"

# ---------- BRANCH: feature/frontend ----------
echo ""
echo "📌 [feature/frontend] ..."
git checkout -b feature/frontend

git add frontend/package.json frontend/public/ frontend/src/index.js
git commit -m "feat(frontend): khởi tạo React app với react-router-dom"

git add frontend/src/App.js frontend/src/App.css
git commit -m "feat(frontend): tạo layout Navbar và routing /  và /about"

git add frontend/src/pages/Tasks.js
git commit -m "feat(frontend): trang Tasks - hiển thị, thêm, xoá, cập nhật công việc"

git add frontend/src/pages/About.js
git commit -m "feat(frontend): trang About - thông tin sinh viên và health check"

git add frontend/.env frontend/.env.example
git commit -m "feat(frontend): cấu hình REACT_APP_API_URL qua .env"

git add frontend/Dockerfile frontend/nginx.conf
git commit -m "feat(frontend): thêm Dockerfile multi-stage build + nginx config"

# ---------- BRANCH: feature/docker ----------
echo ""
echo "📌 [feature/docker] ..."
git checkout -b feature/docker

git add docker-compose.yml
git commit -m "feat(docker): thêm docker-compose.yml cho backend + frontend + db"

# ---------- Merge vào develop ----------
echo ""
echo "📌 Merge vào [develop]..."
git checkout -b develop
git merge feature/backend --no-ff -m "merge: tích hợp backend vào develop"
git merge feature/frontend --no-ff -m "merge: tích hợp frontend vào develop"
git merge feature/docker --no-ff -m "merge: tích hợp docker config vào develop"

# ---------- Merge vào main ----------
echo ""
echo "📌 Merge vào [main]..."
git checkout main
git merge develop --no-ff -m "release: v1.0.0 - TaskManager hoàn chỉnh"

echo ""
echo "✅ Git setup hoàn tất!"
echo ""
echo "📊 Danh sách branch:"
git branch -a
echo ""
echo "📝 Commit history:"
git log --oneline --all | head -20
echo ""
echo "👉 Tiếp theo - push lên GitHub:"
echo "   git remote add origin https://github.com/<your-username>/taskmanager.git"
echo "   git push -u origin main"
echo "   git push origin develop feature/backend feature/frontend feature/docker"
