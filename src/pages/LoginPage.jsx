import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Car, Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      const res = await login(email, password);
      const userRole = (res.user?.role || '').toUpperCase();
      if (userRole === 'ADMIN' || userRole === 'DEALER' || userRole === 'ADMIN_DEALER') {
        navigate('/admin-dashboard');
      } else {
        navigate(from, { replace: true });
      }
    } catch (err) {
      console.error("Login failed:", err);
      const msg = err.response?.data?.detail || "Invalid email or password. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // Quick fill helper for testing
  const fillCredentials = (userEmail, userPass) => {
    setEmail(userEmail);
    setPassword(userPass);
    setError(null);
  };

  return (
    <div style={{
      backgroundColor: '#090a0d',
      minHeight: 'calc(100vh - 68px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
    }}>
      <div style={{
        width: '100%',
        maxWidth: '460px',
        backgroundColor: '#12141a',
        borderRadius: '16px',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        padding: '36px',
        boxShadow: '0 12px 40px rgba(0, 0, 0, 0.7)',
      }}>
        {/* Brand header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #0066ff 0%, #004ecc 100%)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '12px',
          }}>
            <Car size={24} color="#ffffff" />
          </div>
          <h2 style={{ fontSize: '26px', fontWeight: '900', color: '#ffffff', margin: 0 }}>
            Sign In to <span style={{ color: '#38bdf8' }}>CarCraft</span>
          </h2>
          <p style={{ color: '#9ca3af', fontSize: '14px', marginTop: '6px' }}>
            Access orders, test drives, and dealership services
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div style={{
            backgroundColor: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid #ef4444',
            color: '#fca5a5',
            padding: '12px',
            borderRadius: '8px',
            fontSize: '13px',
            marginBottom: '20px',
          }}>
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label style={{ fontSize: '13px', color: '#d1d5db', fontWeight: '600', marginBottom: '6px', display: 'block' }}>
              Email Address
            </label>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#181a24',
              borderRadius: '8px',
              padding: '10px 14px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}>
              <Mail size={16} color="#9ca3af" style={{ marginRight: '10px' }} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                style={{
                  background: 'none',
                  border: 'none',
                  outline: 'none',
                  color: '#ffffff',
                  width: '100%',
                  fontSize: '14px',
                }}
              />
            </div>
          </div>

          <div className="mb-4">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <label style={{ fontSize: '13px', color: '#d1d5db', fontWeight: '600' }}>
                Password
              </label>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#181a24',
              borderRadius: '8px',
              padding: '10px 14px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}>
              <Lock size={16} color="#9ca3af" style={{ marginRight: '10px' }} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  background: 'none',
                  border: 'none',
                  outline: 'none',
                  color: '#ffffff',
                  width: '100%',
                  fontSize: '14px',
                }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-carcraft-primary w-100"
            style={{ padding: '12px', fontSize: '15px' }}
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        {/* Demo Credentials Quick Switcher */}
        <div style={{
          marginTop: '28px',
          padding: '16px',
          backgroundColor: '#181a24',
          borderRadius: '10px',
          border: '1px solid rgba(255, 255, 255, 0.06)',
        }}>
          <div style={{ fontSize: '11px', color: '#9ca3af', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
            Quick Test Accounts:
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={() => fillCredentials('customer@carcraft.com', 'customer123')}
              style={{
                flex: 1,
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#e5e7eb',
                padding: '6px 8px',
                borderRadius: '6px',
                fontSize: '11px',
                cursor: 'pointer',
              }}
            >
              Customer Demo
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('admin@carcraft.com', 'admin123')}
              style={{
                flex: 1,
                background: 'rgba(0, 102, 255, 0.15)',
                border: '1px solid rgba(56, 189, 248, 0.4)',
                color: '#38bdf8',
                padding: '6px 8px',
                borderRadius: '6px',
                fontSize: '11px',
                cursor: 'pointer',
                fontWeight: '700',
              }}
            >
              Admin / Dealer
            </button>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '13px', color: '#9ca3af' }}>
          Don't have an account?{' '}
          <Link to="/signup" style={{ color: '#38bdf8', fontWeight: '700' }}>
            Create Account →
          </Link>
        </div>
      </div>
    </div>
  );
}
