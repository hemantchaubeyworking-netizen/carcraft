import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { appointmentService } from '../services/appointmentService';
import { serviceService } from '../services/serviceService';
import { formatINR, formatDate } from '../utils/formatters';
import { Calendar, Wrench, Car, Clock, MapPin, CheckCircle2 } from 'lucide-react';

export default function AppointmentsPage() {
  const [activeTab, setActiveTab] = useState('test_drives'); // 'test_drives' | 'services'
  const [testDrives, setTestDrives] = useState([]);
  const [servicesBookings, setServicesBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError(null);
      const [tdData, srvData] = await Promise.all([
        appointmentService.getAppointments(),
        serviceService.getBookings(),
      ]);
      setTestDrives(tdData);
      setServicesBookings(srvData);
    } catch (err) {
      console.error("Error fetching appointments:", err);
      setError("Unable to load appointments schedule.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Confirmed':
      case 'Completed':
        return { bg: 'rgba(34, 197, 94, 0.2)', border: 'rgba(34, 197, 94, 0.4)', color: '#4ade80' };
      case 'In Progress':
        return { bg: 'rgba(56, 189, 248, 0.2)', border: 'rgba(56, 189, 248, 0.4)', color: '#38bdf8' };
      case 'Cancelled':
        return { bg: 'rgba(239, 68, 68, 0.2)', border: 'rgba(239, 68, 68, 0.4)', color: '#f87171' };
      default:
        return { bg: 'rgba(234, 179, 8, 0.2)', border: 'rgba(234, 179, 8, 0.4)', color: '#fde047' };
    }
  };

  return (
    <div style={{ backgroundColor: '#090a0d', color: '#f3f4f6', minHeight: '100vh', padding: '40px 24px 80px' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{ marginBottom: '32px' }}>
          <div style={{ color: '#38bdf8', fontSize: '13px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Bookings & Schedules
          </div>
          <h1 style={{ fontSize: '36px', fontWeight: '900', color: '#ffffff', margin: '6px 0 10px' }}>
            My Appointments
          </h1>
          <p style={{ color: '#9ca3af', fontSize: '15px' }}>
            Track your scheduled at-home test drives and workshop maintenance visits.
          </p>
        </div>

        {/* Tab Switcher */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '28px' }}>
          <button
            onClick={() => setActiveTab('test_drives')}
            style={{
              padding: '10px 20px',
              borderRadius: '8px',
              border: activeTab === 'test_drives' ? '2px solid #0066ff' : '1px solid rgba(255, 255, 255, 0.1)',
              backgroundColor: activeTab === 'test_drives' ? 'rgba(0, 102, 255, 0.15)' : '#12141a',
              color: activeTab === 'test_drives' ? '#ffffff' : '#9ca3af',
              fontWeight: '700',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
            }}
          >
            <Car size={16} color={activeTab === 'test_drives' ? '#38bdf8' : '#9ca3af'} />
            Test Drives ({testDrives.length})
          </button>

          <button
            onClick={() => setActiveTab('services')}
            style={{
              padding: '10px 20px',
              borderRadius: '8px',
              border: activeTab === 'services' ? '2px solid #0066ff' : '1px solid rgba(255, 255, 255, 0.1)',
              backgroundColor: activeTab === 'services' ? 'rgba(0, 102, 255, 0.15)' : '#12141a',
              color: activeTab === 'services' ? '#ffffff' : '#9ca3af',
              fontWeight: '700',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
            }}
          >
            <Wrench size={16} color={activeTab === 'services' ? '#38bdf8' : '#9ca3af'} />
            Workshop Services ({servicesBookings.length})
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div className="spinner-border" role="status" style={{ width: '3rem', height: '3rem', color: '#0066ff' }} />
            <p style={{ marginTop: '16px', color: '#9ca3af' }}>Loading appointments...</p>
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '40px', backgroundColor: '#12141a', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
            <p style={{ color: '#f87171' }}>{error}</p>
            <button onClick={fetchAppointments} className="btn-carcraft-primary">Retry</button>
          </div>
        ) : activeTab === 'test_drives' ? (
          testDrives.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: '#12141a', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <Calendar size={48} color="#0066ff" style={{ margin: '0 auto 14px' }} />
              <h4 style={{ color: '#ffffff', fontWeight: '800' }}>No Test Drives Scheduled</h4>
              <p style={{ color: '#9ca3af', maxWidth: '400px', margin: '6px auto 20px' }}>
                You haven't scheduled any test drive appointments yet. Pick any car in inventory to book a drive!
              </p>
              <Link to="/vehicles" className="btn-carcraft-primary">
                Explore Vehicles
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {testDrives.map((td) => {
                const badge = getStatusBadge(td.status);
                return (
                  <div key={td.id} className="carcraft-card p-4">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                      <span style={{ fontSize: '13px', color: '#38bdf8', fontWeight: '800' }}>
                        {td.appointment_id}
                      </span>
                      <span style={{
                        backgroundColor: badge.bg,
                        color: badge.color,
                        border: `1px solid ${badge.border}`,
                        padding: '3px 10px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: '700',
                        textTransform: 'uppercase',
                      }}>
                        {td.status}
                      </span>
                    </div>

                    <div className="row g-3 align-items-center">
                      <div className="col-12 col-md-7">
                        <h4 style={{ fontSize: '19px', fontWeight: '800', color: '#ffffff', margin: 0 }}>
                          {td.vehicle_name}
                        </h4>
                        <div style={{ display: 'flex', gap: '16px', marginTop: '8px', fontSize: '13px', color: '#9ca3af' }}>
                          <span>📅 {formatDate(td.preferred_date)}</span>
                          <span>🕒 {td.preferred_time}</span>
                          <span>📍 {td.location_type}</span>
                        </div>
                        {td.address && (
                          <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '6px' }}>
                            Location: {td.address}
                          </div>
                        )}
                      </div>

                      <div className="col-12 col-md-5 text-md-end">
                        <div style={{ fontSize: '12px', color: '#9ca3af' }}>
                          Passenger(s): {td.passengers}
                        </div>
                        <div style={{ fontSize: '12px', color: '#22c55e', marginTop: '4px' }}>
                          ✓ Specialist Confirmed
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          servicesBookings.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: '#12141a', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <Wrench size={48} color="#0066ff" style={{ margin: '0 auto 14px' }} />
              <h4 style={{ color: '#ffffff', fontWeight: '800' }}>No Workshop Bookings</h4>
              <p style={{ color: '#9ca3af', maxWidth: '400px', margin: '6px auto 20px' }}>
                Keep your car running in prime condition with our certified periodic maintenance services.
              </p>
              <Link to="/services" className="btn-carcraft-primary">
                Browse Services
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {servicesBookings.map((sb) => {
                const bBadge = getStatusBadge(sb.booking_status);
                const pBadge = getStatusBadge(sb.payment_status);
                return (
                  <div key={sb.id} className="carcraft-card p-4">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                      <span style={{ fontSize: '13px', color: '#38bdf8', fontWeight: '800' }}>
                        {sb.booking_id}
                      </span>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <span style={{
                          backgroundColor: pBadge.bg,
                          color: pBadge.color,
                          border: `1px solid ${pBadge.border}`,
                          padding: '3px 10px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: '700',
                          textTransform: 'uppercase',
                        }}>
                          {sb.payment_status}
                        </span>
                        <span style={{
                          backgroundColor: bBadge.bg,
                          color: bBadge.color,
                          border: `1px solid ${bBadge.border}`,
                          padding: '3px 10px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: '700',
                          textTransform: 'uppercase',
                        }}>
                          {sb.booking_status}
                        </span>
                      </div>
                    </div>

                    <div className="row g-3 align-items-center">
                      <div className="col-12 col-md-7">
                        <h4 style={{ fontSize: '19px', fontWeight: '800', color: '#ffffff', margin: 0 }}>
                          {sb.service_name}
                        </h4>
                        <div style={{ fontSize: '13px', color: '#9ca3af', marginTop: '6px' }}>
                          Vehicle: <strong style={{ color: '#ffffff' }}>{sb.vehicle_model}</strong> ({sb.vehicle_number})
                        </div>
                        <div style={{ display: 'flex', gap: '14px', marginTop: '6px', fontSize: '13px', color: '#9ca3af' }}>
                          <span>📅 {formatDate(sb.booking_date)}</span>
                          <span>🕒 {sb.booking_time}</span>
                        </div>
                      </div>

                      <div className="col-12 col-md-5 text-md-end">
                        <div style={{ fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase' }}>Amount Paid</div>
                        <div style={{ fontSize: '20px', fontWeight: '900', color: '#38bdf8' }}>
                          {formatINR(sb.amount)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        )}
      </div>
    </div>
  );
}
