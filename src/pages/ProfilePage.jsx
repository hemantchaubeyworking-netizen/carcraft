import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { User, Phone, MapPin, Mail, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function ProfilePage() {
  const { user, refreshProfile, isAdmin } = useAuth();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) {
      const nameParts = (user.name || '').split(' ');
      setFirstName(user.first_name || nameParts[0] || '');
      setLastName(user.last_name || nameParts.slice(1).join(' ') || '');
      setPhone(user.phone || '');
      setCity(user.city || '');
      setAddress(user.address || '');
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);
      setSuccess(false);

      const fullName = `${firstName} ${lastName}`.trim();
      await authService.updateProfile({
        name: fullName || user.name || 'Customer',
        phone,
        city,
        address,
      });

      await refreshProfile();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error("Update profile error:", err);
      setError(err.response?.data?.detail || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#090a0d', color: '#f3f4f6', minHeight: '100vh', padding: '40px 24px 80px' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ marginBottom: '32px' }}>
          <div style={{ color: '#38bdf8', fontSize: '13px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Account Management
          </div>
          <h1 style={{ fontSize: '36px', fontWeight: '900', color: '#ffffff', margin: '6px 0 10px' }}>
            My Profile
          </h1>
          <p style={{ color: '#9ca3af', fontSize: '15px' }}>
            Manage your personal contact information and delivery preferences.
          </p>
        </div>

        {/* Profile Card */}
        <div style={{
          backgroundColor: '#12141a',
          borderRadius: '16px',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '32px',
        }}>
          {/* Header Info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px', marginBottom: '30px', paddingBottom: '24px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: isAdmin ? '#0066ff' : '#272b38',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px',
              fontWeight: '800',
            }}>
              {(user?.first_name?.[0] || user?.username?.[0] || 'U').toUpperCase()}
            </div>
            <div>
              <h3 style={{ fontSize: '22px', fontWeight: '800', color: '#ffffff', margin: 0 }}>
                {user?.name || user?.username}
              </h3>
              <div style={{ fontSize: '13px', color: '#9ca3af', marginTop: '2px' }}>{user?.email}</div>
              <div style={{ marginTop: '6px' }}>
                <span style={{
                  backgroundColor: isAdmin ? 'rgba(0, 102, 255, 0.2)' : 'rgba(34, 197, 94, 0.2)',
                  color: isAdmin ? '#38bdf8' : '#4ade80',
                  border: `1px solid ${isAdmin ? 'rgba(56, 189, 248, 0.4)' : 'rgba(34, 197, 94, 0.4)'}`,
                  padding: '3px 10px',
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                }}>
                  {isAdmin ? 'ADMIN / DEALER' : 'REGISTERED CUSTOMER'}
                </span>
              </div>
            </div>
          </div>

          {success && (
            <div style={{ backgroundColor: 'rgba(34, 197, 94, 0.15)', border: '1px solid #22c55e', color: '#86efac', padding: '12px', borderRadius: '8px', fontSize: '14px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={18} /> Profile details successfully updated.
            </div>
          )}

          {error && (
            <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#fca5a5', padding: '12px', borderRadius: '8px', fontSize: '14px', marginBottom: '20px' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="row g-3 mb-3">
              <div className="col-12 col-sm-6">
                <label style={{ fontSize: '13px', color: '#d1d5db', fontWeight: '600', marginBottom: '6px', display: 'block' }}>First Name</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  style={{ width: '100%', backgroundColor: '#181a24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px 14px', color: '#fff', fontSize: '14px' }}
                />
              </div>
              <div className="col-12 col-sm-6">
                <label style={{ fontSize: '13px', color: '#d1d5db', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Last Name</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  style={{ width: '100%', backgroundColor: '#181a24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px 14px', color: '#fff', fontSize: '14px' }}
                />
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-12 col-sm-6">
                <label style={{ fontSize: '13px', color: '#d1d5db', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Email (Read Only)</label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  style={{ width: '100%', backgroundColor: '#0f1117', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', padding: '10px 14px', color: '#6b7280', fontSize: '14px' }}
                />
              </div>
              <div className="col-12 col-sm-6">
                <label style={{ fontSize: '13px', color: '#d1d5db', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  style={{ width: '100%', backgroundColor: '#181a24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px 14px', color: '#fff', fontSize: '14px' }}
                />
              </div>
            </div>

            <div className="row g-3 mb-4">
              <div className="col-12 col-sm-4">
                <label style={{ fontSize: '13px', color: '#d1d5db', fontWeight: '600', marginBottom: '6px', display: 'block' }}>City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Mumbai"
                  style={{ width: '100%', backgroundColor: '#181a24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px 14px', color: '#fff', fontSize: '14px' }}
                />
              </div>
              <div className="col-12 col-sm-8">
                <label style={{ fontSize: '13px', color: '#d1d5db', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Delivery Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street / Society address"
                  style={{ width: '100%', backgroundColor: '#181a24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px 14px', color: '#fff', fontSize: '14px' }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="btn-carcraft-primary"
              style={{ padding: '10px 24px' }}
            >
              {saving ? 'Saving Changes...' : 'Save Profile Details'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
