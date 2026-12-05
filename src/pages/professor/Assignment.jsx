import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  Plus, FileText, Trash2, Download, X,
  Paperclip, Clock, Edit2, CheckCircle, AlertCircle, Loader2
} from 'lucide-react';
import PageLoader from '../../components/PageLoader';
import DatePickerField from '../../components/DatePickerField';
import { formatDisplayDate, toDateInputString } from '../../utils/dateUtils';

/* ─── Styles (mirrors ProfessorSyllabus cleanly) ─────────────────────────── */
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');

  .pa-root * { box-sizing: border-box; }
  .pa-root { font-family: 'Outfit', sans-serif; color: #0f172a; }

  /* ── header ── */
  .pa-header { margin-bottom: 1.75rem; }
  .pa-header-title {
    font-size: 1.75rem; font-weight: 800; color: #0f172a;
    letter-spacing: -0.02em; margin-bottom: 0.25rem;
    display: flex; align-items: center; gap: 0.65rem;
  }
  .pa-header-title::before {
    content: ''; width: 4px; height: 28px; border-radius: 99px;
    background: linear-gradient(180deg, #6366f1, #0ea5e9); flex-shrink: 0;
  }
  .pa-header-sub { color: #64748b; font-size: 0.875rem; font-weight: 400; margin-left: 0.65rem; }

  /* ── toast ── */
  .pa-toast {
    position: fixed; top: 1.25rem; right: 1.25rem; z-index: 200;
    display: flex; align-items: center; gap: 0.6rem;
    padding: 0.75rem 1.2rem; border-radius: 12px;
    font-size: 0.85rem; font-weight: 600;
    box-shadow: 0 8px 30px rgba(0,0,0,0.18);
    animation: pa-slidein 0.25s ease both;
  }
  .pa-toast.success {
    background: #0f172a; color: #4ade80;
    border: 1px solid rgba(74,222,128,0.3);
  }
  .pa-toast.error {
    background: #7f1d1d; color: #fecaca;
    border: 1px solid rgba(254,202,202,0.35);
  }
  @keyframes pa-slidein { from { opacity:0; transform:translateY(-12px); } to { opacity:1; transform:none; } }

  /* ── subject grid ── */
  .pa-subj-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1.15rem;
    margin-bottom: 2rem;
  }
  .pa-subj-card {
    background: #fff; border: 1.5px solid #e2e8f0;
    border-radius: 18px; padding: 1.25rem 1.35rem;
    box-shadow: 0 2px 12px rgba(15,23,42,0.04);
    transition: background 0.2s, border-color 0.2s, box-shadow 0.2s, transform 0.2s cubic-bezier(0.34,1.56,0.64,1);
    position: relative; overflow: hidden;
    cursor: pointer; text-align: left; width: 100%;
    min-height: 112px;
    display: flex; flex-direction: column; justify-content: space-between;
    font-family: 'Outfit', sans-serif;
  }
  .pa-subj-card::before {
    content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px;
    background: linear-gradient(90deg, #6366f1, #0ea5e9);
    opacity: 0.75; transition: opacity 0.2s;
  }
  .pa-subj-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 28px rgba(15,23,42,0.08);
    border-color: #c7d2fe;
  }
  .pa-subj-card.active {
    background: linear-gradient(135deg, #1e1b4b 0%, #312e81 60%, #1d4ed8 100%);
    border-color: transparent;
    box-shadow: 0 10px 28px rgba(49,46,129,0.28);
    transform: translateY(-2px);
  }
  .pa-subj-card.active::before { opacity: 1; background: linear-gradient(90deg, #a5b4fc, #38bdf8); }
  .pa-subj-name {
    font-size: 1rem; font-weight: 700; color: #0f172a;
    line-height: 1.35; margin-bottom: 0.75rem;
    width: 100%;
  }
  .pa-subj-card.active .pa-subj-name { color: #ffffff; }
  .pa-subj-meta {
    display: flex; align-items: center; justify-content: space-between;
    gap: 0.5rem; width: 100%; margin-top: auto;
  }
  .pa-subj-meta-left { display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; min-width: 0; }
  .pa-subj-code {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.72rem; font-weight: 500;
    color: #475569; background: #f1f5f9;
    padding: 0.18rem 0.55rem; border-radius: 6px;
    white-space: nowrap;
  }
  .pa-subj-card.active .pa-subj-code {
    background: rgba(255,255,255,0.16); color: #e0e7ff;
  }
  .pa-subj-sem { font-size: 0.78rem; color: #64748b; font-weight: 500; white-space: nowrap; }
  .pa-subj-card.active .pa-subj-sem { color: rgba(224,231,255,0.85); }
  .pa-subj-pill {
    font-size: 0.68rem; font-weight: 600;
    padding: 0.18rem 0.6rem; border-radius: 99px;
    background: #f1f5f9; color: #64748b;
    border: 1px solid #e2e8f0;
    flex-shrink: 0; line-height: 1.3;
  }
  .pa-subj-card.active .pa-subj-pill {
    background: rgba(255,255,255,0.18); color: #fff;
    border-color: rgba(255,255,255,0.22);
  }

  /* ── section bar ── */
  .pa-bar {
    display: flex; align-items: center; justify-content: space-between;
    gap: 1rem; margin-bottom: 1.25rem; flex-wrap: wrap;
  }
  .pa-bar-title { font-size: 1.15rem; font-weight: 700; color: #0f172a; line-height: 1.25; }
  .pa-bar-sub { font-size: 0.8rem; color: #64748b; margin-top: 0.15rem; }
  .pa-btn-add {
    display: inline-flex; align-items: center; justify-content: center; gap: 0.4rem;
    padding: 0.6rem 1.25rem; border-radius: 12px; border: none;
    background: linear-gradient(135deg, #6366f1, #0ea5e9); color: #fff;
    font-size: 0.85rem; font-weight: 600; font-family: 'Outfit', sans-serif;
    cursor: pointer; transition: all 0.2s;
    box-shadow: 0 3px 12px rgba(99,102,241,0.3);
    white-space: nowrap;
  }
  .pa-btn-add:hover { box-shadow: 0 5px 18px rgba(99,102,241,0.4); transform: translateY(-1px); }
  .pa-btn-add:active { transform: scale(0.98); }

  /* ── prompt/empty card ── */
  .pa-empty {
    background: #fff; border: 1.5px solid #e2e8f0; border-radius: 18px;
    padding: 3rem 1.5rem; text-align: center;
    box-shadow: 0 2px 12px rgba(15,23,42,0.04);
  }
  .pa-empty-icon {
    width: 52px; height: 52px; border-radius: 14px;
    background: #eef2ff; color: #4338ca;
    display: flex; align-items: center; justify-content: center;
    margin: 0 auto 0.85rem;
  }
  .pa-empty-title { font-size: 0.98rem; font-weight: 700; color: #1e293b; margin-bottom: 0.25rem; }
  .pa-empty-desc { font-size: 0.82rem; color: #64748b; }

  /* ── assignment cards grid ── */
  .pa-assign-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
    gap: 1.15rem;
  }
  .pa-assign-card {
    background: #fff; border: 1.5px solid #e2e8f0; border-radius: 18px;
    padding: 1.35rem 1.4rem;
    box-shadow: 0 2px 12px rgba(15,23,42,0.04);
    position: relative; overflow: hidden;
    display: flex; flex-direction: column;
    transition: all 0.2s;
  }
  .pa-assign-card::before {
    content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px;
    background: linear-gradient(90deg, #6366f1, #0ea5e9);
  }
  .pa-assign-card:hover { box-shadow: 0 8px 26px rgba(15,23,42,0.08); border-color: #c7d2fe; }

  .pa-assign-top {
    display: flex; align-items: flex-start; justify-content: space-between;
    gap: 0.75rem; margin-bottom: 0.65rem;
  }
  .pa-assign-title { font-size: 1.02rem; font-weight: 700; color: #0f172a; line-height: 1.3; word-break: break-word; }
  .pa-due-pill {
    display: inline-flex; align-items: center; gap: 0.35rem;
    margin-top: 0.4rem; font-size: 0.74rem; font-weight: 600;
    color: #4338ca; background: #eef2ff; border: 1px solid #e0e7ff;
    padding: 0.2rem 0.65rem; border-radius: 99px;
  }
  .pa-assign-desc {
    font-size: 0.85rem; color: #475569; line-height: 1.55;
    display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
    margin-bottom: 0.9rem; flex: 1; white-space: pre-wrap;
  }
  .pa-att-box { margin-bottom: 0.95rem; }
  .pa-att-label {
    font-size: 0.72rem; font-weight: 700; color: #64748b;
    text-transform: uppercase; letter-spacing: 0.05em;
    display: flex; align-items: center; gap: 0.35rem; margin-bottom: 0.45rem;
  }
  .pa-att-list { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .pa-att-link {
    display: inline-flex; align-items: center; gap: 0.35rem;
    background: #eef2ff; color: #4338ca; border: 1px solid #e0e7ff;
    padding: 0.3rem 0.7rem; border-radius: 8px;
    font-size: 0.76rem; font-weight: 600; text-decoration: none;
    transition: background 0.15s; max-width: 100%;
  }
  .pa-att-link:hover { background: #e0e7ff; }

  .pa-assign-footer {
    display: flex; align-items: center; justify-content: space-between;
    gap: 0.75rem; padding-top: 0.85rem; border-top: 1px solid #f1f5f9;
  }
  .pa-created { font-size: 0.74rem; color: #94a3b8; }
  .pa-btn-row { display: flex; gap: 0.45rem; }
  .pa-btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 0.3rem;
    padding: 0.42rem 0.8rem; border-radius: 9px; border: none;
    font-size: 0.76rem; font-weight: 600; font-family: 'Outfit', sans-serif;
    cursor: pointer; transition: all 0.15s;
  }
  .pa-btn-edit { background: #eef2ff; color: #4338ca; }
  .pa-btn-edit:hover { background: #e0e7ff; }
  .pa-btn-delete { background: #fff1f2; color: #dc2626; }
  .pa-btn-delete:hover { background: #fee2e2; }

  /* ── modal ── */
  .pa-modal-backdrop {
    position: fixed; inset: 0;
    background: rgba(15,23,42,0.55); backdrop-filter: blur(4px);
    display: flex; align-items: center; justify-content: center;
    z-index: 150; padding: 1rem;
    animation: pa-fade 0.2s ease both;
  }
  @keyframes pa-fade { from { opacity:0; } to { opacity:1; } }
  .pa-modal {
    background: #fff; border-radius: 22px;
    width: 100%; max-width: 640px; max-height: 90vh; overflow-y: auto;
    box-shadow: 0 20px 60px rgba(0,0,0,0.25);
    animation: pa-popin 0.22s cubic-bezier(0.34,1.56,0.64,1) both;
  }
  @keyframes pa-popin { from { opacity:0; transform:scale(0.95); } to { opacity:1; transform:none; } }
  .pa-modal-header {
    position: sticky; top: 0; background: #fff;
    border-bottom: 1.5px solid #f1f5f9;
    padding: 1.2rem 1.5rem;
    display: flex; justify-content: space-between; align-items: center; gap: 1rem;
    border-radius: 22px 22px 0 0; z-index: 2;
  }
  .pa-modal-title { font-size: 1.1rem; font-weight: 700; color: #0f172a; }
  .pa-modal-sub { font-size: 0.78rem; color: #64748b; margin-top: 0.1rem; }
  .pa-modal-close {
    width: 34px; height: 34px; border-radius: 9px; border: none;
    background: #f1f5f9; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    color: #64748b; transition: all 0.15s; flex-shrink: 0;
  }
  .pa-modal-close:hover { background: #e2e8f0; color: #0f172a; }
  .pa-modal-body { padding: 1.35rem 1.5rem; }

  .pa-field-label { display: block; font-size: 0.78rem; font-weight: 700; color: #334155; margin-bottom: 0.4rem; }
  .pa-input, .pa-textarea {
    width: 100%; border: 1.5px solid #e2e8f0; border-radius: 12px;
    padding: 0.7rem 0.95rem; font-family: 'Outfit', sans-serif;
    font-size: 0.875rem; color: #0f172a; background: #f8fafc;
    outline: none; transition: border-color 0.2s, background 0.2s;
  }
  .pa-input:focus, .pa-textarea:focus { border-color: #6366f1; background: #fff; }
  .pa-textarea { resize: vertical; line-height: 1.55; }

  .pa-file-chip {
    display: flex; align-items: center; justify-content: space-between; gap: 0.5rem;
    padding: 0.5rem 0.75rem; border-radius: 9px; margin-top: 0.4rem;
    font-size: 0.8rem; background: #eef2ff; border: 1px solid #c7d2fe; color: #4338ca;
  }
  .pa-file-chip.existing { background: #f8fafc; border-color: #e2e8f0; color: #334155; }

  .pa-modal-footer {
    display: flex; justify-content: flex-end; gap: 0.65rem;
    padding-top: 1.15rem; border-top: 1.5px solid #f1f5f9; margin-top: 1.25rem;
  }
  .pa-modal-cancel {
    padding: 0.55rem 1.25rem; border: 1.5px solid #e2e8f0; border-radius: 10px;
    background: #fff; color: #64748b; font-size: 0.85rem; font-weight: 600;
    font-family: 'Outfit', sans-serif; cursor: pointer; transition: all 0.15s;
  }
  .pa-modal-cancel:hover { background: #f1f5f9; }
  .pa-modal-save {
    display: inline-flex; align-items: center; gap: 0.4rem;
    padding: 0.55rem 1.4rem; border: none; border-radius: 10px;
    background: linear-gradient(135deg, #6366f1, #0ea5e9); color: #fff;
    font-size: 0.85rem; font-weight: 600; font-family: 'Outfit', sans-serif;
    cursor: pointer; transition: all 0.2s;
    box-shadow: 0 3px 12px rgba(99,102,241,0.3);
  }
  .pa-modal-save:disabled { opacity: 0.6; cursor: not-allowed; box-shadow: none; }

  @media (max-width: 768px) {
    .pa-subj-grid { grid-template-columns: 1fr 1fr; }
    .pa-assign-grid { grid-template-columns: 1fr; }
    .pa-modal-header { padding: 1rem 1.25rem; }
    .pa-modal-body { padding: 1.25rem; }
  }
  @media (max-width: 560px) {
    .pa-subj-grid { grid-template-columns: 1fr; }
    .pa-bar { flex-direction: column; align-items: stretch; }
    .pa-btn-add { width: 100%; }
    .pa-modal { max-height: 94vh; border-radius: 18px 18px 0 0; margin-top: auto; }
    .pa-modal-backdrop { padding: 0; align-items: flex-end; }
    .pa-toast { left: 1rem; right: 1rem; top: auto; bottom: 1rem; }
  }
  @media (max-width: 480px) {
    .pa-header-title { font-size: 1.45rem; }
    .pa-subj-card, .pa-assign-card { padding: 1.1rem; }
  }
`;

const ProfessorAssignments = () => {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
    attachments: [],
  });
  const [loading, setLoading] = useState({ subjects: true, assignments: false });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [modalError, setModalError] = useState('');

  // Edit state
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [editFormData, setEditFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
    existingAttachments: [],
    newAttachments: [],
  });
  const [showEditModal, setShowEditModal] = useState(false);

  const messageTimeoutRef = useRef(null);

  const showMessage = (type, text) => {
    if (messageTimeoutRef.current) clearTimeout(messageTimeoutRef.current);
    setMessage({ type, text });
    messageTimeoutRef.current = setTimeout(() => {
      setMessage({ type: '', text: '' });
      messageTimeoutRef.current = null;
    }, 4500);
  };

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const token = sessionStorage.getItem('authToken');
        const res = await axios.get('https://cms-backend-wl7u.onrender.com/api/assignments/subjects', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data.success) {
          setSubjects(Array.isArray(res.data.data) ? res.data.data : []);
        } else {
          showMessage('error', 'Failed to load subjects');
        }
      } catch (err) {
        console.error(err);
        showMessage('error', err.response?.data?.message || 'Server error');
      } finally {
        setLoading((prev) => ({ ...prev, subjects: false }));
      }
    };
    fetchSubjects();

    return () => {
      if (messageTimeoutRef.current) clearTimeout(messageTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (!selectedSubject) return;
    const fetchAssignments = async () => {
      setLoading((prev) => ({ ...prev, assignments: true }));
      try {
        const token = sessionStorage.getItem('authToken');
        const res = await axios.get(
          `https://cms-backend-wl7u.onrender.com/api/assignments/professor?subjectId=${selectedSubject}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (res.data.success) {
          setAssignments(Array.isArray(res.data.data) ? res.data.data : []);
        } else {
          showMessage('error', 'Failed to load assignments');
        }
      } catch (err) {
        console.error(err);
        showMessage('error', err.response?.data?.message || 'Server error');
      } finally {
        setLoading((prev) => ({ ...prev, assignments: false }));
      }
    };
    fetchAssignments();
  }, [selectedSubject]);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (formData.attachments.length + files.length > 5) {
      setModalError('Maximum 5 attachments allowed.');
      return;
    }
    setModalError('');
    setFormData((prev) => ({ ...prev, attachments: [...prev.attachments, ...files] }));
  };

  const removeFile = (index) => {
    setFormData((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setModalError('');
    if (!selectedSubject) {
      setModalError('Please select a subject first.');
      return;
    }
    if (!formData.title.trim() || !formData.description.trim() || !formData.dueDate) {
      setModalError('Please fill all required fields (title, description, due date).');
      return;
    }
    setSubmitting(true);
    try {
      const token = sessionStorage.getItem('authToken');
      const data = new FormData();
      data.append('title', formData.title.trim());
      data.append('description', formData.description.trim());
      data.append('subjectId', selectedSubject);
      data.append('dueDate', formData.dueDate);
      formData.attachments.forEach((file) => {
        data.append('attachments', file);
      });
      const res = await axios.post('https://cms-backend-wl7u.onrender.com/api/assignments', data, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.success) {
        showMessage('success', 'Assignment created successfully!');
        setFormData({ title: '', description: '', dueDate: '', attachments: [] });
        setShowModal(false);
        const refreshRes = await axios.get(
          `https://cms-backend-wl7u.onrender.com/api/assignments/professor?subjectId=${selectedSubject}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (refreshRes.data.success) setAssignments(refreshRes.data.data || []);
      } else {
        setModalError(res.data.message || 'Failed to create assignment');
      }
    } catch (err) {
      console.error(err);
      setModalError(err.response?.data?.message || 'Server error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this assignment? This action cannot be undone.')) return;
    try {
      const token = sessionStorage.getItem('authToken');
      await axios.delete(`https://cms-backend-wl7u.onrender.com/api/assignments/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAssignments((prev) => prev.filter((a) => a._id !== id));
      showMessage('success', 'Assignment deleted successfully');
    } catch (err) {
      console.error(err);
      showMessage('error', err.response?.data?.message || 'Failed to delete');
    }
  };

  const openCreateModal = () => {
    setModalError('');
    setFormData({ title: '', description: '', dueDate: '', attachments: [] });
    setShowModal(true);
  };

  const openEditModal = (assignment) => {
    setModalError('');
    setEditingAssignment(assignment);
    setEditFormData({
      title: assignment.title || '',
      description: assignment.description || '',
      dueDate: toDateInputString(assignment.dueDate),
      existingAttachments: assignment.attachments || [],
      newAttachments: [],
    });
    setShowEditModal(true);
  };

  const handleEditFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (editFormData.existingAttachments.length + editFormData.newAttachments.length + files.length > 5) {
      setModalError('Maximum 5 attachments allowed.');
      return;
    }
    setModalError('');
    setEditFormData((prev) => ({
      ...prev,
      newAttachments: [...prev.newAttachments, ...files],
    }));
  };

  const removeExistingAttachment = (index) => {
    setEditFormData((prev) => ({
      ...prev,
      existingAttachments: prev.existingAttachments.filter((_, i) => i !== index),
    }));
  };

  const removeNewAttachment = (index) => {
    setEditFormData((prev) => ({
      ...prev,
      newAttachments: prev.newAttachments.filter((_, i) => i !== index),
    }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setModalError('');
    if (!editFormData.title.trim() || !editFormData.description.trim() || !editFormData.dueDate) {
      setModalError('Please fill all required fields (title, description, due date).');
      return;
    }
    setSubmitting(true);
    try {
      const token = sessionStorage.getItem('authToken');
      const data = new FormData();
      data.append('title', editFormData.title.trim());
      data.append('description', editFormData.description.trim());
      data.append('dueDate', editFormData.dueDate);
      const keepIds = editFormData.existingAttachments.map((att) => att._id);
      data.append('attachmentsToKeep', JSON.stringify(keepIds));
      editFormData.newAttachments.forEach((file) => {
        data.append('newAttachments', file);
      });

      const res = await axios.put(
        `https://cms-backend-wl7u.onrender.com/api/assignments/${editingAssignment._id}`,
        data,
        { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } }
      );
      if (res.data.success) {
        showMessage('success', 'Assignment updated successfully!');
        setShowEditModal(false);
        const refreshRes = await axios.get(
          `https://cms-backend-wl7u.onrender.com/api/assignments/professor?subjectId=${selectedSubject}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (refreshRes.data.success) setAssignments(refreshRes.data.data || []);
      } else {
        setModalError(res.data.message || 'Failed to update assignment');
      }
    } catch (err) {
      console.error(err);
      setModalError(err.response?.data?.message || 'Server error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading.subjects) return <PageLoader text="Loading subjects..." />;

  const activeSubjectObj = subjects.find((s) => s._id === selectedSubject);

  return (
    <>
      <style>{styles}</style>
      <div className="pa-root">

        {/* ── Header (left-aligned like Syllabus) ── */}
        <div className="pa-header">
          <div className="pa-header-title">Assignment Management</div>
          <p className="pa-header-sub">
            {subjects.length} subject{subjects.length !== 1 ? 's' : ''} assigned · Select a subject to create & manage assignments
          </p>
        </div>

        {/* ── Toast Notification ── */}
        {message.text && (
          <div className={`pa-toast ${message.type === 'error' ? 'error' : 'success'}`}>
            {message.type === 'error' ? <AlertCircle size={17} /> : <CheckCircle size={17} />}
            <span>{message.text}</span>
          </div>
        )}

        {/* ── Subject Cards ── */}
        {subjects.length === 0 ? (
          <div className="pa-empty">
            <div className="pa-empty-icon"><FileText size={24} /></div>
            <div className="pa-empty-title">No subjects assigned</div>
            <div className="pa-empty-desc">Please contact the administrator to assign subjects.</div>
          </div>
        ) : (
          <div className="pa-subj-grid">
            {subjects.map((sub) => {
              const isActive = selectedSubject === sub._id;
              return (
                <button
                  key={sub._id}
                  type="button"
                  onClick={() => setSelectedSubject(sub._id)}
                  className={`pa-subj-card ${isActive ? 'active' : ''}`}
                >
                  <div className="pa-subj-name">{sub.name}</div>
                  <div className="pa-subj-meta">
                    <div className="pa-subj-meta-left">
                      <span className="pa-subj-code">{sub.code}</span>
                      {sub.semester && (
                        <span className="pa-subj-sem">{sub.semester.semesterName}</span>
                      )}
                    </div>
                    <span className="pa-subj-pill">{isActive ? 'Selected' : 'View'}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* ── Assignments List for Selected Subject ── */}
        {selectedSubject && (
          <>
            <div className="pa-bar">
              <div>
                <h2 className="pa-bar-title">{activeSubjectObj?.name}</h2>
                <p className="pa-bar-sub">
                  {loading.assignments
                    ? 'Fetching assignments...'
                    : `${assignments.length} assignment${assignments.length !== 1 ? 's' : ''}`}
                </p>
              </div>
              <button type="button" onClick={openCreateModal} className="pa-btn-add">
                <Plus size={16} /> New Assignment
              </button>
            </div>

            {loading.assignments ? (
              <PageLoader text="Loading assignments..." />
            ) : assignments.length === 0 ? (
              <div className="pa-empty">
                <div className="pa-empty-icon"><FileText size={24} /></div>
                <div className="pa-empty-title">No assignments yet</div>
                <div className="pa-empty-desc">Click &ldquo;New Assignment&rdquo; above to create one for this subject.</div>
              </div>
            ) : (
              <div className="pa-assign-grid">
                {assignments.map((assign) => (
                  <div key={assign._id} className="pa-assign-card">
                    <div className="pa-assign-top">
                      <div>
                        <h3 className="pa-assign-title">{assign.title}</h3>
                        <span className="pa-due-pill">
                          <Clock size={12} /> Due: {formatDisplayDate(assign.dueDate)}
                        </span>
                      </div>
                    </div>

                    <p className="pa-assign-desc">{assign.description}</p>

                    {assign.attachments?.length > 0 && (
                      <div className="pa-att-box">
                        <div className="pa-att-label">
                          <Paperclip size={12} /> Attachments ({assign.attachments.length})
                        </div>
                        <div className="pa-att-list">
                          {assign.attachments.map((att, idx) => (
                            <a
                              key={idx}
                              href={att.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="pa-att-link"
                            >
                              <Download size={12} className="flex-shrink-0" />
                              <span className="truncate max-w-[180px]">{att.originalName}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="pa-assign-footer">
                      <span className="pa-created">Created: {formatDisplayDate(assign.createdAt)}</span>
                      <div className="pa-btn-row">
                        <button
                          type="button"
                          onClick={() => openEditModal(assign)}
                          className="pa-btn pa-btn-edit"
                        >
                          <Edit2 size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(assign._id)}
                          className="pa-btn pa-btn-delete"
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Create Modal ── */}
      {showModal && (
        <div className="pa-modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="pa-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pa-modal-header">
              <div>
                <h2 className="pa-modal-title">Create New Assignment</h2>
                <p className="pa-modal-sub">{activeSubjectObj?.name} · {activeSubjectObj?.code}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close modal"
                className="pa-modal-close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="pa-modal-body space-y-4">
              {modalError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2">
                  <AlertCircle size={15} className="flex-shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              <div>
                <label className="pa-field-label">Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Unit 1 Practice Sheet"
                  className="pa-input"
                  required
                />
              </div>

              <div>
                <label className="pa-field-label">Description *</label>
                <textarea
                  rows="4"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Write assignment instructions..."
                  className="pa-textarea"
                  required
                />
              </div>

              <div>
                <label className="pa-field-label">Due Date *</label>
                <DatePickerField
                  value={formData.dueDate}
                  onChange={(val) => {
                    setFormData((prev) => ({ ...prev, dueDate: val }));
                    setModalError('');
                  }}
                  labelTitle="Select Due Date"
                  placeholder="Select due date"
                  className="pa-input"
                />
              </div>

              <div>
                <label className="pa-field-label">Attachments (max 5 files)</label>
                <input
                  type="file"
                  multiple
                  accept="image/*,application/pdf,.doc,.docx,.txt"
                  onChange={handleFileChange}
                  className="pa-input"
                />
                {formData.attachments.length > 0 && (
                  <div className="mt-2">
                    {formData.attachments.map((file, idx) => (
                      <div key={idx} className="pa-file-chip">
                        <span className="truncate">{file.name}</span>
                        <button
                          type="button"
                          onClick={() => removeFile(idx)}
                          className="text-red-500 hover:text-red-700 flex-shrink-0 cursor-pointer"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pa-modal-footer">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="pa-modal-cancel"
                >
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="pa-modal-save">
                  {submitting && <Loader2 size={15} className="animate-spin" />}
                  {submitting ? 'Creating...' : 'Create Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Edit Modal ── */}
      {showEditModal && editingAssignment && (
        <div className="pa-modal-backdrop" onClick={() => setShowEditModal(false)}>
          <div className="pa-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pa-modal-header">
              <div>
                <h2 className="pa-modal-title">Edit Assignment</h2>
                <p className="pa-modal-sub">{activeSubjectObj?.name} · {activeSubjectObj?.code}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                aria-label="Close modal"
                className="pa-modal-close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="pa-modal-body space-y-4">
              {modalError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2">
                  <AlertCircle size={15} className="flex-shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              <div>
                <label className="pa-field-label">Title *</label>
                <input
                  type="text"
                  value={editFormData.title}
                  onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                  className="pa-input"
                  required
                />
              </div>

              <div>
                <label className="pa-field-label">Description *</label>
                <textarea
                  rows="4"
                  value={editFormData.description}
                  onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                  className="pa-textarea"
                  required
                />
              </div>

              <div>
                <label className="pa-field-label">Due Date *</label>
                <DatePickerField
                  value={editFormData.dueDate}
                  onChange={(val) => {
                    setEditFormData((prev) => ({ ...prev, dueDate: val }));
                    setModalError('');
                  }}
                  labelTitle="Select Due Date"
                  placeholder="Select due date"
                  className="pa-input"
                />
              </div>

              {editFormData.existingAttachments.length > 0 && (
                <div>
                  <label className="pa-field-label">Current Attachments</label>
                  {editFormData.existingAttachments.map((att, idx) => (
                    <div key={idx} className="pa-file-chip existing">
                      <span className="truncate">{att.originalName}</span>
                      <button
                        type="button"
                        onClick={() => removeExistingAttachment(idx)}
                        className="text-red-500 hover:text-red-700 flex-shrink-0 cursor-pointer"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div>
                <label className="pa-field-label">Add New Attachments</label>
                <input
                  type="file"
                  multiple
                  accept="image/*,application/pdf,.doc,.docx,.txt"
                  onChange={handleEditFileChange}
                  className="pa-input"
                />
                {editFormData.newAttachments.length > 0 && (
                  <div className="mt-2">
                    {editFormData.newAttachments.map((file, idx) => (
                      <div key={idx} className="pa-file-chip">
                        <span className="truncate">{file.name}</span>
                        <button
                          type="button"
                          onClick={() => removeNewAttachment(idx)}
                          className="text-red-500 hover:text-red-700 flex-shrink-0 cursor-pointer"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pa-modal-footer">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="pa-modal-cancel"
                >
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="pa-modal-save">
                  {submitting && <Loader2 size={15} className="animate-spin" />}
                  {submitting ? 'Updating...' : 'Update Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ProfessorAssignments;
