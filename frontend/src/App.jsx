import { useCallback, useEffect, useState } from 'react';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Teachers from './pages/Teachers';
import Classes from './pages/Classes';
import Grades from './pages/Grades';
import Attendance from './pages/Attendance';
import Nodes from './pages/Nodes';
import Login from './pages/Login';
import { api } from './api';
import { Icon } from './icons';
import { Toasts, ConfirmHost } from './components';

const TABS = [
  { id: 'dashboard', label: 'لوحة التحكم', icon: 'dashboard' },
  { id: 'students', label: 'الطلاب', icon: 'students' },
  { id: 'teachers', label: 'المعلمون', icon: 'teachers' },
  { id: 'classes', label: 'الفصول', icon: 'classes' },
  { id: 'grades', label: 'الدرجات', icon: 'grades' },
  { id: 'attendance', label: 'الحضور', icon: 'attendance' },
  { id: 'nodes', label: 'حالة العقد', icon: 'nodes' },
];

const BOTTOM_TABS = ['dashboard', 'students', 'grades', 'attendance'];
const MORE_TABS = ['teachers', 'classes', 'nodes'];

const ROLE_LABELS = { admin: 'مدير المدرسة', branch_manager: 'مدير فرع', registrar: 'مسؤول تسجيل' };

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(localStorage.getItem('nahda_token')));
  const [tab, setTab] = useState('dashboard');
  const [branches, setBranches] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [moreOpen, setMoreOpen] = useState(false);

  const notify = useCallback((msg, isErr = false) => {
    const id = Date.now() + Math.random();
    setToasts((list) => [...list.slice(-2), { id, msg, isErr }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), isErr ? 5000 : 3200);
  }, []);
  const dismissToast = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  // استعادة الجلسة عند فتح الصفحة
  useEffect(() => {
    if (!localStorage.getItem('nahda_token')) return;
    api.get('/auth/me')
      .then((u) => setUser(u))
      .catch(() => localStorage.removeItem('nahda_token'))
      .finally(() => setChecking(false));
  }, []);

  const loadBranches = useCallback(async () => {
    if (!user) return;
    try { setBranches(await api.get('/branches')); } catch (e) { notify(e.message, true); }
  }, [user, notify]);

  useEffect(() => { loadBranches(); }, [loadBranches]);

  if (checking) return <div className="loading">جار التحميل…</div>;
  if (!user) return <Login onLogin={setUser} />;

  const isAdmin = user.role === 'admin';
  const isManager = user.role === 'branch_manager';
  const canWriteStudents = isAdmin || isManager || user.role === 'registrar';
  const canManage = isAdmin || isManager; // معلمون وفصول وحذف
  const fixedBranch = isAdmin ? null : user.branch_id;
  const branchName = (branches.find((b) => b.id === user.branch_id) || {}).name;

  const logout = () => {
    localStorage.removeItem('nahda_token');
    window.location.reload();
  };

  const pages = {
    dashboard: <Dashboard notify={notify} />,
    students: <Students branches={branches} notify={notify} canWrite={canWriteStudents} canDelete={canManage} fixedBranch={fixedBranch} />,
    teachers: <Teachers branches={branches} notify={notify} canWrite={canManage} fixedBranch={fixedBranch} />,
    classes: <Classes branches={branches} notify={notify} canWrite={canManage} fixedBranch={fixedBranch} />,
    grades: <Grades branches={branches} notify={notify} canWrite={canWriteStudents} canDelete={canManage} fixedBranch={fixedBranch} />,
    attendance: <Attendance branches={branches} notify={notify} canWrite={canWriteStudents} fixedBranch={fixedBranch} />,
    nodes: <Nodes notify={notify} />,
  };

  const go = (id) => { setTab(id); setMoreOpen(false); window.scrollTo({ top: 0 }); };
  const tabOf = (id) => TABS.find((t) => t.id === id);
  const current = tabOf(tab);

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-brand">
          <span className="topbar-logo"><Icon name="school" size={22} /></span>
          <div><h1>مدرسة النهضة</h1><small>{current ? current.label : ''}</small></div>
        </div>
        <button className="avatar" onClick={() => setMoreOpen(true)} aria-label="القائمة"><Icon name="teachers" size={20} /></button>
      </header>

      <aside className="sidebar">
        <div className="brand">
          <div className="logo"><Icon name="school" size={40} /></div>
          <h1>مدرسة النهضة</h1>
          <p>نظام الإدارة الموزع · الخرطوم + عطبرة</p>
        </div>
        {TABS.map((t) => (
          <button key={t.id} className={'nav-btn' + (tab === t.id ? ' active' : '')} onClick={() => go(t.id)}>
            <Icon name={t.icon} /> {t.label}
          </button>
        ))}
        <div className="user-box">
          <div><b>{user.full_name}</b></div>
          <div className="role">{ROLE_LABELS[user.role]}{branchName ? ' - ' + branchName : ''}</div>
          <button className="btn btn-ghost" style={{ color: '#fff', borderColor: 'rgba(255,255,255,.5)', marginTop: 8, width: '100%' }} onClick={logout}><Icon name="logout" size={15} /> تسجيل الخروج</button>
        </div>
      </aside>

      <main className="main" key={tab}>{pages[tab]}</main>

      <nav className="bottom-nav" aria-label="التنقل">
        {BOTTOM_TABS.map((id) => (
          <button key={id} className={tab === id ? 'on' : ''} onClick={() => go(id)}>
            <Icon name={tabOf(id).icon} size={22} /><span>{tabOf(id).label === 'لوحة التحكم' ? 'الرئيسية' : tabOf(id).label}</span>
          </button>
        ))}
        <button className={MORE_TABS.includes(tab) || moreOpen ? 'on' : ''} onClick={() => setMoreOpen(true)}>
          <Icon name="more" size={22} /><span>المزيد</span>
        </button>
      </nav>

      {moreOpen && (
        <div className="modal-overlay sheet-overlay" onClick={() => setMoreOpen(false)}>
          <div className="modal sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-grip" />
            <div className="sheet-user">
              <span className="avatar big"><Icon name="teachers" size={24} /></span>
              <div><b>{user.full_name}</b><div className="role">{ROLE_LABELS[user.role]}{branchName ? ' - ' + branchName : ''}</div></div>
            </div>
            <div className="sheet-links">
              {MORE_TABS.map((id) => (
                <button key={id} className={tab === id ? 'on' : ''} onClick={() => go(id)}><Icon name={tabOf(id).icon} size={20} /> {tabOf(id).label}</button>
              ))}
            </div>
            <button className="btn btn-danger sheet-logout" onClick={logout}><Icon name="logout" size={16} /> تسجيل الخروج</button>
          </div>
        </div>
      )}

      <Toasts items={toasts} onDismiss={dismissToast} />
      <ConfirmHost />
    </div>
  );
}
