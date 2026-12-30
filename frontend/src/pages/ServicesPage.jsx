import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { serviceService } from '../services/serviceService';
import { paymentService } from '../services/paymentService';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/formatters';
import { getServiceImage } from '../data/automotiveAssets';
import { 
  Wrench, 
  Clock, 
  ShieldCheck, 
  CheckCircle2, 
  CreditCard, 
  X, 
  Calendar 
} from 'lucide-react';

export default function ServicesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Booking Modal State
  const [selectedService, setSelectedService] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState(null);

  // Form Fields
  const [vehicleModel, setVehicleModel] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('10:00 AM');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await serviceService.getServices();
      setServices(data);
    } catch (err) {
      console.error("Error fetching services:", err);
      setError("Unable to load service packages from backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenBooking = (srv) => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: '/services' } } });
      return;
    }
    setSelectedService(srv);
    setBookingSuccess(null);
    setBookingError(null);
    setShowBookingModal(true);
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!selectedService || !user) return;

    try {
      setBookingLoading(true);
      setBookingError(null);

      // 1. Create booking record on backend
      const bookingPayload = {
        service: selectedService.id,
        vehicle_model: vehicleModel,
        vehicle_number: vehicleNumber,
        booking_date: bookingDate,
        booking_time: bookingTime,
        amount: selectedService.price,
        notes: notes,
      };

      const createdBooking = await serviceService.createBooking(bookingPayload);

      // 2. Open Razorpay Checkout & Process Immediate Payment
      await paymentService.processPayment({
        amount: selectedService.price,
        type: 'service_booking',
        referenceId: createdBooking.id,
        itemTitle: `Service: ${selectedService.name}`,
        user,
        onSuccess: (verifyRes) => {
          setBookingLoading(false);
          setBookingSuccess(createdBooking);
        },
        onError: (err) => {
          setBookingLoading(false);
          setBookingError(err.message || "Payment verification failed.");
        }
      });
    } catch (err) {
      console.error("Service booking error:", err);
      setBookingLoading(false);
      setBookingError(err.response?.data?.detail || "Unable to initiate service booking.");
    }
  };

  return (
    <div style={{ backgroundColor: '#030712', color: '#f8fafc', minHeight: '100vh', padding: '40px 24px 80px' }}>
      <div style={{ maxWidth: '1320px', margin: '0 auto' }}>
        {/* Page Header */}
        <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 48px' }}>
          <div style={{ color: '#38bdf8', fontSize: '13px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>
            CarCraft Certified Workshop
          </div>
          <h1 style={{ fontSize: '38px', fontWeight: '900', color: '#ffffff', marginBottom: '14px' }}>
            Precision Automotive Services
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '16px', lineHeight: 1.6 }}>
            Transparent fixed pricing, genuine OEM replacement parts, computerized diagnostics, 
            and immediate online booking confirmation.
          </p>
        </div>

        {/* Services Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }} />
            <p style={{ marginTop: '16px', color: '#94a3b8' }}>Loading Workshop Services from API...</p>
          </div>
        ) : error ? (
          <div style={{
            textAlign: 'center',
            padding: '50px',
            backgroundColor: '#0a1120',
            borderRadius: '12px',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            maxWidth: '600px',
            margin: '0 auto',
          }}>
            <p style={{ color: '#38bdf8' }}>{error}</p>
            <button onClick={fetchServices} className="btn-carcraft-primary">Retry</button>
          </div>
        ) : (
          <div className="row g-4">
            {services.map((srv) => {
              const photo = getServiceImage(srv.name);
              return (
                <div key={srv.id} className="col-12 col-md-6 col-lg-4">
                  <div className="carcraft-card h-100 d-flex flex-column" style={{ overflow: 'hidden' }}>
                    {/* Realistic Automotive Photography Header */}
                    <div style={{ position: 'relative', height: '180px', overflow: 'hidden', backgroundColor: '#070d18' }}>
                      <img
                        src={photo}
                        alt={srv.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <div style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(10,17,32,0.95) 100%)',
                      }} />
                      <div style={{
                        position: 'absolute',
                        top: '14px',
                        right: '14px',
                        backgroundColor: 'rgba(10, 17, 32, 0.9)',
                        color: '#ffffff',
                        border: '1px solid rgba(56, 189, 248, 0.25)',
                        padding: '4px 10px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: '700',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                      }}>
                        <Clock size={13} color="#38bdf8" /> {srv.duration || '2 Hours'}
                      </div>
                      <div style={{
                        position: 'absolute',
                        bottom: '12px',
                        left: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}>
                        <div style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '6px',
                          backgroundColor: 'rgba(0, 102, 255, 0.85)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}>
                          <Wrench size={16} color="#ffffff" />
                        </div>
                        <span style={{ fontSize: '11px', color: '#38bdf8', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                          OEM Certified
                        </span>
                      </div>
                    </div>

                    <div style={{ padding: '22px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                      <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#ffffff', marginBottom: '10px' }}>
                        {srv.name}
                      </h3>

                      <p style={{ color: '#94a3b8', fontSize: '14px', lineHeight: 1.6, flex: 1, marginBottom: '20px' }}>
                        {srv.description}
                      </p>

                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingTop: '16px',
                        borderTop: '1px solid rgba(56, 189, 248, 0.1)',
                        marginTop: 'auto',
                      }}>
                        <div>
                          <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase' }}>Package Price</div>
                          <div style={{ fontSize: '22px', fontWeight: '900', color: '#38bdf8' }}>
                            {formatINR(srv.price)}
                          </div>
                        </div>
                        <button
                          onClick={() => handleOpenBooking(srv)}
                          className="btn-carcraft-primary"
                          style={{ padding: '8px 20px', fontSize: '13px' }}
                        >
                          Book Service
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ================= SERVICE BOOKING MODAL (RAZORPAY) ================= */}
      {showBookingModal && selectedService && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.85)',
          backdropFilter: 'blur(8px)',
          zIndex: 2000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
        }}>
          <div style={{
            backgroundColor: '#0a1120',
            border: '1px solid rgba(56, 189, 248, 0.25)',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '520px',
            padding: '30px',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 10px 40px rgba(0,0,0,0.8)',
          }}>
            {bookingSuccess ? (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <CheckCircle2 size={60} color="#38bdf8" style={{ margin: '0 auto 16px' }} />
                <h3 style={{ color: '#fff', fontWeight: '800' }}>Service Confirmed & Paid!</h3>
                <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '8px' }}>
                  Booking reference: <strong style={{ color: '#38bdf8' }}>{bookingSuccess.booking_id}</strong>
                </p>
                <div style={{
                  backgroundColor: '#0f1a2e',
                  borderRadius: '10px',
                  padding: '16px',
                  margin: '20px 0',
                  textAlign: 'left',
                  border: '1px solid rgba(56, 189, 248, 0.2)',
                }}>
                  <div style={{ fontSize: '14px', fontWeight: '700', color: '#fff' }}>{selectedService.name}</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>Date: {bookingDate} at {bookingTime}</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>Vehicle: {vehicleModel} ({vehicleNumber})</div>
                  <div style={{ fontSize: '13px', color: '#4ade80', marginTop: '6px', fontWeight: '700' }}>
                    Payment Received: {formatINR(selectedService.price)}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <Link to="/my-appointments" className="btn-carcraft-primary flex-fill text-center">
                    View Appointments
                  </Link>
                  <button onClick={() => { setShowBookingModal(false); setBookingSuccess(null); }} className="btn-carcraft-outline flex-fill">
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <div>
                    <h4 style={{ color: '#fff', fontWeight: '800', margin: 0 }}>Book Workshop Service</h4>
                    <p style={{ color: '#94a3b8', fontSize: '13px', margin: '4px 0 0' }}>{selectedService.name}</p>
                  </div>
                  <button onClick={() => setShowBookingModal(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                    <X size={20} />
                  </button>
                </div>

                {bookingError && (
                  <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#fca5a5', padding: '10px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px' }}>
                    {bookingError}
                  </div>
                )}

                <div style={{ backgroundColor: '#0f1a2e', borderRadius: '10px', padding: '12px 16px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid rgba(56, 189, 248, 0.15)' }}>
                  <span style={{ fontSize: '13px', color: '#94a3b8' }}>Amount to Pay:</span>
                  <span style={{ fontSize: '18px', fontWeight: '900', color: '#38bdf8' }}>{formatINR(selectedService.price)}</span>
                </div>

                <form onSubmit={handleBookingSubmit}>
                  <div className="mb-3">
                    <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>Vehicle Make & Model *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Hyundai Creta 2024 / Tata Harrier"
                      value={vehicleModel}
                      onChange={(e) => setVehicleModel(e.target.value)}
                      style={{ width: '100%', backgroundColor: '#0f1a2e', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '14px' }}
                    />
                  </div>

                  <div className="mb-3">
                    <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>Vehicle Registration Number *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. MH 02 CZ 1234"
                      value={vehicleNumber}
                      onChange={(e) => setVehicleNumber(e.target.value)}
                      style={{ width: '100%', backgroundColor: '#0f1a2e', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '14px' }}
                    />
                  </div>

                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>Booking Date *</label>
                      <input
                        type="date"
                        required
                        min={new Date().toISOString().split('T')[0]}
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        style={{ width: '100%', backgroundColor: '#0f1a2e', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '13px' }}
                      />
                    </div>
                    <div className="col-6">
                      <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>Time Slot *</label>
                      <select
                        value={bookingTime}
                        onChange={(e) => setBookingTime(e.target.value)}
                        style={{ width: '100%', backgroundColor: '#0f1a2e', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '13px' }}
                      >
                        <option value="09:30 AM">09:30 AM</option>
                        <option value="11:00 AM">11:00 AM</option>
                        <option value="01:30 PM">01:30 PM</option>
                        <option value="03:30 PM">03:30 PM</option>
                        <option value="05:00 PM">05:00 PM</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>Service Instructions / Symptoms</label>
                    <input
                      type="text"
                      placeholder="e.g. Mild squeaking from front brakes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      style={{ width: '100%', backgroundColor: '#0f1a2e', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '14px' }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={bookingLoading}
                    className="btn-carcraft-primary w-100"
                    style={{ padding: '12px', fontSize: '15px' }}
                  >
                    {bookingLoading ? 'Processing Razorpay Order...' : `Pay ${formatINR(selectedService.price)} & Confirm Slot`}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
