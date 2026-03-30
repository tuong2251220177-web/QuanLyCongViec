from fastapi import FastAPI, HTTPException, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import os
import psycopg2
from psycopg2.extras import RealDictCursor
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title=os.getenv("APP_NAME", "TaskManager API"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    conn = psycopg2.connect(
        host=os.getenv("DB_HOST", "db"),
        port=os.getenv("DB_PORT", "5432"),
        database=os.getenv("DB_NAME", "taskmanager"),
        user=os.getenv("DB_USER", "postgres"),
        password=os.getenv("DB_PASSWORD", "postgres"),
        cursor_factory=RealDictCursor
    )
    try:
        yield conn
    finally:
        conn.close()

def init_db():
    conn = psycopg2.connect(
        host=os.getenv("DB_HOST", "db"),
        port=os.getenv("DB_PORT", "5432"),
        database=os.getenv("DB_NAME", "taskmanager"),
        user=os.getenv("DB_USER", "postgres"),
        password=os.getenv("DB_PASSWORD", "postgres"),
    )
    cur = conn.cursor()
    cur.execute("""
        CREATE TABLE IF NOT EXISTS tasks (
            id SERIAL PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            description TEXT DEFAULT '',
            status VARCHAR(50) DEFAULT 'pending',
            tag VARCHAR(50) DEFAULT '',
            tag_color VARCHAR(20) DEFAULT '#6366f1',
            deadline DATE DEFAULT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    for col, definition in [
        ("tag", "VARCHAR(50) DEFAULT ''"),
        ("tag_color", "VARCHAR(20) DEFAULT '#6366f1'"),
        ("deadline", "DATE DEFAULT NULL"),
    ]:
        cur.execute(f"ALTER TABLE tasks ADD COLUMN IF NOT EXISTS {col} {definition}")
    conn.commit()
    cur.close()
    conn.close()

@app.on_event("startup")
def startup():
    import time
    for i in range(10):
        try:
            init_db()
            break
        except Exception:
            time.sleep(3)

class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    status: Optional[str] = "pending"
    tag: Optional[str] = ""
    tag_color: Optional[str] = "#6366f1"
    deadline: Optional[str] = None

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    tag: Optional[str] = None
    tag_color: Optional[str] = None
    deadline: Optional[str] = None

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.get("/about")
def about():
    return {
        "student_name": "Nguyễn Văn Tường",
        "student_id": "2251220177",
        "class": "22CT2",
        "app_name": os.getenv("APP_NAME", "TaskManager"),
        "description": "Ứng dụng quản lý công việc cá nhân"
    }

@app.get("/tasks/stats")
def get_stats(db=Depends(get_db)):
    cur = db.cursor()
    cur.execute("SELECT COUNT(*) as total FROM tasks")
    total = cur.fetchone()["total"]
    cur.execute("SELECT COUNT(*) as c FROM tasks WHERE status='pending'")
    pending = cur.fetchone()["c"]
    cur.execute("SELECT COUNT(*) as c FROM tasks WHERE status='in-progress'")
    in_progress = cur.fetchone()["c"]
    cur.execute("SELECT COUNT(*) as c FROM tasks WHERE status='done'")
    done = cur.fetchone()["c"]
    cur.execute("SELECT COUNT(*) as c FROM tasks WHERE deadline < CURRENT_DATE AND status != 'done'")
    overdue = cur.fetchone()["c"]
    return {"total": total, "pending": pending, "in_progress": in_progress, "done": done, "overdue": overdue}

@app.get("/tasks")
def get_tasks(
    search: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    tag: Optional[str] = Query(None),
    db=Depends(get_db)
):
    cur = db.cursor()
    query = "SELECT * FROM tasks WHERE 1=1"
    params = []
    if search:
        query += " AND (LOWER(title) LIKE %s OR LOWER(description) LIKE %s)"
        params += [f"%{search.lower()}%", f"%{search.lower()}%"]
    if status and status != "all":
        query += " AND status = %s"
        params.append(status)
    if tag and tag != "all":
        query += " AND tag = %s"
        params.append(tag)
    query += " ORDER BY created_at DESC"
    cur.execute(query, params)
    return [dict(t) for t in cur.fetchall()]

@app.get("/tasks/{task_id}")
def get_task(task_id: int, db=Depends(get_db)):
    cur = db.cursor()
    cur.execute("SELECT * FROM tasks WHERE id = %s", (task_id,))
    task = cur.fetchone()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return dict(task)

@app.post("/tasks", status_code=201)
def create_task(task: TaskCreate, db=Depends(get_db)):
    cur = db.cursor()
    cur.execute(
        "INSERT INTO tasks (title, description, status, tag, tag_color, deadline) VALUES (%s, %s, %s, %s, %s, %s) RETURNING *",
        (task.title, task.description, task.status, task.tag, task.tag_color, task.deadline or None)
    )
    db.commit()
    return dict(cur.fetchone())

@app.put("/tasks/{task_id}")
def update_task(task_id: int, task: TaskUpdate, db=Depends(get_db)):
    cur = db.cursor()
    cur.execute("SELECT * FROM tasks WHERE id = %s", (task_id,))
    existing = cur.fetchone()
    if not existing:
        raise HTTPException(status_code=404, detail="Task not found")
    u = dict(existing)
    for f in ["title", "description", "status", "tag", "tag_color", "deadline"]:
        v = getattr(task, f)
        if v is not None:
            u[f] = v
    cur.execute(
        "UPDATE tasks SET title=%s, description=%s, status=%s, tag=%s, tag_color=%s, deadline=%s WHERE id=%s RETURNING *",
        (u["title"], u["description"], u["status"], u["tag"], u["tag_color"], u.get("deadline") or None, task_id)
    )
    db.commit()
    return dict(cur.fetchone())

@app.delete("/tasks/{task_id}")
def delete_task(task_id: int, db=Depends(get_db)):
    cur = db.cursor()
    cur.execute("DELETE FROM tasks WHERE id=%s RETURNING id", (task_id,))
    db.commit()
    deleted = cur.fetchone()
    if not deleted:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted"}
