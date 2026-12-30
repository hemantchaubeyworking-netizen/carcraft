import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Car, 
  Wrench, 
  Package, 
  Info, 
  User, 
  LayoutDashboard, 
  Calendar, 
  ShoppingBag, 
  LogOut, 
  LogIn, 
  UserPlus,
  Menu,
  X
} from 'lucide-react';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    navigate('/');
  };

  const navLinkStyle = ({ isActive }) => ({
    color: isActive ? '#38bdf8' : '#d1d5db',
    fontWeight: isActive ? '700' : '500',
    fontSize: '14px',
    padding: '8px 14px',
    borderRadius: '6px',
    textDecoration: 'none',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: isActive ? 'rgba(0, 102, 255, 0.15)' : 'transparent',
    border: isActive ? '1px solid rgba(56, 189, 248, 0.3)' : '1px solid transparent',
  });

  return (
    <nav style={{
      backgroundColor: '#050b14',
      borderBottom: '1px solid rgba(56, 189, 248, 0.12)',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      backdropFilter: 'blur(12px)',
    }}>
      <div style={{
        maxWidth: '1320px',
        margin: '0 auto',
        padding: '12px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        {/* Brand Logo with Electric Blue styling */}
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, #0066ff 0%, #0a1936 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 14px rgba(0, 102, 255, 0.45)',
            border: '1px solid rgba(56, 189, 248, 0.3)',
          }}>
            <Car size={20} color="#38bdf8" />
          </div>
          <span style={{
            fontSize: '22px',
            fontWeight: '900',
            letterSpacing: '1.2px',
            color: '#ffffff',
            textTransform: 'uppercase',
          }}>
            CAR<span style={{ color: '#38bdf8' }}>CRAFT</span>
          </span>
        </Link>

        {/* Desktop Main Links */}
        <div className="d-none d-lg-flex align-items-center gap-1">
          <NavLink to="/" style={navLinkStyle}>Home</NavLink>
          <NavLink to="/vehicles" style={navLinkStyle}>
            <Car size={16} /> Vehicles
          </NavLink>
          <NavLink to="/services" style={navLinkStyle}>
            <Wrench size={16} /> Services
          </NavLink>
          <NavLink to="/parts" style={navLinkStyle}>
            <Package size={16} /> Parts
          </NavLink>
          <NavLink to="/about" style={navLinkStyle}>
            <Info size={16} /> About
          </NavLink>
        </div>

        {/* User Account / Admin Actions */}
        <div className="d-none d-lg-flex align-items-center gap-3">
          {user ? (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                style={{
                  background: 'rgba(10, 19, 36, 0.8)',
                  border: '1px solid rgba(56, 189, 248, 0.25)',
                  color: '#f3f4f6',
                  padding: '7px 16px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '13px',
                  fontWeight: '600',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.4)',
                }}
              >
                <div style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  backgroundColor: isAdmin ? '#0066ff' : '#1e293b',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '11px',
                  fontWeight: '700',
                  border: '1px solid rgba(56, 189, 248, 0.4)',
                }}>
                  {(user.first_name?.[0] || user.username?.[0] || 'U').toUpperCase()}
                </div>
                <span>{user.first_name || user.username}</span>
                {isAdmin && (
                  <span style={{
                    fontSize: '10px',
                    backgroundColor: '#0066ff',
                    color: '#fff',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    textTransform: 'uppercase',
                    fontWeight: '700',
                  }}>
                    Dealer
                  </span>
                )}
              </button>

              {/* Dropdown Menu */}
              {userDropdownOpen && (
                <div style={{
                  position: 'absolute',
                  right: 0,
                  top: '115%',
                  width: '220px',
                  backgroundColor: '#0a1324',
                  border: '1px solid rgba(56, 189, 248, 0.2)',
                  borderRadius: '10px',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.8)',
                  padding: '8px 0',
                  zIndex: 1050,
                }}>
                  <div style={{ padding: '8px 16px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)' }}>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#fff' }}>{user.name || user.username}</div>
                    <div style={{ fontSize: '11px', color: '#9ca3af', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</div>
                  </div>

                  {isAdmin && (
                    <Link
                      to="/admin-dashboard"
                      onClick={() => setUserDropdownOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '10px 16px',
                        fontSize: '13px',
                        color: '#38bdf8',
                        fontWeight: '600',
                      }}
                    >
                      <LayoutDashboard size={15} /> Admin/Dealer Dashboard
                    </Link>
                  )}

                  <Link
                    to="/profile"
                    onClick={() => setUserDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '9px 16px',
                      fontSize: '13px',
                      color: '#d1d5db',
                    }}
                  >
                    <User size={15} /> My Profile
                  </Link>

                  <Link
                    to="/my-orders"
                    onClick={() => setUserDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '9px 16px',
                      fontSize: '13px',
                      color: '#d1d5db',
                    }}
                  >
                    <ShoppingBag size={15} /> My Orders
                  </Link>

                  <Link
                    to="/my-appointments"
                    onClick={() => setUserDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '9px 16px',
                      fontSize: '13px',
                      color: '#d1d5db',
                    }}
                  >
                    <Calendar size={15} /> My Appointments
                  </Link>

                  <div style={{ height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.06)', margin: '6px 0' }} />

                  <button
                    onClick={handleLogout}
                    style={{
                      width: '100%',
                      background: 'none',
                      border: 'none',
                      textAlign: 'left',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '9px 16px',
                      fontSize: '13px',
                      color: '#f87171',
                      cursor: 'pointer',
                    }}
                  >
                    <LogOut size={15} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Link
                to="/login"
                style={{
                  color: '#e5e7eb',
                  fontSize: '13px',
                  fontWeight: '600',
                  padding: '8px 16px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <LogIn size={15} /> Login
              </Link>
              <Link
                to="/signup"
                className="btn-carcraft-primary"
                style={{
                  fontSize: '13px',
                  padding: '8px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <UserPlus size={15} /> Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <button
          className="d-lg-none"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#ffffff',
            cursor: 'pointer',
            padding: '6px',
          }}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="d-lg-none" style={{
          backgroundColor: '#0a1324',
          borderTop: '1px solid rgba(56, 189, 248, 0.15)',
          padding: '16px 24px',
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <Link to="/" onClick={() => setMobileMenuOpen(false)} style={{ color: '#fff', fontSize: '15px' }}>Home</Link>
            <Link to="/vehicles" onClick={() => setMobileMenuOpen(false)} style={{ color: '#fff', fontSize: '15px' }}>Vehicles</Link>
            <Link to="/services" onClick={() => setMobileMenuOpen(false)} style={{ color: '#fff', fontSize: '15px' }}>Services</Link>
            <Link to="/parts" onClick={() => setMobileMenuOpen(false)} style={{ color: '#fff', fontSize: '15px' }}>Parts</Link>
            <Link to="/about" onClick={() => setMobileMenuOpen(false)} style={{ color: '#fff', fontSize: '15px' }}>About</Link>

            <hr style={{ borderColor: 'rgba(255, 255, 255, 0.1)', margin: '8px 0' }} />

            {user ? (
              <>
                {isAdmin && (
                  <Link to="/admin-dashboard" onClick={() => setMobileMenuOpen(false)} style={{ color: '#38bdf8', fontWeight: '700' }}>
                    Admin / Dealer Dashboard
                  </Link>
                )}
                <Link to="/profile" onClick={() => setMobileMenuOpen(false)} style={{ color: '#d1d5db' }}>My Profile</Link>
                <Link to="/my-orders" onClick={() => setMobileMenuOpen(false)} style={{ color: '#d1d5db' }}>My Orders</Link>
                <Link to="/my-appointments" onClick={() => setMobileMenuOpen(false)} style={{ color: '#d1d5db' }}>My Appointments</Link>
                <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: '#f87171', textAlign: 'left', padding: 0 }}>
                  Sign Out
                </button>
              </>
            ) : (
              <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="btn-carcraft-outline flex-fill text-center">
                  Login
                </Link>
                <Link to="/signup" onClick={() => setMobileMenuOpen(false)} className="btn-carcraft-primary flex-fill text-center">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}