import React from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  Award, 
  Wrench, 
  MapPin, 
  Users, 
  CheckCircle2, 
  Headphones, 
  Car 
} from 'lucide-react';

export default function AboutPage() {
  const hubs = [
    {
      city: 'Mumbai (Flagship Experience Center)',
      address: 'Plot 42, Linking Road, Bandra West, Mumbai 400050',
      phone: '+91 22 2640 9900',
      hours: 'Mon - Sun: 9:30 AM – 8:00 PM'
    },
    {
      city: 'Delhi NCR Hub',
      address: 'Golf Course Extension Road, Sector 65, Gurugram 122001',
      phone: '+91 124 459 8800',
      hours: 'Mon - Sun: 9:30 AM – 8:00 PM'
    },
    {
      city: 'Bengaluru Tech Hub',
      address: '100 Feet Road, Indiranagar, Bengaluru 560038',
      phone: '+91 80 4120 7700',
      hours: 'Mon - Sun: 9:30 AM – 8:00 PM'
    }
  ];

  return (
    <div style={{ backgroundColor: '#0B0B0D', color: '#FAF7F0', minHeight: '100vh', padding: '54px 24px 80px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Hero Banner */}
        <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto 60px' }}>
          <div className="editorial-kicker" style={{ marginBottom: '12px' }}>
            About CarCraft Automotive
          </div>
          <h1 style={{ fontSize: 'clamp(34px, 4.5vw, 48px)', fontWeight: '800', color: '#FAF7F0', marginBottom: '18px', letterSpacing: '-0.6px' }}>
            Redefining Automobile Ownership in <span className="editorial-serif" style={{ color: '#F5B041', fontSize: '1.16em' }}>India</span>
          </h1>
          <p style={{ color: '#B8B2A6', fontSize: '16px', lineHeight: 1.7 }}>
            CarCraft was founded with a singular conviction: buying and servicing a vehicle across <em className="editorial-serif" style={{ color: '#FAF7F0', fontSize: '19px' }}>Bharat</em> should be transparent, dignified, and powered by precision digital engineering.
          </p>
        </div>

        {/* Mission & Vision Section */}
        <div className="row g-4 mb-5">
          <div className="col-12 col-md-6">
            <div className="carcraft-card p-4 h-100">
              <div style={{ color: '#38bdf8', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '8px' }}>
                Our Mission
              </div>
              <h3 style={{ fontSize: '22px', fontWeight: '800', color: '#ffffff', marginBottom: '14px' }}>
                Zero Hidden Charges. Absolute Integrity.
              </h3>
              <p style={{ color: '#9ca3af', lineHeight: 1.7, fontSize: '14px' }}>
                To dismantle opaque dealer markups, predatory add-on fees, and ambiguous condition reports. 
                Every vehicle listed on CarCraft displays its genuine on-road INR price, certified 150-point checklist, 
                and comprehensive service pedigree.
              </p>
            </div>
          </div>

          <div className="col-12 col-md-6">
            <div className="carcraft-card p-4 h-100">
              <div style={{ color: '#38bdf8', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '8px' }}>
                Our Vision
              </div>
              <h3 style={{ fontSize: '22px', fontWeight: '800', color: '#ffffff', marginBottom: '14px' }}>
                India's Most Trusted Digital Showroom
              </h3>
              <p style={{ color: '#9ca3af', lineHeight: 1.7, fontSize: '14px' }}>
                Blending experiential physical delivery hubs with frictionless digital booking, 
                at-home test drive logistics, and guaranteed buy-back valuation assurance.
              </p>
            </div>
          </div>
        </div>

        {/* Pillars / Quality */}
        <div style={{ marginBottom: '60px' }}>
          <div style={{ textAlign: 'center', marginBottom: '36px' }}>
            <h2 style={{ fontSize: '28px', fontWeight: '800', color: '#ffffff' }}>
              The 4 Pillars of CarCraft Quality
            </h2>
          </div>

          <div className="row g-4">
            <div className="col-12 col-sm-6 col-lg-3">
              <div className="carcraft-card p-4 h-100 text-center">
                <div style={{ width: '48px', height: '48px', margin: '0 auto 16px', borderRadius: '10px', backgroundColor: 'rgba(0, 102, 255, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ShieldCheck size={26} color="#38bdf8" />
                </div>
                <h5 style={{ color: '#fff', fontWeight: '700' }}>150-Point Audit</h5>
                <p style={{ color: '#9ca3af', fontSize: '13px', lineHeight: 1.5 }}>
                  Engine compression, chassis geometry, electrical telemetry, and road testing.
                </p>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div className="carcraft-card p-4 h-100 text-center">
                <div style={{ width: '48px', height: '48px', margin: '0 auto 16px', borderRadius: '10px', backgroundColor: 'rgba(0, 102, 255, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Award size={26} color="#38bdf8" />
                </div>
                <h5 style={{ color: '#fff', fontWeight: '700' }}>Clean Documentation</h5>
                <p style={{ color: '#9ca3af', fontSize: '13px', lineHeight: 1.5 }}>
                  100% verified non-accidental titles, cleared bank hypothecation, and RTO transfer support.
                </p>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div className="carcraft-card p-4 h-100 text-center">
                <div style={{ width: '48px', height: '48px', margin: '0 auto 16px', borderRadius: '10px', backgroundColor: 'rgba(0, 102, 255, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Wrench size={26} color="#38bdf8" />
                </div>
                <h5 style={{ color: '#fff', fontWeight: '700' }}>Certified Service</h5>
                <p style={{ color: '#9ca3af', fontSize: '13px', lineHeight: 1.5 }}>
                  Dedicated multi-brand workshops with computerized OBD-II diagnostics and OEM parts.
                </p>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div className="carcraft-card p-4 h-100 text-center">
                <div style={{ width: '48px', height: '48px', margin: '0 auto 16px', borderRadius: '10px', backgroundColor: 'rgba(0, 102, 255, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Headphones size={26} color="#38bdf8" />
                </div>
                <h5 style={{ color: '#fff', fontWeight: '700' }}>Dedicated Concierge</h5>
                <p style={{ color: '#9ca3af', fontSize: '13px', lineHeight: 1.5 }}>
                  Personal relationship manager assigned to every vehicle purchase and service booking.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Experience Center Network */}
        <div style={{
          backgroundColor: '#12141a',
          borderRadius: '16px',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '40px',
        }}>
          <div style={{ marginBottom: '28px' }}>
            <div style={{ color: '#38bdf8', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Physical Experience Centers
            </div>
            <h3 style={{ fontSize: '26px', fontWeight: '800', color: '#ffffff', margin: '4px 0 0' }}>
              CarCraft Dealership Network
            </h3>
          </div>

          <div className="row g-4">
            {hubs.map((hub, idx) => (
              <div key={idx} className="col-12 col-md-4">
                <div style={{
                  backgroundColor: '#181a24',
                  borderRadius: '12px',
                  padding: '20px',
                  height: '100%',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#38bdf8', fontWeight: '800', fontSize: '15px', marginBottom: '10px' }}>
                    <MapPin size={18} /> {hub.city}
                  </div>
                  <p style={{ color: '#9ca3af', fontSize: '13px', lineHeight: 1.5, marginBottom: '12px' }}>
                    {hub.address}
                  </p>
                  <div style={{ fontSize: '13px', color: '#ffffff', fontWeight: '600', marginBottom: '4px' }}>
                    📞 {hub.phone}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>
                    🕒 {hub.hours}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '36px', textAlign: 'center' }}>
            <Link to="/vehicles" className="btn-carcraft-primary" style={{ padding: '12px 28px' }}>
              Explore Available Inventory →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
