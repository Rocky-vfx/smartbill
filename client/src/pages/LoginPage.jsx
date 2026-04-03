import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginAPI } from '../services/api';
import { Store, ArrowRight, Eye, EyeOff, Sun, Moon, Users } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { user, login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [activeTab, setActiveTab] = useState('admin');
  const [rememberMe, setRememberMe] = useState(false);
  const [isDark, setIsDark] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await loginAPI(form);
      login(data);
      toast.success(`Welcome back, ${data.name}!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <div
      id="login-page"
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Full-screen background image */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'url(/images/login-bg.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          zIndex: 0,
        }}
      />
      {/* Dark overlay for readability */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: isDark
            ? 'rgba(15, 23, 42, 0.75)'
            : 'rgba(0, 0, 0, 0.35)',
          zIndex: 1,
          transition: 'background 0.4s ease',
        }}
      />

      {/* Login card */}
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          position: 'relative',
          zIndex: 10,
          animation: 'loginCardIn 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            zIndex: 20,
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            borderRadius: '20px',
            border: 'none',
            fontSize: '13px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            background: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)',
            color: isDark ? '#e2e8f0' : '#64748b',
          }}
        >
          {isDark ? <Moon size={14} /> : <Sun size={14} />}
          {isDark ? 'Dark' : 'Light'}
        </button>

        <div
          style={{
            borderRadius: '24px',
            padding: '40px 32px 36px',
            background: isDark
              ? 'rgba(30, 41, 59, 0.92)'
              : 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            border: isDark
              ? '1px solid rgba(71, 85, 105, 0.3)'
              : '1px solid rgba(255, 255, 255, 0.7)',
            boxShadow: isDark
              ? '0 25px 60px rgba(0, 0, 0, 0.5), 0 8px 24px rgba(0, 0, 0, 0.3)'
              : '0 25px 60px rgba(0, 0, 0, 0.15), 0 8px 24px rgba(0, 0, 0, 0.08)',
          }}
        >
          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
                boxShadow: '0 8px 24px rgba(99, 102, 241, 0.3)',
              }}
            >
              <Store size={32} color="white" />
            </div>
            <h1
              style={{
                fontSize: '24px',
                fontWeight: 700,
                color: isDark ? '#f1f5f9' : '#1e293b',
                margin: 0,
                letterSpacing: '-0.02em',
              }}
            >
              QuickMart POS
            </h1>
            <p
              style={{
                fontSize: '14px',
                color: isDark ? '#94a3b8' : '#64748b',
                margin: '4px 0 0',
              }}
            >
              Retail Billing System
            </p>
          </div>

          {/* Admin / Staff tabs */}
          <div
            style={{
              display: 'flex',
              gap: '4px',
              padding: '4px',
              borderRadius: '12px',
              background: isDark ? 'rgba(255,255,255,0.05)' : '#f1f5f9',
              marginBottom: '28px',
            }}
          >
            {['admin', 'staff'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '10px 16px',
                  borderRadius: '10px',
                  border: 'none',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.25s ease',
                  background:
                    activeTab === tab
                      ? isDark
                        ? 'rgba(255,255,255,0.1)'
                        : '#ffffff'
                      : 'transparent',
                  color:
                    activeTab === tab
                      ? isDark
                        ? '#e2e8f0'
                        : '#4f46e5'
                      : isDark
                        ? '#64748b'
                        : '#94a3b8',
                  boxShadow:
                    activeTab === tab
                      ? isDark
                        ? '0 2px 8px rgba(0,0,0,0.2)'
                        : '0 2px 8px rgba(0,0,0,0.06)'
                      : 'none',
                }}
              >
                <Users size={16} />
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Welcome text */}
          <div style={{ marginBottom: '24px' }}>
            <h2
              style={{
                fontSize: '22px',
                fontWeight: 700,
                color: isDark ? '#f1f5f9' : '#1e293b',
                margin: '0 0 4px',
              }}
            >
              Welcome back
            </h2>
            <p
              style={{
                fontSize: '14px',
                color: isDark ? '#94a3b8' : '#64748b',
                margin: 0,
              }}
            >
              Sign in to your {activeTab} account
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            {/* Email field */}
            <div style={{ marginBottom: '18px' }}>
              <div
                style={{
                  position: 'relative',
                  borderRadius: '14px',
                  border: isDark
                    ? '1.5px solid rgba(71, 85, 105, 0.5)'
                    : '1.5px solid #e2e8f0',
                  transition: 'border-color 0.2s ease',
                  background: isDark ? 'rgba(255,255,255,0.03)' : '#ffffff',
                }}
                onFocusCapture={(e) => {
                  e.currentTarget.style.borderColor = '#6366f1';
                }}
                onBlurCapture={(e) => {
                  e.currentTarget.style.borderColor = isDark
                    ? 'rgba(71, 85, 105, 0.5)'
                    : '#e2e8f0';
                }}
              >
                <input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="Email address"
                  required
                  style={{
                    width: '100%',
                    padding: '16px 18px',
                    border: 'none',
                    background: 'transparent',
                    fontSize: '15px',
                    color: isDark ? '#e2e8f0' : '#1e293b',
                    outline: 'none',
                    borderRadius: '14px',
                    fontFamily: 'inherit',
                  }}
                />
              </div>
            </div>

            {/* Password field */}
            <div style={{ marginBottom: '18px' }}>
              <div
                style={{
                  position: 'relative',
                  borderRadius: '14px',
                  border: isDark
                    ? '1.5px solid rgba(71, 85, 105, 0.5)'
                    : '1.5px solid #e2e8f0',
                  transition: 'border-color 0.2s ease',
                  background: isDark ? 'rgba(255,255,255,0.03)' : '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                }}
                onFocusCapture={(e) => {
                  e.currentTarget.style.borderColor = '#6366f1';
                }}
                onBlurCapture={(e) => {
                  e.currentTarget.style.borderColor = isDark
                    ? 'rgba(71, 85, 105, 0.5)'
                    : '#e2e8f0';
                }}
              >
                <input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder="Password"
                  required
                  style={{
                    flex: 1,
                    padding: '16px 18px',
                    border: 'none',
                    background: 'transparent',
                    fontSize: '15px',
                    color: isDark ? '#e2e8f0' : '#1e293b',
                    outline: 'none',
                    borderRadius: '14px',
                    fontFamily: 'inherit',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '0 16px 0 0',
                    color: isDark ? '#64748b' : '#94a3b8',
                    display: 'flex',
                    alignItems: 'center',
                    transition: 'color 0.2s',
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.color = isDark
                      ? '#e2e8f0'
                      : '#475569')
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.color = isDark
                      ? '#64748b'
                      : '#94a3b8')
                  }
                >
                  {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Remember me & Forgot password */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '24px',
              }}
            >
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  color: isDark ? '#94a3b8' : '#475569',
                  userSelect: 'none',
                }}
              >
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  style={{
                    width: '16px',
                    height: '16px',
                    borderRadius: '4px',
                    accentColor: '#6366f1',
                    cursor: 'pointer',
                  }}
                />
                Remember me
              </label>
              <button
                type="button"
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#6366f1',
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  padding: 0,
                  fontFamily: 'inherit',
                  transition: 'color 0.2s',
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.color = '#4f46e5')
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.color = '#6366f1')
                }
              >
                Forgot password?
              </button>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '14px 24px',
                background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '14px',
                fontSize: '16px',
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.3s ease',
                boxShadow: '0 6px 20px rgba(99, 102, 241, 0.3)',
                opacity: loading ? 0.7 : 1,
                fontFamily: 'inherit',
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.currentTarget.style.boxShadow =
                    '0 8px 28px rgba(99, 102, 241, 0.45)';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow =
                  '0 6px 20px rgba(99, 102, 241, 0.3)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              {loading ? (
                <div
                  style={{
                    width: '20px',
                    height: '20px',
                    border: '2px solid rgba(255,255,255,0.3)',
                    borderTopColor: '#fff',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                  }}
                />
              ) : (
                <>
                  Sign in <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <p
          style={{
            textAlign: 'center',
            fontSize: '13px',
            color: isDark ? '#94a3b8' : 'rgba(255, 255, 255, 0.7)',
            marginTop: '20px',
          }}
        >
          Powered by QuickMart POS &copy; {new Date().getFullYear()}
        </p>
      </div>

      {/* Keyframe animations */}
      <style>{`
        @keyframes loginCardIn {
          from { 
            opacity: 0; 
            transform: translateY(20px) scale(0.97); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0) scale(1); 
          }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        #login-page input::placeholder {
          color: ${isDark ? '#475569' : '#94a3b8'};
        }
      `}</style>
    </div>
  );
}
