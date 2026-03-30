import React, { useState, useEffect } from 'react';
import axios from 'axios';
const API = process.env.REACT_APP_API_URL || 'http://localhost:8000';
export default function About() {
  const [health, setHealth] = useState(null);
  useEffect(() => {
    axios.get(`${API}/health`).then(r=>setHealth(r.data.status)).catch(()=>setHealth('error'));
  }, []);
  return (
    <div className="page">
      <h1 className="page-title">👤 Thông tin sinh viên</h1>
      <div className="about-card">
        <div className="about-avatar">👨‍💻</div>
        <div className="about-name">Nguyễn Văn Tường</div>
        <div className="about-rows">
          <div className="about-row"><span className="about-label">MSSV</span><span className="about-value">2251220177</span></div>
          <div className="about-row"><span className="about-label">Lớp</span><span className="about-value">22CT2</span></div>
          <div className="about-row"><span className="about-label">Ứng dụng</span><span className="about-value">TaskManager – Quản lý công việc cá nhân</span></div>
          <div className="about-row"><span className="about-label">Tech Stack</span><span className="about-value">FastAPI · React · PostgreSQL · Docker</span></div>
        </div>
        {health && (
          <div className="health-badge">
            <span className="pulse-dot"></span>
            API Status: {health === 'ok' ? 'OK ✓' : 'Error'}
          </div>
        )}
      </div>
    </div>
  );
}
