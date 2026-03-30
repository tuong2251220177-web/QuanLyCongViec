# TaskManager – Quản lý công việc cá nhân

> **Sinh viên:** Nguyễn Văn Tường | **MSSV:** 2251220177 | **Lớp:** 22CT2

Ứng dụng quản lý công việc cá nhân xây dựng với FastAPI + React + PostgreSQL, triển khai bằng Docker Compose.

---

## 🚀 Chạy nhanh

```bash
git clone https://github.com/<your-username>/taskmanager.git
cd taskmanager
docker compose up --build
```

| Service  | URL                        |
|----------|---------------------------|
| Frontend | http://localhost:3000      |
| Backend  | http://localhost:8000      |
| API Docs | http://localhost:8000/docs |
| Health   | http://localhost:8000/health |
| About    | http://localhost:3000/about  |

---

## 🗂️ Cấu trúc project

```
taskmanager/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── .env
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.js / App.css
│   │   └── pages/
│   │       ├── Tasks.js
│   │       └── About.js
│   ├── public/index.html
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── .env
│   └── .env.example
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## 🔌 API Endpoints

| Method | Endpoint        | Mô tả                  |
|--------|-----------------|------------------------|
| GET    | /health         | Health check           |
| GET    | /about          | Thông tin sinh viên    |
| GET    | /tasks          | Lấy tất cả công việc  |
| GET    | /tasks/{id}     | Lấy 1 công việc        |
| POST   | /tasks          | Tạo công việc mới      |
| PUT    | /tasks/{id}     | Cập nhật công việc     |
| DELETE | /tasks/{id}     | Xoá công việc          |

---

## 🌿 Git Branches

| Branch           | Mục đích                        |
|------------------|---------------------------------|
| main             | Production-ready code           |
| develop          | Tích hợp các tính năng          |
| feature/backend  | Phát triển Backend API          |
| feature/frontend | Phát triển Frontend React       |
| feature/docker   | Cấu hình Docker & Compose       |
