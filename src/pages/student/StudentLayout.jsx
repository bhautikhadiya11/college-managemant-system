// src/student/StudentLayout.jsx
import { useState, useEffect, useRef } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard, CalendarCheck, BookOpen, Bell,
  Image, ClipboardList, CreditCard, Menu, X, GraduationCap
} from "lucide-react";
import axios from "axios";

/* ─── Styles — matches ProfessorLayout cleanly ─────────────────────────── */
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');

  .sl-root { font-family: 'Outfit', sans-serif; }

  /* ── sidebar ── */
  .sl-sidebar {
    width: 244px;
    background: linear-gradient(170deg, #0f172a 0%, #1e1b4b 50%, #1e3a5f 100%);
    height: 100dvh;
    position: fixed; left: 0; top: 0;
    display: flex; flex-direction: column;
    z-index: 120;
    transition: transform 0.3s cubic-bezier(0.4,0,0.2,1);
    box-shadow: 4px 0 30px rgba(0,0,0,0.25);
    overflow: hidden;
    overscroll-behavior: contain;
  }
  .sl-sidebar::before {
    content: '';
    position: absolute; inset: 0;
    background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none'%3E%3Cg fill='%23ffffff' fill-opacity='0.02'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
    pointer-events: none;
  }
  .sl-sidebar-inner {
    position: relative; z-index: 1;
    display: flex; flex-direction: column; height: 100%;
    padding: 1.35rem 1.05rem; overflow: hidden;
  }

  .sl-logo {
    display: flex; align-items: center; justify-content: space-between;
    gap: 0.75rem; margin-bottom: 2rem; padding: 0 0.25rem;
  }
  .sl-logo-brand { display: flex; align-items: center; gap: 0.7rem; min-width: 0; }
  .sl-logo-icon {
    width: 38px; height: 38px; border-radius: 11px;
    background: linear-gradient(135deg, #0ea5e9, #6366f1);
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 4px 16px rgba(14,165,233,0.4); flex-shrink: 0;
  }
  .sl-logo-text { color: #ffffff; font-size: 1.05rem; font-weight: 700; letter-spacing: -0.01em; line-height: 1.15; }
  .sl-logo-sub { color: rgba(148,163,184,0.75); font-size: 0.65rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; }

  .sl-close-btn {
    display: none;
    width: 34px; height: 34px; border-radius: 10px;
    background: rgba(255,255,255,0.08);
    border: 1px solid rgba(255,255,255,0.14);
    color: rgba(226,232,240,0.92);
    cursor: pointer; flex-shrink: 0;
    align-items: center; justify-content: center;
    transition: all 0.2s;
  }
  .sl-close-btn:hover { background: rgba(255,255,255,0.16); color: #ffffff; }
  .sl-close-btn:active { transform: scale(0.94); }

  .sl-nav {
    display: flex; flex-direction: column; gap: 0.35rem;
    flex: 1; overflow-x: hidden; overflow-y: auto;
    scrollbar-width: none; -ms-overflow-style: none;
  }
  .sl-nav::-webkit-scrollbar { display: none; }

  .sl-nav-link {
    display: flex; align-items: center; gap: 0.75rem;
    padding: 0.72rem 0.9rem; border-radius: 12px;
    color: rgba(148,163,184,0.85);
    font-size: 0.875rem; font-weight: 500;
    text-decoration: none;
    transition: all 0.2s; position: relative; overflow: hidden;
  }
  .sl-nav-link::before {
    content: ''; position: absolute; inset: 0;
    background: linear-gradient(135deg, rgba(99,102,241,0.15), rgba(14,165,233,0.1));
    opacity: 0; transition: opacity 0.2s; border-radius: 12px;
  }
  .sl-nav-link:hover { color: #ffffff; transform: translateX(3px); }
  .sl-nav-link:hover::before { opacity: 1; }
  .sl-nav-link.active {
    color: #ffffff;
    background: linear-gradient(135deg, rgba(99,102,241,0.32), rgba(14,165,233,0.22));
    box-shadow: 0 2px 12px rgba(99,102,241,0.22);
  }
  .sl-nav-link.active::after {
    content: ''; position: absolute; right: 0; top: 50%;
    transform: translateY(-50%);
    width: 3px; height: 60%;
    background: linear-gradient(180deg, #0ea5e9, #6366f1);
    border-radius: 99px 0 0 99px;
  }
  .sl-nav-link svg { flex-shrink: 0; }
  .sl-nav-label { flex: 1; }
  .sl-badge {
    background: #ef4444; color: #fff;
    font-size: 0.65rem; font-weight: 700;
    min-width: 18px; height: 18px; border-radius: 50px;
    display: flex; align-items: center; justify-content: center;
    padding: 0 5px; line-height: 1;
  }

  .sl-sidebar-footer {
    border-top: 1px solid rgba(255,255,255,0.08);
    padding-top: 1rem; padding-bottom: 0.5rem;
    color: rgba(148,163,184,0.55);
    font-size: 0.65rem; font-weight: 500;
    letter-spacing: 0.06em; text-transform: uppercase; text-align: center;
    flex-shrink: 0; overflow: hidden;
  }

  /* ── main content ── */
  .sl-main {
    margin-left: 244px; min-height: 100dvh;
    background: #f5f6fa;
    background-image:
      radial-gradient(ellipse at 10% 0%, rgba(99,102,241,0.05) 0%, transparent 50%),
      radial-gradient(ellipse at 90% 100%, rgba(14,165,233,0.04) 0%, transparent 50%);
    transition: margin-left 0.3s cubic-bezier(0.4,0,0.2,1);
  }
  .sl-main-inner { padding: 2rem; }

  /* ── fixed mobile header bar ── */
  .sl-mobile-header {
    display: none;
    position: fixed; top: 0; left: 0; right: 0; height: 60px; z-index: 80;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border-bottom: 1px solid #e2e8f0;
    box-shadow: 0 1px 10px rgba(15, 23, 42, 0.05);
    padding: 0 0.9rem;
    align-items: center; gap: 0.75rem;
  }
  .sl-menu-btn {
    width: 38px; height: 38px; border-radius: 10px;
    background: #eef2ff; border: 1px solid #e0e7ff;
    color: #3730a3; cursor: pointer; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.2s;
  }
  .sl-menu-btn:hover { background: #e0e7ff; }
  .sl-menu-btn:active { transform: scale(0.95); }

  .sl-header-brand { display: flex; align-items: center; gap: 0.55rem; flex-shrink: 0; }
  .sl-header-logo {
    width: 30px; height: 30px; border-radius: 8px;
    background: linear-gradient(135deg, #0f172a, #4338ca);
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .sl-header-title { font-weight: 700; font-size: 0.92rem; color: #0f172a; line-height: 1.1; white-space: nowrap; }
  .sl-header-sub { font-size: 0.65rem; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
  .sl-header-pill {
    margin-left: auto;
    font-size: 0.72rem; font-weight: 600; color: #4338ca;
    background: #eef2ff; border: 1px solid #e0e7ff;
    padding: 0.28rem 0.75rem; border-radius: 99px;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 38vw;
  }

  .sl-overlay {
    display: none; position: fixed; inset: 0; z-index: 105;
    background: rgba(15, 23, 42, 0.55); backdrop-filter: blur(3px);
  }
  .sl-overlay.visible { display: block; }

  /* ── responsive ── */
  @media (max-width: 1024px) {
    .sl-sidebar { width: 224px; }
    .sl-main { margin-left: 224px; }
    .sl-main-inner { padding: 1.5rem; }
  }
  @media (max-width: 768px) {
    .sl-sidebar { transform: translateX(-100%); width: 260px; }
    .sl-sidebar.open { transform: translateX(0); }
    .sl-close-btn { display: flex; }
    .sl-mobile-header { display: flex; }
    .sl-main { margin-left: 0; width: 100%; max-width: 100vw; overflow-x: hidden; }
    .sl-main-inner { padding: 1rem 1rem 2rem; padding-top: calc(60px + 1.1rem); overflow-x: hidden; }
  }
  @media (max-width: 480px) {
    .sl-main-inner { padding: 0.85rem 0.85rem 2rem; padding-top: calc(60px + 1rem); }
  }
`;

const navItems = [
  { to: "/student",               label: "Profile",       icon: LayoutDashboard, end: true  },
  { to: "/student/attendance",    label: "Attendance",    icon: CalendarCheck,   end: false },
  { to: "/student/syllabus",      label: "Syllabus",      icon: BookOpen,        end: false },
  { to: "/student/notifications", label: "Notifications", icon: Bell,            end: false },
  { to: "/student/gallery",       label: "Gallery",       icon: Image,           end: false },
  { to: "/student/assignments",   label: "Assignments",   icon: ClipboardList,   end: false },
  { to: "/student/fees",          label: "Fees",          icon: CreditCard,      end: false },
];

const StudentLayout = () => {
  const navigate  = useNavigate();
  const location  = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unread, setUnread]           = useState(0);
  const lastUnreadFetchRef            = useRef(0);

  useEffect(() => {
    const token = sessionStorage.getItem('authToken');
    const role  = sessionStorage.getItem('userRole');
    if (!token || role !== 'student') {
      sessionStorage.removeItem('authToken');
      sessionStorage.removeItem('userRole');
      navigate('/');
    }
  }, [navigate]);

  useEffect(() => {
    let active = true;
    const loadUnread = async (force = false) => {
      try {
        if (!force && Date.now() - lastUnreadFetchRef.current < 15000) return;
        const token = sessionStorage.getItem('authToken');
        if (!token) return;
        lastUnreadFetchRef.current = Date.now();
        const res = await axios.get('https://cms-backend-wl7u.onrender.com/api/notifications/unread-count', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (active && res.data.success) setUnread(res.data.count);
      } catch (err) {
        if (err.response?.status === 401) {
          sessionStorage.removeItem('authToken');
          sessionStorage.removeItem('userRole');
          navigate('/');
        }
      }
    };

    loadUnread(location.pathname === '/student/notifications');
    const iv = setInterval(() => loadUnread(true), 30000);
    return () => {
      active = false;
      clearInterval(iv);
    };
  }, [location.pathname, navigate]);

  useEffect(() => {
    const handlePopState = () => setSidebarOpen(false);
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [sidebarOpen]);

  const currentPageLabel = navItems.find(item =>
    item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
  )?.label || 'Student';

  return (
    <>
      <style>{styles}</style>
      <div className="sl-root" style={{ display: 'flex', minHeight: '100dvh' }}>

        {/* Fixed Mobile Header Bar */}
        <header className="sl-mobile-header">
          <button
            type="button"
            className="sl-menu-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>
          <div className="sl-header-brand">
            <div className="sl-header-logo">
              <GraduationCap size={16} color="#fff" />
            </div>
            <div>
              <div className="sl-header-title">Campus Flow</div>
              <div className="sl-header-sub">Student Panel</div>
            </div>
          </div>
          <span className="sl-header-pill">{currentPageLabel}</span>
        </header>

        {/* Overlay */}
        <div className={`sl-overlay ${sidebarOpen ? 'visible' : ''}`} onClick={() => setSidebarOpen(false)} />

        {/* Sidebar */}
        <aside className={`sl-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sl-sidebar-inner">
            {/* Logo + Internal Close Button */}
            <div className="sl-logo">
              <div className="sl-logo-brand">
                <div className="sl-logo-icon">
                  <GraduationCap size={20} color="#fff" />
                </div>
                <div>
                  <div className="sl-logo-text">Student</div>
                  <div className="sl-logo-sub">Panel</div>
                </div>
              </div>
              <button
                type="button"
                className="sl-close-btn"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
              >
                <X size={18} />
              </button>
            </div>

            {/* Nav */}
            <nav className="sl-nav">
              {navItems.map((item) => {
                const NavIcon = item.icon;
                return (
                  <NavLink
                    key={item.to} to={item.to} end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) => `sl-nav-link${isActive ? ' active' : ''}`}
                  >
                    <NavIcon size={18} />
                    <span className="sl-nav-label">{item.label}</span>
                    {item.label === 'Notifications' && unread > 0 && (
                      <span className="sl-badge">{unread > 9 ? '9+' : unread}</span>
                    )}
                  </NavLink>
                );
              })}
            </nav>

            {/* Footer */}
            <div className="sl-sidebar-footer">College Management System</div>
          </div>
        </aside>

        {/* Main */}
        <main className="sl-main" style={{ flex: 1 }}>
          <div className="sl-main-inner">
            <Outlet />
          </div>
        </main>
      </div>
    </>
  );
};

export default StudentLayout;
