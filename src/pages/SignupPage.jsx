import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Car, Lock, Mail, User, Phone, MapPin } from 'lucide-react';

export default function SignupPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await register({
        name,
        email,
        phone,
        password,
        password_confirm: confirmPassword,
        city,
        address,
      });
      navigate('/');
    } catch (err) {
      console.error("Signup failed:", err);
      const data = err.response?.data;
      if (typeof data === 'object') {
        const firstErrorKey = Object.keys(data)[0];
        const val = data[firstErrorKey];
        setError(Array.isArray(val) ? val[0] : String(val));
      } else {
        setError("Registration could not be completed. Please check your details.");
      }
    } finally {
      setLoading(false);
    }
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
        maxWidth: '520px',
        backgroundColor: '#12141a',
        borderRadius: '16px',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        padding: '36px',
        boxShadow: '0 12px 40px rgba(0, 0, 0, 0.7)',
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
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
            Create Your <span style={{ color: '#38bdf8' }}>CarCraft</span> Account
          </h2>
          <p style={{ color: '#9ca3af', fontSize: '14px', marginTop: '6px' }}>
            Book test drives, reserve vehicles, and manage service schedules
          </p>
        </div>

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

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label style={{ fontSize: '13px', color: '#d1d5db', fontWeight: '600', marginBottom: '6px', display: 'block' }}>
              Full Name *
            </label>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#181a24',
              borderRadius: '8px',
              padding: '10px 14px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}>
              <User size={16} color="#9ca3af" style={{ marginRight: '10px' }} />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Sharma"
                style={{ background: 'none', border: 'none', outline: 'none', color: '#fff', width: '100%', fontSize: '14px' }}
              />
            </div>
          </div>

          <div className="row g-2 mb-3">
            <div className="col-12 col-sm-6">
              <label style={{ fontSize: '13px', color: '#d1d5db', fontWeight: '600', marginBottom: '6px', display: 'block' }}>
                Email Address *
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
                  style={{ background: 'none', border: 'none', outline: 'none', color: '#fff', width: '100%', fontSize: '14px' }}
                />
              </div>
            </div>

            <div className="col-12 col-sm-6">
              <label style={{ fontSize: '13px', color: '#d1d5db', fontWeight: '600', marginBottom: '6px', display: 'block' }}>
                Phone Number *
              </label>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#181a24',
                borderRadius: '8px',
                padding: '10px 14px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}>
                <Phone size={16} color="#9ca3af" style={{ marginRight: '10px' }} />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  style={{ background: 'none', border: 'none', outline: 'none', color: '#fff', width: '100%', fontSize: '14px' }}
                />
              </div>
            </div>
          </div>

          <div className="row g-2 mb-3">
            <div className="col-12 col-sm-6">
              <label style={{ fontSize: '13px', color: '#d1d5db', fontWeight: '600', marginBottom: '6px', display: 'block' }}>
                Password *
              </label>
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
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{ background: 'none', border: 'none', outline: 'none', color: '#fff', width: '100%', fontSize: '14px' }}
                />
              </div>
            </div>

            <div className="col-12 col-sm-6">
              <label style={{ fontSize: '13px', color: '#d1d5db', fontWeight: '600', marginBottom: '6px', display: 'block' }}>
                Confirm Password *
              </label>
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
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{ background: 'none', border: 'none', outline: 'none', color: '#fff', width: '100%', fontSize: '14px' }}
                />
              </div>
            </div>
          </div>

          <div className="row g-2 mb-4">
            <div className="col-6">
              <label style={{ fontSize: '13px', color: '#d1d5db', fontWeight: '600', marginBottom: '6px', display: 'block' }}>
                City
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Mumbai / Delhi"
                style={{ width: '100%', backgroundColor: '#181a24', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', padding: '10px 14px', color: '#fff', fontSize: '14px' }}
              />
            </div>
            <div className="col-6">
              <label style={{ fontSize: '13px', color: '#d1d5db', fontWeight: '600', marginBottom: '6px', display: 'block' }}>
                Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Area / Locality"
                style={{ width: '100%', backgroundColor: '#181a24', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', padding: '10px 14px', color: '#fff', fontSize: '14px' }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-carcraft-primary w-100"
            style={{ padding: '12px', fontSize: '15px' }}
          >
            {loading ? 'Registering Account...' : 'Complete Registration'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '13px', color: '#9ca3af' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#38bdf8', fontWeight: '700' }}>
            Sign In →
          </Link>
        </div>
      </div>
    </div>
  );
}
