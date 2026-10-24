import React from 'react';
import { Link } from 'react-router-dom';
import { Car, Phone, Mail, MapPin, ShieldCheck, Clock } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{
      backgroundColor: '#02060d',
      borderTop: '1px solid rgba(56, 189, 248, 0.12)',
      padding: '60px 24px 28px',
      color: '#94a3b8',
      fontSize: '14px',
    }}>
      <div style={{ maxWidth: '1320px', margin: '0 auto' }}>
        <div className="row g-4 mb-5">
          {/* Brand Col */}
          <div className="col-12 col-md-4">
            <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{
                width: '34px',
                height: '34px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #0066ff 0%, #0a1936 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                boxShadow: '0 2px 10px rgba(0, 102, 255, 0.3)',
              }}>
                <Car size={18} color="#38bdf8" />
              </div>
              <span style={{ fontSize: '20px', fontWeight: '900', letterSpacing: '1px', color: '#ffffff' }}>
                CAR<span style={{ color: '#38bdf8' }}>CRAFT</span>
              </span>
            </Link>
            <p style={{ lineHeight: 1.7, color: '#94a3b8', maxWidth: '340px' }}>
              India's premier digital automobile dealership and service destination. 
              Verified vehicles, certified OEM parts, and transparent online booking.
            </p>
            <div style={{ display: 'flex', gap: '16px', marginTop: '20px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#38bdf8', fontSize: '13px' }}>
                <ShieldCheck size={16} /> Certified Dealership
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#60a5fa', fontSize: '13px' }}>
                <Clock size={16} /> Instant Confirmation
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-6 col-md-2">
            <h6 style={{ color: '#ffffff', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '13px', marginBottom: '18px' }}>
              Inventory
            </h6>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Link to="/vehicles?body_type=SUV" style={{ color: '#94a3b8' }}>SUVs & 4x4</Link>
              <Link to="/vehicles?body_type=Sedan" style={{ color: '#94a3b8' }}>Luxury Sedans</Link>
              <Link to="/vehicles?fuel=Electric" style={{ color: '#94a3b8' }}>Electric Vehicles</Link>
              <Link to="/vehicles?fuel=Hybrid" style={{ color: '#94a3b8' }}>Strong Hybrids</Link>
              <Link to="/vehicles" style={{ color: '#38bdf8', fontWeight: '600' }}>All 2026 Models →</Link>
            </div>
          </div>

          {/* Services & Support */}
          <div className="col-6 col-md-3">
            <h6 style={{ color: '#ffffff', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '13px', marginBottom: '18px' }}>
              Ownership
            </h6>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Link to="/services" style={{ color: '#94a3b8' }}>Periodic Maintenance</Link>
              <Link to="/services" style={{ color: '#94a3b8' }}>Engine Diagnostics</Link>
              <Link to="/parts" style={{ color: '#94a3b8' }}>Genuine Spare Parts</Link>
              <Link to="/about" style={{ color: '#94a3b8' }}>Why CarCraft</Link>
              <Link to="/my-appointments" style={{ color: '#94a3b8' }}>Test Drive Scheduling</Link>
            </div>
          </div>

          {/* Contact / Dealership */}
          <div className="col-12 col-md-3">
            <h6 style={{ color: '#ffffff', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '13px', marginBottom: '18px' }}>
              Experience Center
            </h6>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <MapPin size={18} color="#38bdf8" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>CarCraft Flagship Hub, Bandra West, Mumbai, MH 400050</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Phone size={16} color="#38bdf8" />
                <span>+91 1800 200 4567 (Toll Free)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Mail size={16} color="#38bdf8" />
                <span>concierge@carcraft.in</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div style={{
          borderTop: '1px solid rgba(56, 189, 248, 0.1)',
          paddingTop: '24px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          fontSize: '12px',
        }}>
          <div>
            © {new Date().getFullYear()} CarCraft Automotive Private Limited. All rights reserved.
          </div>
          <div style={{ display: 'flex', gap: '20px' }}>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Razorpay Secure Compliance</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
