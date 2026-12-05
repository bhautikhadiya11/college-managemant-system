// src/student/StudentHome.jsx
import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  CreditCard, BookOpen, ClipboardList, ArrowUpRight,
  KeyRound, LogOut
} from 'lucide-react';
import PageLoader from '../../components/PageLoader';

/* ─── Styles — mirrors ProfessorHome cleanly ───────────────────────────── */
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=DM+Serif+Display:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap');

  .sh-root * { box-sizing: border-box; }
  .sh-root { font-family: 'Outfit', sans-serif; color: #0f172a; }

  .sh-center { display:flex; align-items:center; justify-content:center; min-height:60vh; flex-direction:column; gap:1rem; }

  /* ── hero ── */
  .sh-hero {
    position:relative; overflow:hidden; border-radius:24px; margin-bottom:1.75rem;
    background:linear-gradient(135deg, #0f172a 0%, #1e1b4b 45%, #1e3a5f 100%);
    box-shadow:0 8px 40px rgba(15,23,42,0.2); padding:2.25rem 2.5rem 2rem;
  }
  .sh-hero::before {
    content:''; position:absolute; inset:0;
    background:url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.025'%3E%3Ccircle cx='40' cy='40' r='20'/%3E%3Ccircle cx='0' cy='0' r='20'/%3E%3Ccircle cx='80' cy='80' r='20'/%3E%3C/g%3E%3C/svg%3E");
    pointer-events:none;
  }
  .sh-hero::after {
    content:''; position:absolute; width:320px; height:320px; border-radius:50%;
    background:radial-gradient(circle, rgba(99,102,241,0.18) 0%, transparent 70%);
    top:-100px; right:-80px; pointer-events:none;
  }
  .sh-hero-inner { position:relative; z-index:1; }
  .sh-hero-top { display:flex; align-items:flex-start; justify-content:space-between; flex-wrap:wrap; gap:1.5rem; margin-bottom:1.75rem; }

  .sh-avatar-row { display:flex; align-items:center; gap:1.25rem; min-width:0; }
  .sh-avatar {
    width:72px; height:72px; border-radius:20px;
    background:linear-gradient(135deg, #6366f1, #0ea5e9);
    display:flex; align-items:center; justify-content:center;
    font-family:'DM Serif Display',serif; font-size:2rem; color:#fff; flex-shrink:0;
    box-shadow:0 6px 24px rgba(99,102,241,0.4); overflow:hidden;
  }
  .sh-avatar img { width:100%; height:100%; object-fit:cover; }
  .sh-hero-identity { min-width:0; }
  .sh-hero-name { font-family:'DM Serif Display',serif; font-size:1.85rem; color:#fff; letter-spacing:-0.02em; line-height:1.1; margin-bottom:0.3rem; word-break:break-word; }
  .sh-hero-email { color:rgba(148,163,184,0.9); font-size:0.85rem; margin-bottom:0.6rem; word-break:break-all; }
  .sh-status-pill {
    display:inline-flex; align-items:center; gap:0.35rem;
    font-size:0.72rem; font-weight:600; padding:0.22rem 0.72rem; border-radius:50px;
  }
  .sh-status-pill.active {
    background:rgba(34,197,94,0.15); border:1px solid rgba(34,197,94,0.3); color:#4ade80;
  }
  .sh-status-pill.inactive {
    background:rgba(148,163,184,0.16); border:1px solid rgba(148,163,184,0.32); color:#cbd5e1;
  }
  .sh-status-dot { width:6px; height:6px; border-radius:50%; }
  .sh-status-dot.active { background:#4ade80; }
  .sh-status-dot.inactive { background:#94a3b8; }

  .sh-hero-actions { display:flex; gap:0.65rem; align-items:center; flex-wrap:wrap; }
  .sh-btn-outline {
    display:flex; align-items:center; gap:0.4rem; padding:0.55rem 1.05rem; border-radius:10px;
    border:1.5px solid rgba(255,255,255,0.2); background:rgba(255,255,255,0.06);
    color:rgba(255,255,255,0.9); font-size:0.82rem; font-weight:600;
    cursor:pointer; transition:all 0.2s; font-family:'Outfit',sans-serif; white-space:nowrap;
  }
  .sh-btn-outline:hover { background:rgba(255,255,255,0.13); border-color:rgba(255,255,255,0.35); }
  .sh-btn-danger {
    display:flex; align-items:center; gap:0.4rem; padding:0.55rem 1.05rem; border-radius:10px;
    border:1.5px solid rgba(239,68,68,0.4); background:rgba(239,68,68,0.12);
    color:#fca5a5; font-size:0.82rem; font-weight:600;
    cursor:pointer; transition:all 0.2s; font-family:'Outfit',sans-serif; white-space:nowrap;
  }
  .sh-btn-danger:hover { background:rgba(239,68,68,0.22); }

  /* ── hero stats (uniform padding & crisp alignment) ── */
  .sh-hero-stats {
    display:grid; grid-template-columns:repeat(4,1fr);
    gap:0.75rem; padding-top:1.25rem; border-top:1px solid rgba(255,255,255,0.1);
  }
  .sh-hero-stat {
    display:flex; flex-direction:column; justify-content:center;
    padding:0.75rem 1rem; border-radius:12px;
    background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.08);
    min-width:0;
  }
  .sh-stat-label {
    font-size:0.68rem; color:rgba(148,163,184,0.8); font-weight:600;
    margin-bottom:0.3rem; text-transform:uppercase; letter-spacing:0.06em;
    line-height:1.2;
  }
  .sh-stat-value {
    font-size:0.95rem; font-weight:700; color:#fff;
    line-height:1.3; word-break:break-word;
  }

  /* ── tabs ── */
  .sh-tabs {
    display:flex; gap:0.25rem; margin-bottom:1.5rem; border-bottom:1.5px solid #e2e8f0;
    scrollbar-width:none; -ms-overflow-style:none;
  }
  .sh-tabs::-webkit-scrollbar { display:none; }
  .sh-tab {
    padding:0.65rem 1.25rem; border:none; background:transparent; cursor:pointer;
    font-size:0.875rem; font-weight:500; color:#64748b;
    font-family:'Outfit',sans-serif; border-bottom:2.5px solid transparent;
    margin-bottom:-1.5px; transition:all 0.2s;
  }
  .sh-tab:hover { color:#4338ca; }
  .sh-tab.active { color:#4338ca; border-bottom-color:#6366f1; font-weight:600; }

  /* ── card ── */
  .sh-card { background:#fff; border:1.5px solid #e2e8f0; border-radius:18px; padding:1.4rem 1.6rem; box-shadow:0 2px 12px rgba(15,23,42,0.04); }
  .sh-card-title {
    font-size:0.8rem; font-weight:700; color:#4338ca;
    letter-spacing:0.07em; text-transform:uppercase;
    margin-bottom:1rem; display:flex; align-items:center; gap:0.5rem;
  }
  .sh-card-title::before {
    content:''; width:3px; height:16px; border-radius:99px;
    background:linear-gradient(180deg, #6366f1, #0ea5e9); flex-shrink:0;
  }
  .sh-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:1.25rem; }

  .sh-info-row {
    display:flex; justify-content:space-between; align-items:baseline;
    gap:1rem; padding:0.75rem 0; border-bottom:1px solid #f1f5f9;
  }
  .sh-info-row:last-child { border-bottom:none; padding-bottom:0.15rem; }
  .sh-info-label { font-size:0.82rem; color:#64748b; font-weight:500; flex-shrink:0; }
  .sh-info-value {
    font-size:0.875rem; font-weight:600; color:#0f172a;
    text-align:right; flex:1; min-width:0; word-break:break-word; overflow-wrap:break-word; line-height:1.4;
  }

  /* ── quick actions (Theme-aligned Premium Navy / Indigo / Slate UI) ── */
  .sh-actions-section { margin-top:1.75rem; }
  .sh-actions-heading {
    font-size:0.75rem; font-weight:700; color:#64748b;
    letter-spacing:0.08em; text-transform:uppercase; margin-bottom:0.85rem;
  }
  .sh-actions-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:1rem; }
  .sh-action-card {
    background:#ffffff;
    border:1.5px solid #e2e8f0;
    border-radius:18px;
    padding:1.35rem 1.4rem;
    cursor:pointer;
    transition:all 0.22s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow:0 2px 10px rgba(15, 23, 42, 0.04);
    position:relative; overflow:hidden;
    display:flex; flex-direction:column; justify-content:space-between;
  }
  .sh-action-card::before {
    content:''; position:absolute; top:0; left:0; right:0; height:3px;
    background:linear-gradient(90deg, #1e1b4b, #4338ca, #0ea5e9);
    opacity:0.85; transition:opacity 0.2s;
  }
  .sh-action-card:hover {
    transform:translateY(-3px);
    border-color:#c7d2fe;
    box-shadow:0 12px 28px rgba(30, 27, 75, 0.1);
  }
  .sh-action-card:focus-visible { outline:2px solid #4338ca; outline-offset:2px; }
  .sh-action-card:active { transform:scale(0.98); }

  .sh-action-top {
    display:flex; align-items:center; justify-content:space-between;
    margin-bottom:1rem;
  }
  .sh-action-icon-wrap {
    width:44px; height:44px; border-radius:12px;
    background:#eef2ff; border:1px solid #e0e7ff;
    color:#3730a3;
    display:flex; align-items:center; justify-content:center;
    flex-shrink:0; transition:all 0.22s ease;
  }
  .sh-action-card:hover .sh-action-icon-wrap {
    background:linear-gradient(135deg, #1e1b4b, #312e81);
    border-color:transparent;
    color:#ffffff;
    box-shadow:0 4px 14px rgba(49, 46, 129, 0.28);
  }
  .sh-action-arrow {
    color:#94a3b8; transition:all 0.22s ease; flex-shrink:0;
  }
  .sh-action-card:hover .sh-action-arrow {
    color:#4338ca; transform:translate(2px, -2px);
  }
  .sh-action-title { font-size:1.05rem; font-weight:700; color:#0f172a; margin-bottom:0.25rem; }
  .sh-action-desc { font-size:0.8rem; color:#64748b; line-height:1.45; }

  /* ── animations ── */
  @keyframes sh-fadeup { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:none} }
  .sh-hero { animation:sh-fadeup 0.35s ease both; }
  .sh-tabs { animation:sh-fadeup 0.4s 0.05s ease both; }
  .sh-content { animation:sh-fadeup 0.4s 0.1s ease both; }
  .sh-actions-section { animation:sh-fadeup 0.4s 0.15s ease both; }

  /* ── responsive ── */
  @media (max-width:1024px) {
    .sh-hero-stats { grid-template-columns:repeat(2,1fr); gap:0.75rem; }
  }
  @media (max-width:768px) {
    .sh-hero { padding:1.5rem 1.25rem; border-radius:18px; }
    .sh-hero-top { flex-direction:column; gap:1rem; margin-bottom:1.35rem; }
    .sh-hero-name { font-size:1.5rem; }
    .sh-grid-2 { grid-template-columns:1fr; gap:1rem; }
    .sh-actions-grid { grid-template-columns:1fr; gap:0.75rem; }
    .sh-action-card {
      flex-direction:row; align-items:center; gap:0.9rem;
      padding:1rem 1.1rem;
    }
    .sh-action-card::before {
      width:3px; height:auto; bottom:0; right:auto;
      background:linear-gradient(180deg, #1e1b4b, #4338ca, #0ea5e9);
    }
    .sh-action-top { margin-bottom:0; }
    .sh-action-arrow-desktop { display:none; }
    .sh-action-body { flex:1; min-width:0; }
    .sh-tabs { overflow-x:auto; gap:0; }
    .sh-tab { white-space:nowrap; flex-shrink:0; padding:0.6rem 1rem; font-size:0.84rem; }
    .sh-card { padding:1.2rem; }
  }
  @media (min-width:769px) {
    .sh-action-arrow-mobile { display:none; }
  }
  @media (max-width:480px) {
    .sh-hero { padding:1.25rem 1rem; border-radius:16px; }
    .sh-avatar { width:56px; height:56px; border-radius:14px; font-size:1.5rem; }
    .sh-hero-name { font-size:1.35rem; }
    .sh-hero-stats { grid-template-columns:1fr 1fr; gap:0.55rem; padding-top:1rem; }
    .sh-hero-stat { padding:0.65rem 0.75rem; border-radius:10px; }
    .sh-stat-label { font-size:0.64rem; }
    .sh-stat-value { font-size:0.85rem; }
    .sh-hero-actions { width:100%; }
    .sh-btn-outline, .sh-btn-danger { flex:1; justify-content:center; font-size:0.78rem; padding:0.5rem 0.75rem; }
    .sh-card { padding:1.05rem 1.1rem; border-radius:16px; }
    .sh-info-row { gap:0.75rem; padding:0.65rem 0; }
    .sh-info-label { font-size:0.78rem; }
    .sh-info-value { font-size:0.82rem; }
  }
`;

/* ─── Helpers ───────────────────────────────────────────────────────────── */
const fmtDate     = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' }) : 'N/A';
const fmtDateTime = (d) => d ? new Date(d).toLocaleString('en-IN', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' }) : 'N/A';

const formatStudentData = (data) => {
  const semesterDisplay = data.semesterID?.semesterName || data.currentSemester || data.semester || 'Not Assigned';
  const departmentName  = data.department?.name || 'Not assigned';
  return {
    _id: data._id, name: data.name || 'Student',
    email: data.email || '', enrollmentNum: data.enrollmentNum || '',
    department: departmentName, departmentCode: data.department?.code || '',
    category: data.category || 'N/A', gender: data.gender || 'N/A',
    address: data.address || '', city: data.city || '', state: data.state || '',
    semester: semesterDisplay, batch: data.batch || 'N/A',
    contactNumber: data.contactNumber || 'N/A',
    dob: fmtDate(data.dob), lastLogin: fmtDateTime(data.lastLogin),
    isActive: data.isActive !== undefined ? data.isActive : true,
    profilePicture: data.profilePicture || null,
  };
};

const SHInfoRow = ({ label, value, mono }) => (
  <div className="sh-info-row">
    <span className="sh-info-label">{label}</span>
    <span className="sh-info-value" style={mono ? { fontFamily:"'JetBrains Mono',monospace", fontSize:'0.8rem' } : {}}>{value || 'N/A'}</span>
  </div>
);

const getCachedStudentProfile = () => {
  try {
    const raw = sessionStorage.getItem('userData') || localStorage.getItem('userData') || localStorage.getItem('user');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.departmentCode !== undefined || typeof parsed?.department === 'string'
      ? parsed
      : formatStudentData(parsed);
  } catch {
    return null;
  }
};

/* ─── Component ─────────────────────────────────────────────────────────── */
const StudentHome = () => {
  const [studentData, setStudentData] = useState(getCachedStudentProfile);
  const [loading, setLoading]         = useState(() => !getCachedStudentProfile());
  const [activeTab, setActiveTab]     = useState('overview');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => { loadStudentData(); }, []);

  const loadStudentData = async () => {
    try {
      let enrollmentNum = null;
      if (location.state?.user) {
        const ud = location.state.user;
        localStorage.setItem('userData', JSON.stringify(ud));
        enrollmentNum = ud.enrollmentNum;
      } else {
        const stored = sessionStorage.getItem('userData') || localStorage.getItem('userData') || localStorage.getItem('user');
        if (stored) enrollmentNum = JSON.parse(stored).enrollmentNum;
      }
      if (!enrollmentNum) { setLoading(false); navigate('/signin'); return; }
      await fetchProfile(enrollmentNum);
    } catch { setLoading(false); }
  };

  const fetchProfile = async (enrollmentNum) => {
    try {
      const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
      const res   = await axios.get(`https://cms-backend-wl7u.onrender.com/api/student/profile/${enrollmentNum}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        const fd = formatStudentData(res.data.data);
        setStudentData(fd);
        localStorage.setItem('userData', JSON.stringify(fd));
      } else {
        const stored = localStorage.getItem('userData');
        if (stored) setStudentData(JSON.parse(stored));
      }
    } catch {
      const stored = localStorage.getItem('userData');
      if (stored) setStudentData(JSON.parse(stored));
    } finally { setLoading(false); }
  };

  const handleLogout           = () => { sessionStorage.clear(); localStorage.clear(); navigate('/signin'); };
  const navigateToFees         = () => navigate('/student/fees');
  const navigateToSyllabus     = () => navigate('/student/syllabus');
  const navigateToAssignments  = () => navigate('/student/assignments');
  const navigateToChangePass   = () => navigate('/student/change-password');

  if (loading) return <PageLoader text="Loading dashboard..." />;

  if (!studentData) return (
    <>
      <style>{styles}</style>
      <div className="sh-root sh-center">
        <p style={{ color:'#dc2626', marginBottom:'1rem' }}>Session expired. Please login again.</p>
        <button onClick={() => navigate('/signin')} style={{ background:'linear-gradient(135deg,#6366f1,#0ea5e9)', color:'#fff', padding:'0.6rem 1.5rem', border:'none', borderRadius:'10px', cursor:'pointer', fontFamily:'Outfit,sans-serif', fontWeight:600 }}>
          Go to Login
        </button>
      </div>
    </>
  );

  const initials = studentData.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  const quickActions = [
    {
      title: 'Fees',
      desc: 'View and pay your semester fees',
      icon: CreditCard,
      onClick: navigateToFees,
    },
    {
      title: 'Syllabus',
      desc: 'View your course syllabus',
      icon: BookOpen,
      onClick: navigateToSyllabus,
    },
    {
      title: 'Assignments',
      desc: 'View and download assignments',
      icon: ClipboardList,
      onClick: navigateToAssignments,
    },
  ];

  return (
    <>
      <style>{styles}</style>
      <div className="sh-root">

        {/* ── Hero Banner ── */}
        <div className="sh-hero">
          <div className="sh-hero-inner">
            <div className="sh-hero-top">
              <div className="sh-avatar-row">
                <div className="sh-avatar">
                  {studentData.profilePicture
                    ? <img src={studentData.profilePicture} alt={studentData.name} />
                    : initials
                  }
                </div>
                <div className="sh-hero-identity">
                  <div className="sh-hero-name">{studentData.name}</div>
                  <div className="sh-hero-email">{studentData.email}</div>
                  <span className={`sh-status-pill ${studentData.isActive ? 'active' : 'inactive'}`}>
                    <span className={`sh-status-dot ${studentData.isActive ? 'active' : 'inactive'}`} />
                    {studentData.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
              <div className="sh-hero-actions">
                <button className="sh-btn-outline" onClick={navigateToChangePass}>
                  <KeyRound size={14} /> Change Password
                </button>
                <button className="sh-btn-danger" onClick={handleLogout}>
                  <LogOut size={14} /> Logout
                </button>
              </div>
            </div>

            <div className="sh-hero-stats">
              <div className="sh-hero-stat">
                <div className="sh-stat-label">Enrollment No.</div>
                <div className="sh-stat-value" style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.82rem' }}>{studentData.enrollmentNum}</div>
              </div>
              <div className="sh-hero-stat">
                <div className="sh-stat-label">Department</div>
                <div className="sh-stat-value">{studentData.department}</div>
              </div>
              <div className="sh-hero-stat">
                <div className="sh-stat-label">Semester</div>
                <div className="sh-stat-value">{studentData.semester}</div>
              </div>
              <div className="sh-hero-stat">
                <div className="sh-stat-label">Batch</div>
                <div className="sh-stat-value">{studentData.batch}</div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div className="sh-tabs">
          {[['overview','Overview'], ['academic','Academic'], ['personal','Personal']].map(([key, label]) => (
            <button key={key} onClick={() => setActiveTab(key)} className={`sh-tab${activeTab === key ? ' active' : ''}`}>
              {label}
            </button>
          ))}
        </div>

        {/* ── Tab Content ── */}
        <div className="sh-content">
          {activeTab === 'overview' && (
            <div className="sh-grid-2">
              <div className="sh-card">
                <div className="sh-card-title">Academic Information</div>
                <SHInfoRow label="Department"       value={studentData.department} />
                <SHInfoRow label="Current Semester" value={studentData.semester} />
                <SHInfoRow label="Batch"            value={studentData.batch} />
                <SHInfoRow label="Enrollment No."   value={studentData.enrollmentNum} mono />
              </div>
              <div className="sh-card">
                <div className="sh-card-title">Personal Information</div>
                <SHInfoRow label="Full Name"  value={studentData.name} />
                <SHInfoRow label="Email"      value={studentData.email} />
                <SHInfoRow label="Contact"    value={studentData.contactNumber} />
                <SHInfoRow label="Gender"     value={studentData.gender} />
                <SHInfoRow label="Last Login" value={studentData.lastLogin} />
              </div>
            </div>
          )}

          {activeTab === 'academic' && (
            <div className="sh-card">
              <div className="sh-card-title">Academic Details</div>
              <SHInfoRow label="Department"       value={studentData.department} />
              <SHInfoRow label="Department Code"  value={studentData.departmentCode} mono />
              <SHInfoRow label="Current Semester" value={studentData.semester} />
              <SHInfoRow label="Batch"            value={studentData.batch} />
              <SHInfoRow label="Enrollment No."   value={studentData.enrollmentNum} mono />
              <SHInfoRow label="Status"           value={studentData.isActive ? 'Active' : 'Inactive'} />
            </div>
          )}

          {activeTab === 'personal' && (
            <div className="sh-grid-2">
              <div className="sh-card">
                <div className="sh-card-title">Personal Details</div>
                <SHInfoRow label="Full Name"    value={studentData.name} />
                <SHInfoRow label="Email"        value={studentData.email} />
                <SHInfoRow label="Contact"      value={studentData.contactNumber} />
                <SHInfoRow label="Date of Birth" value={studentData.dob} />
                <SHInfoRow label="Gender"       value={studentData.gender} />
                <SHInfoRow label="Category"     value={studentData.category} />
              </div>
              <div className="sh-card">
                <div className="sh-card-title">Address & Login</div>
                {(studentData.city || studentData.state) && (
                  <SHInfoRow label="Location" value={[studentData.city, studentData.state].filter(Boolean).join(', ')} />
                )}
                <SHInfoRow label="Last Login"  value={studentData.lastLogin} />
                <SHInfoRow label="Account"     value={studentData.isActive ? 'Active' : 'Inactive'} />
              </div>
            </div>
          )}
        </div>

        {/* ── Quick Actions ── */}
        <div className="sh-actions-section">
          <div className="sh-actions-heading">Quick Actions</div>
          <div className="sh-actions-grid">
            {quickActions.map((action) => {
              const ActionIcon = action.icon;
              return (
                <div
                  key={action.title}
                  className="sh-action-card"
                  role="button"
                  tabIndex={0}
                  onClick={action.onClick}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      action.onClick();
                    }
                  }}
                >
                  <div className="sh-action-top">
                    <div className="sh-action-icon-wrap">
                      <ActionIcon size={21} strokeWidth={2} />
                    </div>
                    <ArrowUpRight size={18} className="sh-action-arrow sh-action-arrow-desktop" />
                  </div>
                  <div className="sh-action-body">
                    <div className="sh-action-title">{action.title}</div>
                    <div className="sh-action-desc">{action.desc}</div>
                  </div>
                  <ArrowUpRight size={18} className="sh-action-arrow sh-action-arrow-mobile" />
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </>
  );
};

export default StudentHome;
