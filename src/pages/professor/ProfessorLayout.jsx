import { useState, useEffect } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { LayoutDashboard, ClipboardList, BookOpen, FileText, Menu, X, GraduationCap } from "lucide-react";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');

  .pl-root { font-family: 'Outfit', sans-serif; }

  /* ── sidebar ── */
  .pl-sidebar {
    width: 244px;
    background: linear-gradient(170deg, #0f172a 0%, #1e1b4b 50%, #1e3a5f 100%);
    height: 100dvh;
    position: fixed;
    left: 0; top: 0;
    display: flex; flex-direction: column;
    z-index: 120;
    transition: transform 0.3s cubic-bezier(0.4,0,0.2,1);
    box-shadow: 4px 0 30px rgba(0,0,0,0.25);
    overflow: hidden;
    overscroll-behavior: contain;
  }
  .pl-sidebar::before {
    content: '';
    position: absolute; inset: 0;
    background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none'%3E%3Cg fill='%23ffffff' fill-opacity='0.02'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
    pointer-events: none;
  }

  .pl-sidebar-inner {
    position: relative; z-index: 1;
    display: flex; flex-direction: column; height: 100%;
    padding: 1.35rem 1.05rem; overflow: hidden;
  }

  .pl-logo {
    display: flex; align-items: center; justify-content: space-between;
    gap: 0.75rem; margin-bottom: 2rem; padding: 0 0.25rem;
  }
  .pl-logo-brand { display: flex; align-items: center; gap: 0.7rem; min-width: 0; }
  .pl-logo-icon {
    width: 38px; height: 38px; border-radius: 11px;
    background: linear-gradient(135deg, #0ea5e9, #6366f1);
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 4px 16px rgba(14,165,233,0.4);
    flex-shrink: 0;
  }
  .pl-logo-text { color: #ffffff; font-size: 1.05rem; font-weight: 700; letter-spacing: -0.01em; line-height: 1.15; }
  .pl-logo-sub { color: rgba(148,163,184,0.75); font-size: 0.65rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; }

  .pl-close-btn {
    display: none;
    width: 34px; height: 34px; border-radius: 10px;
    background: rgba(255,255,255,0.08);
    border: 1px solid rgba(255,255,255,0.14);
    color: rgba(226,232,240,0.92);
    cursor: pointer; flex-shrink: 0;
    align-items: center; justify-content: center;
    transition: all 0.2s;
  }
  .pl-close-btn:hover { background: rgba(255,255,255,0.16); color: #ffffff; }
  .pl-close-btn:active { transform: scale(0.94); }

  .pl-nav {
    display: flex; flex-direction: column; gap: 0.35rem;
    flex: 1; overflow-x: hidden; overflow-y: auto;
    scrollbar-width: none; -ms-overflow-style: none;
  }
  .pl-nav::-webkit-scrollbar { display: none; }

  .pl-nav-link {
    display: flex; align-items: center; gap: 0.75rem;
    padding: 0.72rem 0.9rem;
    border-radius: 12px;
    color: rgba(148,163,184,0.85);
    font-size: 0.875rem; font-weight: 500;
    text-decoration: none;
    transition: all 0.2s;
    position: relative;
    overflow: hidden;
  }
  .pl-nav-link::before {
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(135deg, rgba(99,102,241,0.15), rgba(14,165,233,0.1));
    opacity: 0; transition: opacity 0.2s; border-radius: 12px;
  }
  .pl-nav-link:hover { color: #ffffff; transform: translateX(3px); }
  .pl-nav-link:hover::before { opacity: 1; }
  .pl-nav-link.active {
    color: #ffffff;
    background: linear-gradient(135deg, rgba(99,102,241,0.32), rgba(14,165,233,0.22));
    box-shadow: 0 2px 12px rgba(99,102,241,0.22);
  }
  .pl-nav-link.active::after {
    content: '';
    position: absolute; right: 0; top: 50%;
    transform: translateY(-50%);
    width: 3px; height: 60%;
    background: linear-gradient(180deg, #0ea5e9, #6366f1);
    border-radius: 99px 0 0 99px;
  }
  .pl-nav-link svg { flex-shrink: 0; }

  .pl-sidebar-footer {
    border-top: 1px solid rgba(255,255,255,0.08);
    padding-top: 1rem;
    padding-bottom: 0.5rem;
    color: rgba(148,163,184,0.55);
    font-size: 0.65rem; font-weight: 500;
    letter-spacing: 0.06em; text-transform: uppercase;
    text-align: center; flex-shrink: 0;
  }

  /* ── main content ── */
  .pl-main {
    margin-left: 244px;
    min-height: 100dvh;
    background: #f5f6fa;
    background-image:
      radial-gradient(ellipse at 10% 0%, rgba(99,102,241,0.05) 0%, transparent 50%),
      radial-gradient(ellipse at 90% 100%, rgba(14,165,233,0.04) 0%, transparent 50%);
    transition: margin-left 0.3s cubic-bezier(0.4,0,0.2,1);
  }
  .pl-main-inner { padding: 2rem; }

  /* ── fixed mobile header bar ── */
  .pl-mobile-header {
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
  .pl-menu-btn {
    width: 38px; height: 38px; border-radius: 10px;
    background: #eef2ff; border: 1px solid #e0e7ff;
    color: #3730a3; cursor: pointer; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.2s;
  }
  .pl-menu-btn:hover { background: #e0e7ff; }
  .pl-menu-btn:active { transform: scale(0.95); }

  .pl-header-brand { display: flex; align-items: center; gap: 0.55rem; flex-shrink: 0; }
  .pl-header-logo {
    width: 30px; height: 30px; border-radius: 8px;
    background: linear-gradient(135deg, #0f172a, #4338ca);
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .pl-header-title { font-weight: 700; font-size: 0.92rem; color: #0f172a; line-height: 1.1; white-space: nowrap; }
  .pl-header-sub { font-size: 0.65rem; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
  .pl-header-pill {
    margin-left: auto;
    font-size: 0.72rem; font-weight: 600; color: #4338ca;
    background: #eef2ff; border: 1px solid #e0e7ff;
    padding: 0.28rem 0.75rem; border-radius: 99px;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 38vw;
  }

  .pl-overlay {
    display: none;
    position: fixed; inset: 0; z-index: 105;
    background: rgba(15, 23, 42, 0.55);
    backdrop-filter: blur(3px);
  }
  .pl-overlay.visible { display: block; }

  /* ── responsive ── */
  @media (max-width: 1024px) {
    .pl-sidebar { width: 224px; }
    .pl-main { margin-left: 224px; }
    .pl-main-inner { padding: 1.5rem; }
  }

  @media (max-width: 768px) {
    .pl-sidebar { transform: translateX(-100%); width: 260px; }
    .pl-sidebar.open { transform: translateX(0); }
    .pl-close-btn { display: flex; }
    .pl-mobile-header { display: flex; }
    .pl-main { margin-left: 0; width: 100%; max-width: 100vw; overflow-x: hidden; }
    .pl-main-inner { padding: 1rem 1rem 2rem; padding-top: calc(60px + 1.1rem); overflow-x: hidden; }
  }

  @media (max-width: 480px) {
    .pl-main-inner { padding: 0.85rem 0.85rem 2rem; padding-top: calc(60px + 1rem); }
  }
`;

const navItems = [
  { to: "/professor", label: "Profile", icon: LayoutDashboard, end: true },
  { to: "/professor/attendance", label: "Attendance", icon: ClipboardList },
  { to: "/professor/syllabus", label: "Syllabus", icon: BookOpen },
  { to: "/professor/assignments", label: "Assignments", icon: FileText },
];

const ProfessorLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const closeSidebar = () => setSidebarOpen(false);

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
  )?.label || 'Professor';

  return (
    <>
      <style>{styles}</style>
      <div className="pl-root" style={{ display: 'flex', minHeight: '100dvh' }}>

        {/* Fixed Mobile Header Bar */}
        <header className="pl-mobile-header">
          <button
            type="button"
            className="pl-menu-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>
          <div className="pl-header-brand">
            <div className="pl-header-logo">
              <GraduationCap size={16} color="#fff" />
            </div>
            <div>
              <div className="pl-header-title">Campus Flow</div>
              <div className="pl-header-sub">Professor Panel</div>
            </div>
          </div>
          <span className="pl-header-pill">{currentPageLabel}</span>
        </header>

        {/* Overlay */}
        <div className={`pl-overlay ${sidebarOpen ? 'visible' : ''}`} onClick={closeSidebar} />

        {/* Sidebar */}
        <aside className={`pl-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="pl-sidebar-inner">
            {/* Logo + Internal Close Button */}
            <div className="pl-logo">
              <div className="pl-logo-brand">
                <div className="pl-logo-icon">
                  <GraduationCap size={20} color="#fff" />
                </div>
                <div>
                  <div className="pl-logo-text">Professor</div>
                  <div className="pl-logo-sub">Panel</div>
                </div>
              </div>
              <button
                type="button"
                className="pl-close-btn"
                onClick={closeSidebar}
                aria-label="Close sidebar"
              >
                <X size={18} />
              </button>
            </div>

            {/* Nav */}
            <nav className="pl-nav">
              {navItems.map((item) => {
                const NavIcon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={closeSidebar}
                    className={({ isActive }) => `pl-nav-link${isActive ? ' active' : ''}`}
                  >
                    <NavIcon size={18} />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>

            {/* Footer */}
            <div className="pl-sidebar-footer">College Management System</div>
          </div>
        </aside>

        {/* Main content */}
        <main className="pl-main" style={{ flex: 1 }}>
          <div className="pl-main-inner">
            <Outlet />
          </div>
        </main>

      </div>
    </>
  );
};

export default ProfessorLayout;
