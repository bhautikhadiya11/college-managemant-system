// src/student/StudentAssignment.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  Calendar, BookOpen, User, Download, Clock,
  AlertCircle, CheckCircle2, ClipboardList
} from 'lucide-react';
import PageLoader from '../../components/PageLoader';
import { formatDisplayDate, getLocalTodayString, toDateInputString } from '../../utils/dateUtils';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
  .sa-root * { box-sizing: border-box; }
  .sa-root { font-family: 'Outfit', sans-serif; color: #0f172a; }

  .sa-header { margin-bottom: 1.75rem; }
  .sa-title {
    font-size: 1.65rem; font-weight: 800; color: #0f172a;
    letter-spacing: -0.02em; display: flex; align-items: center; gap: 0.65rem;
  }
  .sa-title::before {
    content: ''; width: 4px; height: 26px; border-radius: 99px;
    background: linear-gradient(180deg, #1e1b4b, #4338ca, #0ea5e9); flex-shrink: 0;
  }
  .sa-subtitle { font-size: 0.85rem; color: #64748b; margin-top: 0.25rem; margin-left: 0.65rem; }

  .sa-list { display: flex; flex-direction: column; gap: 1rem; }

  .sa-item {
    background: #fff; border: 1.5px solid #e2e8f0; border-radius: 18px;
    overflow: hidden; transition: all 0.2s cubic-bezier(0.34,1.56,0.64,1);
    box-shadow: 0 2px 12px rgba(15,23,42,0.04);
  }
  .sa-item:hover { box-shadow: 0 8px 28px rgba(15,23,42,0.09); border-color: #c7d2fe; transform: translateY(-2px); }

  .sa-item-stripe {
    height: 3px;
    background: linear-gradient(90deg, #1e1b4b, #4338ca, #0ea5e9);
    opacity: 0.85;
  }

  .sa-item-body { padding: 1.25rem 1.5rem; }
  .sa-item-top {
    display: flex; justify-content: space-between; align-items: flex-start;
    gap: 0.85rem; margin-bottom: 0.75rem; flex-wrap: wrap;
  }
  .sa-item-title { font-size: 1.05rem; font-weight: 700; color: #0f172a; line-height: 1.3; }

  .sa-badge {
    display: inline-flex; align-items: center; gap: 0.35rem;
    padding: 0.25rem 0.75rem; border-radius: 50px;
    font-size: 0.72rem; font-weight: 700; white-space: nowrap; flex-shrink: 0;
  }
  .sa-badge-overdue { background: #fff1f2; color: #dc2626; border: 1px solid #fecdd3; }
  .sa-badge-urgent  { background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; }
  .sa-badge-soon    { background: #eef2ff; color: #4338ca; border: 1px solid #c7d2fe; }
  .sa-badge-ok      { background: #f8fafc; color: #475569; border: 1px solid #e2e8f0; }

  .sa-meta { display: flex; flex-wrap: wrap; gap: 0.65rem 1.25rem; margin-bottom: 0.9rem; }
  .sa-meta span {
    display: inline-flex; align-items: center; gap: 0.38rem;
    font-size: 0.78rem; color: #64748b; font-weight: 500;
  }
  .sa-meta-icon { color: #6366f1; flex-shrink: 0; }

  .sa-desc { font-size: 0.875rem; color: #475569; line-height: 1.65; white-space: pre-wrap; margin-bottom: 1rem; }

  .sa-attachments { border-top: 1px solid #f1f5f9; padding-top: 0.95rem; }
  .sa-att-label {
    font-size: 0.72rem; font-weight: 700; color: #4338ca;
    letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: 0.6rem;
    display: flex; align-items: center; gap: 0.4rem;
  }
  .sa-att-label::before {
    content: ''; width: 3px; height: 12px; border-radius: 99px;
    background: linear-gradient(180deg, #1e1b4b, #0ea5e9); flex-shrink: 0;
  }
  .sa-att-list { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .sa-att-pill {
    display: inline-flex; align-items: center; gap: 0.45rem;
    background: #eef2ff; border: 1px solid #c7d2fe; color: #3730a3;
    font-size: 0.78rem; font-weight: 600;
    padding: 0.4rem 0.85rem; border-radius: 10px;
    text-decoration: none; transition: all 0.2s; max-width: 100%;
  }
  .sa-att-pill:hover { background: #e0e7ff; border-color: #a5b4fc; transform: translateY(-1px); }

  .sa-footer { font-size: 0.72rem; color: #94a3b8; margin-top: 0.8rem; }

  .sa-empty {
    background: #fff; border: 1.5px solid #e2e8f0; border-radius: 18px;
    padding: 3.5rem 1.5rem; text-align: center; box-shadow: 0 2px 12px rgba(15,23,42,0.04);
  }
  .sa-empty-icon {
    width: 52px; height: 52px; border-radius: 14px;
    background: #eef2ff; color: #4338ca;
    display: flex; align-items: center; justify-content: center;
    margin: 0 auto 0.85rem;
  }
  .sa-empty-title { font-size: 1rem; font-weight: 700; color: #1e293b; margin-bottom: 0.3rem; }
  .sa-empty-desc { font-size: 0.85rem; color: #64748b; }

  .sa-error {
    background: #fff1f2; border: 1.5px solid #fecdd3; border-radius: 14px;
    padding: 1rem 1.25rem; font-size: 0.875rem; color: #dc2626;
    display: flex; align-items: center; gap: 0.5rem;
  }

  @media (max-width: 640px) {
    .sa-item-body { padding: 1.05rem; }
    .sa-item-top { flex-direction: column; gap: 0.5rem; }
    .sa-title { font-size: 1.4rem; }
  }
`;

const getStatusInfo = (due) => {
  const todayIso = getLocalTodayString();
  const dueIso = toDateInputString(due);
  if (!dueIso) {
    return { label: 'Scheduled', badge: 'sa-badge-ok', StatusIcon: Clock };
  }
  const [ty, tm, td] = todayIso.split('-').map(Number);
  const [dy, dm, dd] = dueIso.split('-').map(Number);
  const diffDays = Math.round((new Date(dy, dm - 1, dd) - new Date(ty, tm - 1, td)) / 86400000);

  if (diffDays < 0)  return { label: 'Overdue', badge: 'sa-badge-overdue', StatusIcon: AlertCircle };
  if (diffDays === 0) return { label: 'Due Today', badge: 'sa-badge-urgent', StatusIcon: Clock };
  if (diffDays <= 2) return { label: `Due in ${diffDays}d`, badge: 'sa-badge-urgent', StatusIcon: Clock };
  if (diffDays <= 7) return { label: `${diffDays} days left`, badge: 'sa-badge-soon', StatusIcon: Clock };
  return { label: `${diffDays} days left`, badge: 'sa-badge-ok', StatusIcon: CheckCircle2 };
};

const StudentAssignments = () => {
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState('');

  useEffect(() => {
    (async () => {
      const token = sessionStorage.getItem('authToken');
      if (!token) { setError('No authentication token. Please log in again.'); setLoading(false); return; }
      try {
        const res = await axios.get('https://cms-backend-wl7u.onrender.com/api/assignments/student', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.success) setAssignments(Array.isArray(res.data.data) ? res.data.data : []);
        else setError(res.data.message);
      } catch (err) {
        if (err.response?.status === 401) {
          sessionStorage.removeItem('authToken');
          sessionStorage.removeItem('userRole');
          navigate('/');
        } else {
          setError(err.response?.data?.message || 'Failed to load assignments');
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [navigate]);

  if (loading) return <PageLoader text="Loading assignments..." />;

  if (error) return (
    <>
      <style>{styles}</style>
      <div className="sa-root">
        <div className="sa-error">
          <AlertCircle size={17} />
          <span>{error}</span>
        </div>
      </div>
    </>
  );

  return (
    <>
      <style>{styles}</style>
      <div className="sa-root">
        <div className="sa-header">
          <div className="sa-title">Assignments</div>
          <div className="sa-subtitle">
            {assignments.length} assignment{assignments.length !== 1 ? 's' : ''} posted for your courses
          </div>
        </div>

        {assignments.length === 0 ? (
          <div className="sa-empty">
            <div className="sa-empty-icon"><ClipboardList size={24} /></div>
            <div className="sa-empty-title">No assignments yet</div>
            <div className="sa-empty-desc">Your professors haven&apos;t posted any assignments.</div>
          </div>
        ) : (
          <div className="sa-list">
            {assignments.map((assign) => {
              const { label, badge, StatusIcon } = getStatusInfo(assign.dueDate);
              return (
                <div key={assign._id} className="sa-item">
                  <div className="sa-item-stripe" />
                  <div className="sa-item-body">
                    <div className="sa-item-top">
                      <div className="sa-item-title">{assign.title}</div>
                      <span className={`sa-badge ${badge}`}>
                        <StatusIcon size={12} /> {label}
                      </span>
                    </div>
                    <div className="sa-meta">
                      <span><Calendar size={13} className="sa-meta-icon" /> Due: {formatDisplayDate(assign.dueDate)}</span>
                      <span><BookOpen size={13} className="sa-meta-icon" /> {assign.subject?.name || 'Subject'}</span>
                      <span><User size={13} className="sa-meta-icon" /> {assign.createdBy?.name || 'Professor'}</span>
                    </div>
                    {assign.description && <div className="sa-desc">{assign.description}</div>}
                    {assign.attachments?.length > 0 && (
                      <div className="sa-attachments">
                        <div className="sa-att-label">Attachments</div>
                        <div className="sa-att-list">
                          {assign.attachments.map((att, idx) => (
                            <a key={idx} href={att.url} target="_blank" rel="noopener noreferrer" className="sa-att-pill">
                              <Download size={13} className="flex-shrink-0" />
                              <span className="truncate max-w-[220px]">{att.originalName}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="sa-footer">Posted: {formatDisplayDate(assign.createdAt)}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
};

export default StudentAssignments;
