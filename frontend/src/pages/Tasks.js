import React, { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const TAG_COLORS = ['#6366f1','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444','#8b5cf6','#06b6d4'];
const STATUS_LABELS = { pending: 'Chờ xử lý', 'in-progress': 'Đang làm', done: 'Hoàn thành' };
const STATUS_BADGE  = { pending: 'badge-pending', 'in-progress': 'badge-in-progress', done: 'badge-done' };

function deadlineStatus(deadline) {
  if (!deadline) return null;
  const today = new Date(); today.setHours(0,0,0,0);
  const d = new Date(deadline); d.setHours(0,0,0,0);
  const diff = Math.ceil((d - today) / 86400000);
  if (diff < 0) return 'overdue';
  if (diff <= 2) return 'soon';
  return 'ok';
}

function DeadlineBadge({ deadline, status }) {
  if (!deadline || status === 'done') return null;
  const ds = deadlineStatus(deadline);
  const label = new Date(deadline).toLocaleDateString('vi-VN');
  if (ds === 'overdue') return <span className="deadline-badge overdue">⚠️ Quá hạn {label}</span>;
  if (ds === 'soon')    return <span className="deadline-badge soon">⏰ Gần hạn {label}</span>;
  return <span className="deadline-badge">📅 {label}</span>;
}

// ── Modal Form ────────────────────────────────────────────────
function TaskModal({ open, onClose, onSave, initial }) {
  const [form, setForm] = useState({ title:'', description:'', status:'pending', tag:'', tag_color:'#6366f1', deadline:'' });
  useEffect(() => {
    if (open) setForm(initial || { title:'', description:'', status:'pending', tag:'', tag_color:'#6366f1', deadline:'' });
  }, [open, initial]);
  if (!open) return null;
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{initial?.id ? '✏️ Sửa công việc' : '➕ Thêm công việc mới'}</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="form-group">
          <label>Tiêu đề *</label>
          <input value={form.title} onChange={e=>set('title',e.target.value)} placeholder="Tên công việc..." autoFocus />
        </div>
        <div className="form-group">
          <label>Mô tả</label>
          <textarea value={form.description} onChange={e=>set('description',e.target.value)} placeholder="Chi tiết..." />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Trạng thái</label>
            <select value={form.status} onChange={e=>set('status',e.target.value)}>
              <option value="pending">Chờ xử lý</option>
              <option value="in-progress">Đang làm</option>
              <option value="done">Hoàn thành</option>
            </select>
          </div>
          <div className="form-group">
            <label>Deadline</label>
            <input type="date" value={form.deadline||''} onChange={e=>set('deadline',e.target.value)} />
          </div>
        </div>
        <div className="form-group">
          <label>Nhãn (Tag)</label>
          <input value={form.tag} onChange={e=>set('tag',e.target.value)} placeholder="Ví dụ: Học tập, Công việc..." maxLength={30} />
        </div>
        <div className="form-group">
          <label>Màu nhãn</label>
          <div className="color-picker-row">
            {TAG_COLORS.map(c => (
              <div key={c} className={`color-dot${form.tag_color===c?' selected':''}`}
                style={{background:c}} onClick={()=>set('tag_color',c)} />
            ))}
          </div>
        </div>
        <div className="modal-actions">
          <button className="btn btn-outline" onClick={onClose}>Huỷ</button>
          <button className="btn btn-primary" onClick={()=>form.title.trim()&&onSave(form)} disabled={!form.title.trim()}>
            {initial?.id ? 'Lưu thay đổi' : 'Thêm công việc'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Task Item ─────────────────────────────────────────────────
function TaskItem({ task, onStatusChange, onDelete, onEdit }) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleVal, setTitleVal] = useState(task.title);
  const inputRef = useRef();

  useEffect(() => { if (editingTitle) inputRef.current?.focus(); }, [editingTitle]);

  const saveTitle = () => {
    setEditingTitle(false);
    if (titleVal.trim() && titleVal !== task.title) onEdit({ ...task, title: titleVal.trim() });
    else setTitleVal(task.title);
  };

  const ds = deadlineStatus(task.deadline);
  const isOverdue = ds === 'overdue' && task.status !== 'done';

  return (
    <div className={`task-item ${task.status}${isOverdue?' overdue':''}`}>
      <div className="task-main">
        <div className="task-top">
          {editingTitle ? (
            <input ref={inputRef} className="task-title-input" value={titleVal}
              onChange={e=>setTitleVal(e.target.value)}
              onBlur={saveTitle} onKeyDown={e=>{if(e.key==='Enter')saveTitle();if(e.key==='Escape'){setEditingTitle(false);setTitleVal(task.title);}}} />
          ) : (
            <span className="task-title-display" onClick={()=>setEditingTitle(true)} title="Click để sửa">{task.title}</span>
          )}
          <span className={`badge ${STATUS_BADGE[task.status]||'badge-pending'}`}>{STATUS_LABELS[task.status]||task.status}</span>
          {isOverdue && <span className="badge badge-overdue">Quá hạn</span>}
          {task.tag && <span className="tag-badge" style={{background:task.tag_color||'#6366f1'}}>{task.tag}</span>}
        </div>
        {task.description && <div className="task-desc">{task.description}</div>}
        <div className="task-meta">
          <DeadlineBadge deadline={task.deadline} status={task.status} />
        </div>
      </div>
      <div className="task-actions">
        <select className="status-select" value={task.status} onChange={e=>onStatusChange(task.id, e.target.value)}>
          <option value="pending">Chờ xử lý</option>
          <option value="in-progress">Đang làm</option>
          <option value="done">Hoàn thành</option>
        </select>
        <button className="btn-icon" title="Sửa" onClick={()=>onEdit(task)}>✏️</button>
        <button className="btn-icon delete" title="Xoá" onClick={()=>onDelete(task.id)}>🗑</button>
      </div>
    </div>
  );
}

// ── Main Tasks Page ───────────────────────────────────────────
export default function Tasks({ addToast }) {
  const [tasks, setTasks]     = useState([]);
  const [stats, setStats]     = useState({total:0,pending:0,in_progress:0,done:0,overdue:0});
  const [search, setSearch]   = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterTag, setFilterTag]       = useState('all');
  const [modal, setModal]     = useState(false);
  const [editing, setEditing] = useState(null);
  const [allTags, setAllTags] = useState([]);

  const fetchStats = useCallback(async () => {
    try { const r = await axios.get(`${API}/tasks/stats`); setStats(r.data); } catch {}
  }, []);

  const fetchTasks = useCallback(async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (filterStatus !== 'all') params.status = filterStatus;
      if (filterTag !== 'all') params.tag = filterTag;
      const r = await axios.get(`${API}/tasks`, { params });
      setTasks(r.data);
      // collect unique tags
      const tags = [...new Set(r.data.map(t=>t.tag).filter(Boolean))];
      setAllTags(tags);
    } catch { addToast('Không thể kết nối server', 'error'); }
  }, [search, filterStatus, filterTag]);

  useEffect(() => { fetchTasks(); fetchStats(); }, [fetchTasks, fetchStats]);

  // debounce search
  const searchTimer = useRef();
  const handleSearch = (v) => {
    setSearch(v);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(fetchTasks, 350);
  };

  const handleSave = async (form) => {
    try {
      if (editing?.id) {
        await axios.put(`${API}/tasks/${editing.id}`, form);
        addToast('Đã cập nhật công việc ✓');
      } else {
        await axios.post(`${API}/tasks`, form);
        addToast('Đã thêm công việc mới ✓');
      }
      setModal(false); setEditing(null);
      fetchTasks(); fetchStats();
    } catch { addToast('Thao tác thất bại', 'error'); }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await axios.put(`${API}/tasks/${id}`, { status });
      addToast(`Đã chuyển sang: ${STATUS_LABELS[status]}`, 'info');
      fetchTasks(); fetchStats();
    } catch {}
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/tasks/${id}`);
      addToast('Đã xoá công việc', 'info');
      fetchTasks(); fetchStats();
    } catch {}
  };

  const openEdit = (task) => { setEditing(task); setModal(true); };
  const openAdd  = () => { setEditing(null); setModal(true); };

  return (
    <div className="page">
      {/* Dashboard */}
      <div className="stats-grid">
        <div className="stat-card total"><div className="stat-num">{stats.total}</div><div className="stat-label">Tổng</div></div>
        <div className="stat-card pending"><div className="stat-num">{stats.pending}</div><div className="stat-label">Chờ xử lý</div></div>
        <div className="stat-card inprog"><div className="stat-num">{stats.in_progress}</div><div className="stat-label">Đang làm</div></div>
        <div className="stat-card done"><div className="stat-num">{stats.done}</div><div className="stat-label">Hoàn thành</div></div>
        <div className="stat-card overdue"><div className="stat-num">{stats.overdue}</div><div className="stat-label">Quá hạn</div></div>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input value={search} onChange={e=>handleSearch(e.target.value)} placeholder="Tìm kiếm công việc..." />
        </div>
        <select className="filter-select" value={filterStatus} onChange={e=>{setFilterStatus(e.target.value);}}>
          <option value="all">Tất cả trạng thái</option>
          <option value="pending">Chờ xử lý</option>
          <option value="in-progress">Đang làm</option>
          <option value="done">Hoàn thành</option>
        </select>
        {allTags.length > 0 && (
          <select className="filter-select" value={filterTag} onChange={e=>setFilterTag(e.target.value)}>
            <option value="all">Tất cả nhãn</option>
            {allTags.map(t=><option key={t} value={t}>{t}</option>)}
          </select>
        )}
        <button className="btn-add-task" onClick={openAdd}>＋ Thêm mới</button>
      </div>

      {/* Task List */}
      <div className="section-title">{tasks.length} công việc</div>
      <div className="task-list">
        {tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <div className="empty-text">{search||filterStatus!=='all'||filterTag!=='all' ? 'Không tìm thấy công việc phù hợp.' : 'Chưa có công việc nào. Hãy thêm mới!'}</div>
          </div>
        ) : tasks.map(t => (
          <TaskItem key={t.id} task={t}
            onStatusChange={handleStatusChange}
            onDelete={handleDelete}
            onEdit={task => { if (task.title && !task.id) { handleSave(task); } else { openEdit(task); } }}
          />
        ))}
      </div>

      <TaskModal open={modal} onClose={()=>{setModal(false);setEditing(null);}} onSave={handleSave} initial={editing} />
    </div>
  );
}
