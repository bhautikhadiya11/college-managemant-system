// src/components/ChangePassword.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Lock, Eye, EyeOff, ArrowLeft, AlertCircle, CheckCircle2 } from "lucide-react";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');

  .cp-root * { box-sizing: border-box; }
  .cp-root {
    font-family: 'Outfit', sans-serif;
    min-height: calc(100dvh - 4rem);
    display: flex;
    align-items: center;
    justify-content: center;
    background: transparent;
    padding: 0;
  }

  .cp-card {
    background: #ffffff;
    border: 1.5px solid #e2e8f0;
    border-radius: 22px;
    padding: 1.75rem 2rem;
    width: 100%;
    max-width: 430px;
    box-shadow: 0 10px 35px rgba(15, 23, 42, 0.08);
    transform: translateY(10px);
    opacity: 0;
    transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .cp-card.visible { transform: translateY(0); opacity: 1; }

  .cp-icon-wrap {
    width: 48px;
    height: 48px;
    border-radius: 14px;
    margin: 0 auto 0.9rem;
    background: linear-gradient(135deg, #4f46e5, #0ea5e9);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 6px 18px rgba(79, 70, 229, 0.28);
  }
  .cp-title {
    font-size: 1.4rem;
    font-weight: 800;
    color: #0f172a;
    text-align: center;
    margin-bottom: 0.25rem;
    letter-spacing: -0.02em;
    line-height: 1.2;
  }
  .cp-subtitle {
    font-size: 0.82rem;
    color: #64748b;
    text-align: center;
    margin-bottom: 1.25rem;
  }

  .cp-alert {
    padding: 0.65rem 0.9rem;
    border-radius: 11px;
    font-size: 0.82rem;
    font-weight: 500;
    margin-bottom: 1rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .cp-alert.error { background: #fff1f2; border: 1.5px solid #fecdd3; color: #dc2626; }
  .cp-alert.success { background: #f0fdf4; border: 1.5px solid #bbf7d0; color: #16a34a; }

  .cp-field { margin-bottom: 0.85rem; }
  .cp-label {
    display: block;
    font-size: 0.72rem;
    font-weight: 700;
    color: #334155;
    margin-bottom: 0.35rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .cp-input-wrap { position: relative; }
  .cp-input {
    width: 100%;
    border: 1.5px solid #e2e8f0;
    border-radius: 12px;
    padding: 0.7rem 2.65rem 0.7rem 0.95rem;
    font-size: 0.88rem;
    font-family: 'Outfit', sans-serif;
    color: #0f172a;
    background: #f8fafc;
    transition: all 0.2s;
    outline: none;
  }
  .cp-input:focus {
    border-color: #4f46e5;
    background: #ffffff;
    box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.12);
  }
  .cp-input:disabled { opacity: 0.6; }
  .cp-eye {
    position: absolute;
    right: 0.85rem;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    cursor: pointer;
    color: #64748b;
    display: flex;
    align-items: center;
    padding: 0;
    transition: color 0.2s;
  }
  .cp-eye:hover { color: #4f46e5; }

  .cp-divider {
    border: none;
    border-top: 1.5px solid #f1f5f9;
    margin: 0.95rem 0;
  }

  .cp-btn {
    width: 100%;
    padding: 0.78rem 1rem;
    border: none;
    border-radius: 12px;
    cursor: pointer;
    font-size: 0.92rem;
    font-weight: 700;
    font-family: 'Outfit', sans-serif;
    background: linear-gradient(135deg, #4f46e5, #0ea5e9);
    color: #ffffff;
    transition: all 0.2s;
    box-shadow: 0 4px 16px rgba(79, 70, 229, 0.28);
    margin-top: 0.2rem;
  }
  .cp-btn:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 8px 22px rgba(79, 70, 229, 0.36);
  }
  .cp-btn:disabled { opacity: 0.55; cursor: not-allowed; transform: none; }

  .cp-back {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
    margin-top: 0.85rem;
    font-size: 0.82rem;
    color: #64748b;
    font-weight: 500;
    cursor: pointer;
    border: none;
    background: none;
    font-family: 'Outfit', sans-serif;
    transition: color 0.2s;
    width: 100%;
  }
  .cp-back:hover { color: #4f46e5; }

  .cp-spinner {
    display: inline-block;
    width: 15px;
    height: 15px;
    border-radius: 50%;
    border: 2.5px solid rgba(255, 255, 255, 0.35);
    border-top-color: #ffffff;
    animation: cp-spin 0.7s linear infinite;
    vertical-align: middle;
    margin-right: 6px;
  }
  @keyframes cp-spin { to { transform: rotate(360deg); } }

  @media (max-width: 1024px) {
    .cp-root { min-height: calc(100dvh - 3rem); }
  }
  @media (max-width: 768px) {
    .cp-root { min-height: calc(100dvh - 60px - 3.25rem); }
  }
  @media (max-width: 480px) {
    .cp-root { min-height: calc(100dvh - 60px - 3rem); }
    .cp-card { padding: 1.5rem 1.25rem; border-radius: 18px; }
  }
`;

const PwdField = ({ label, name, value, onChange, disabled }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="cp-field">
      <label htmlFor={`cp-${name}`} className="cp-label">{label}</label>
      <div className="cp-input-wrap">
        <input
          id={`cp-${name}`}
          type={show ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          className="cp-input"
          disabled={disabled}
          required
          placeholder="••••••••"
        />
        <button
          type="button"
          className="cp-eye"
          onClick={() => setShow((s) => !s)}
          tabIndex={-1}
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </div>
  );
};

const ChangePassword = () => {
  const [form, setForm]       = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [error, setError]     = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 40);
    return () => clearTimeout(t);
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (form.newPassword !== form.confirmPassword) {
      setError("New passwords do not match");
      return;
    }
    if (form.newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      const token = sessionStorage.getItem("authToken") || localStorage.getItem("authToken");
      const res = await axios.post(
        "https://cms-backend-wl7u.onrender.com/api/auth/change-password",
        { currentPassword: form.currentPassword, newPassword: form.newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        setSuccess("Password changed successfully!");
        setTimeout(() => navigate(-1), 2000);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="cp-root">
        <div className={`cp-card${visible ? " visible" : ""}`}>
          <div className="cp-icon-wrap">
            <Lock size={22} color="#ffffff" strokeWidth={2.2} />
          </div>
          <div className="cp-title">Change Password</div>
          <div className="cp-subtitle">Keep your account secure with a strong password</div>

          {error && (
            <div className="cp-alert error">
              <AlertCircle size={15} className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="cp-alert success">
              <CheckCircle2 size={15} className="flex-shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <PwdField
              label="Current Password"
              name="currentPassword"
              value={form.currentPassword}
              onChange={handleChange}
              disabled={loading}
            />
            <hr className="cp-divider" />
            <PwdField
              label="New Password"
              name="newPassword"
              value={form.newPassword}
              onChange={handleChange}
              disabled={loading}
            />
            <PwdField
              label="Confirm New Password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              disabled={loading}
            />

            <button type="submit" className="cp-btn" disabled={loading}>
              {loading ? <><span className="cp-spinner" />Changing…</> : "Change Password"}
            </button>
          </form>

          <button type="button" className="cp-back" onClick={() => navigate(-1)}>
            <ArrowLeft size={14} /> Go Back
          </button>
        </div>
      </div>
    </>
  );
};

export default ChangePassword;
