import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import Tasks from './pages/Tasks';
import About from './pages/About';
import './App.css';

export default function App() {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  const addToast = (msg, type = 'success') => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  };

  return (
    <BrowserRouter>
      <div className="app-shell">
        <nav className="navbar">
          <span className="nav-brand">✅ TaskManager</span>
          <div className="nav-links">
            <NavLink to="/" end className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>Công việc</NavLink>
            <NavLink to="/about" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>Về tôi</NavLink>
            <button className="dark-toggle" onClick={() => setDark(d => !d)} title="Toggle dark mode">
              {dark ? '☀️' : '🌙'}
            </button>
          </div>
        </nav>

        <div className="toast-container">
          {toasts.map(t => (
            <div key={t.id} className={`toast ${t.type}`}>
              {t.type === 'success' ? '✓' : t.type === 'error' ? '✕' : 'ℹ'} {t.msg}
            </div>
          ))}
        </div>

        <div className="app-body">
          <Routes>
            <Route path="/" element={<Tasks addToast={addToast} />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}
