import React from 'react';
import { Link } from 'react-router-dom';
import { Car, Phone, Mail, MapPin, ShieldCheck, Clock } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{
      backgroundColor: '#0B0B0D',
      borderTop: '1px solid rgba(250, 247, 240, 0.08)',
      padding: '56px 24px 28px',
      color: '#B8B2A6',
      fontSize: '14px',
    }}>
      <div style={{ maxWidth: '1320px', margin: '0 auto' }}>
        <div className="row g-4 mb-5">
          {/* Brand Col */}
          <div className="col-12 col-md-4">
            <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #1E1A14 0%, #0B0B0D 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid rgba(245, 176, 65, 0.45)',
              }}>
                <Car size={18} color="#F5B041" />
              </div>
              <span style={{ fontSize: '20px', fontWeight: '900', letterSpacing: '1.2px', color: '#FAF7F0' }}>
                CAR<span style={{ color: '#F5B041' }}>CRAFT</span>{' '}
                <span className="editorial-serif" style={{ fontSize: '18px', fontWeight: 500, color: '#FAF7F0', letterSpacing: '0.3px' }}>
                  Bharat
                </span>
              </span>
            </Link>
            <p style={{ lineHeight: 1.7, color: '#B8B2A6', maxWidth: '350px' }}>
              Curated motoring across <em className="editorial-serif" style={{ color: '#FAF7F0', fontSize: '17px' }}>India</em> — verified vehicles, certified OEM spares, and transparent ₹ on-road booking from Mumbai to Bengaluru.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginTop: '20px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#F5B041', fontSize: '13px', fontWeight: 600 }}>
                <ShieldCheck size={16} /> Certified Dealership
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#FAF7F0', fontSize: '13px' }}>
                <Clock size={16} color="#F5B041" /> Instant Confirmation
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-6 col-md-2">
            <h6 style={{ color: '#FAF7F0', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1.4px', fontSize: '12px', marginBottom: '18px' }}>
              Inventory
            </h6>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Link to="/vehicles?body_type=SUV" style={{ color: '#B8B2A6' }}>SUVs &amp; 4x4</Link>
              <Link to="/vehicles?body_type=Sedan" style={{ color: '#B8B2A6' }}>Luxury Sedans</Link>
              <Link to="/vehicles?fuel=Electric" style={{ color: '#B8B2A6' }}>Electric Vehicles</Link>
              <Link to="/vehicles?fuel=Hybrid" style={{ color: '#B8B2A6' }}>Strong Hybrids</Link>
              <Link to="/vehicles" style={{ color: '#F5B041', fontWeight: '600' }}>All 2026 Models →</Link>
            </div>
          </div>

          {/* Services & Support */}
          <div className="col-6 col-md-3">
            <h6 style={{ color: '#FAF7F0', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1.4px', fontSize: '12px', marginBottom: '18px' }}>
              Ownership
            </h6>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Link to="/services" style={{ color: '#B8B2A6' }}>Periodic Maintenance</Link>
              <Link to="/services" style={{ color: '#B8B2A6' }}>Engine Diagnostics</Link>
              <Link to="/parts" style={{ color: '#B8B2A6' }}>Genuine Spare Parts</Link>
              <Link to="/about" style={{ color: '#B8B2A6' }}>Why CarCraft</Link>
              <Link to="/my-appointments" style={{ color: '#B8B2A6' }}>Test Drive Scheduling</Link>
            </div>
          </div>

          {/* Contact / Dealership */}
          <div className="col-12 col-md-3">
            <h6 style={{ color: '#FAF7F0', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1.4px', fontSize: '12px', marginBottom: '18px' }}>
              Experience Center
            </h6>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <MapPin size={18} color="#F5B041" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>CarCraft Flagship Hub, Bandra West, Mumbai, MH 400050</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Phone size={16} color="#F5B041" />
                <span>+91 1800 200 4567 (Toll Free)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Mail size={16} color="#F5B041" />
                <span>concierge@carcraft.in</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div style={{
          borderTop: '1px solid rgba(250, 247, 240, 0.09)',
          paddingTop: '24px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          fontSize: '12px',
          color: '#8A8478',
        }}>
          <div>
            © {new Date().getFullYear()} CarCraft Automotive Private Limited • Crafted in{' '}
            <span className="editorial-serif" style={{ fontSize: '15px', color: '#FAF7F0' }}>Bharat</span>.
          </div>
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            <span>INR (₹) Transparent Pricing</span>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Razorpay Verified</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
