import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { vehicleService } from '../services/vehicleService';
import { orderService } from '../services/orderService';
import { appointmentService } from '../services/appointmentService';
import { paymentService } from '../services/paymentService';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/formatters';
import { getAccurateVehicleImage } from '../data/automotiveAssets';
import { 
  Fuel, 
  Gauge, 
  Calendar, 
  Users, 
  Zap, 
  Check, 
  ShieldCheck, 
  Car, 
  Phone, 
  CheckCircle2, 
  AlertCircle,
  X,
  CreditCard
} from 'lucide-react';

export default function VehicleDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 3-View and Color state
  const [activeView, setActiveView] = useState('front'); // 'front' | 'side' | 'rear'
  const [selectedColor, setSelectedColor] = useState(null); // color object { id, name, hex_code }

  // Modals state
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [showTestDriveModal, setShowTestDriveModal] = useState(false);
  const [purchaseSuccess, setPurchaseSuccess] = useState(null);
  const [testDriveSuccess, setTestDriveSuccess] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState(null);

  // Purchase Form
  const [deliveryName, setDeliveryName] = useState('');
  const [deliveryPhone, setDeliveryPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');

  // Test Drive Form
  const [tdName, setTdName] = useState('');
  const [tdPhone, setTdPhone] = useState('');
  const [tdEmail, setTdEmail] = useState('');
  const [tdDate, setTdDate] = useState('');
  const [tdTime, setTdTime] = useState('11:00 AM');
  const [tdLocation, setTdLocation] = useState('Showroom');
  const [tdAddress, setTdAddress] = useState('');
  const [tdPassengers, setTdPassengers] = useState(1);
  const [tdNotes, setTdNotes] = useState('');

  useEffect(() => {
    const fetchVehicle = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await vehicleService.getVehicleById(id);
        setVehicle(data);

        // Initialize default selected color
        if (data.colors && data.colors.length > 0) {
          setSelectedColor(data.colors[0]);
        }
      } catch (err) {
        console.error("Error fetching vehicle details:", err);
        setError("Failed to load vehicle specifications.");
      } finally {
        setLoading(false);
      }
    };
    fetchVehicle();
  }, [id]);

  useEffect(() => {
    if (user) {
      setDeliveryName(user.name || `${user.first_name || ''} ${user.last_name || ''}`.trim());
      setDeliveryPhone(user.phone || '');
      setDeliveryAddress(user.address || '');
      setCity(user.city || '');

      setTdName(user.name || `${user.first_name || ''} ${user.last_name || ''}`.trim());
      setTdPhone(user.phone || '');
      setTdEmail(user.email || '');
    }
  }, [user]);

  // Determine which image to show based on selected view and selected color
  // Always resolves to the SAME vehicle!
  const getActiveImage = () => {
    if (!vehicle) return '';

    // First check verified model-specific catalog for this exact vehicle, angle and color
    const accurateImg = getAccurateVehicleImage(vehicle, activeView, selectedColor?.name);
    if (accurateImg) {
      return accurateImg;
    }

    return vehicle.primary_image || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80';
  };

  // Handle Purchase submission and Razorpay payment flow
  const handlePurchaseSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/vehicles/${id}` } } });
      return;
    }

    try {
      setActionLoading(true);
      setActionError(null);

      // 1. Create order record on Django
      const orderPayload = {
        vehicle: vehicle.id,
        order_type: 'vehicle',
        amount: vehicle.price,
        selected_color: selectedColor?.name || 'Default',
        delivery_name: deliveryName,
        delivery_phone: deliveryPhone,
        delivery_address: deliveryAddress,
        city: city,
        pincode: pincode,
      };

      const createdOrder = await orderService.createOrder(orderPayload);

      // 2. Open Razorpay Checkout & Process Payment
      await paymentService.processPayment({
        amount: vehicle.price,
        type: 'order',
        referenceId: createdOrder.id,
        itemTitle: `${vehicle.year} ${vehicle.brand} ${vehicle.model}`,
        user,
        onSuccess: (verifyRes) => {
          setActionLoading(false);
          setPurchaseSuccess(createdOrder);
        },
        onError: (err) => {
          setActionLoading(false);
          setActionError(err.message || "Payment could not be completed.");
        }
      });
    } catch (err) {
      console.error("Purchase error:", err);
      setActionLoading(false);
      setActionError(err.response?.data?.detail || "Failed to initiate vehicle order.");
    }
  };

  // Handle Test Drive Booking
  const handleTestDriveSubmit = async (e) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      setActionError(null);

      const payload = {
        vehicle: vehicle.id,
        customer_name: tdName,
        customer_phone: tdPhone,
        customer_email: tdEmail,
        preferred_date: tdDate,
        preferred_time: tdTime,
        location_type: tdLocation,
        address: tdAddress,
        passengers: parseInt(tdPassengers, 10),
        notes: tdNotes,
      };

      const res = await appointmentService.bookTestDrive(payload);
      setActionLoading(false);
      setTestDriveSuccess(res);
    } catch (err) {
      console.error("Test drive booking error:", err);
      setActionLoading(false);
      setActionError(err.response?.data?.detail || "Unable to schedule test drive.");
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#030712' }}>
        <div className="text-center">
          <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }} />
          <p style={{ marginTop: '16px', color: '#94a3b8' }}>Loading Vehicle Specifications & 3-Angle Views...</p>
        </div>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div style={{ minHeight: '70vh', padding: '80px 24px', textAlign: 'center', backgroundColor: '#030712' }}>
        <h2 style={{ color: '#38bdf8' }}>Vehicle Not Found</h2>
        <p style={{ color: '#94a3b8', marginBottom: '24px' }}>{error || "The requested vehicle could not be loaded."}</p>
        <Link to="/vehicles" className="btn-carcraft-primary">Back to Inventory</Link>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: '#030712', color: '#f8fafc', minHeight: '100vh', padding: '30px 24px 80px' }}>
      <div style={{ maxWidth: '1320px', margin: '0 auto' }}>
        {/* Breadcrumb Navigation */}
        <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '20px' }}>
          <Link to="/" style={{ color: '#94a3b8' }}>Home</Link> &nbsp;/&nbsp;
          <Link to="/vehicles" style={{ color: '#94a3b8' }}>Vehicles</Link> &nbsp;/&nbsp;
          <span style={{ color: '#38bdf8', fontWeight: '600' }}>{vehicle.brand} {vehicle.model}</span>
        </div>

        <div className="row g-4">
          {/* LEFT COLUMN: 3-VIEW AND COLOR INTERACTION VIEWER */}
          <div className="col-12 col-lg-7">
            <div style={{
              backgroundColor: '#0a1120',
              borderRadius: '16px',
              border: '1px solid rgba(56, 189, 248, 0.15)',
              overflow: 'hidden',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.6)',
            }}>
              {/* Primary Viewport */}
              <div style={{
                position: 'relative',
                height: '420px',
                backgroundColor: '#040812',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}>
                <img
                  src={getActiveImage()}
                  alt={`${vehicle.brand} ${vehicle.model} ${activeView} view`}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transition: 'all 0.3s ease',
                  }}
                />

                {/* Perspective Badge */}
                <div style={{
                  position: 'absolute',
                  top: '16px',
                  left: '16px',
                  backgroundColor: 'rgba(5, 11, 20, 0.9)',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  color: '#ffffff',
                  padding: '5px 12px',
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontWeight: '800',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                }}>
                  {activeView} VIEW • {selectedColor?.name || 'Standard'}
                </div>

                {/* Stock Status Badge */}
                <div style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  backgroundColor: vehicle.stock_status === 'In Stock' ? 'rgba(34, 197, 94, 0.9)' : '#0066ff',
                  color: '#ffffff',
                  padding: '5px 12px',
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontWeight: '800',
                  textTransform: 'uppercase',
                }}>
                  {vehicle.stock_status}
                </div>
              </div>

              {/* 3-ANGLE VIEW CONTROLS & COLOR PICKER */}
              <div style={{ padding: '24px', backgroundColor: '#0f1a2e', borderTop: '1px solid rgba(56, 189, 248, 0.1)' }}>
                {/* 1. 3-View Switcher Buttons */}
                <div style={{ marginBottom: '20px' }}>
                  <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>
                    Select Camera Angle:
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    {['front', 'side', 'rear'].map((vType) => (
                      <button
                        key={vType}
                        onClick={() => setActiveView(vType)}
                        style={{
                          flex: 1,
                          padding: '10px 16px',
                          borderRadius: '8px',
                          border: activeView === vType ? '2px solid #0066ff' : '1px solid rgba(56, 189, 248, 0.2)',
                          backgroundColor: activeView === vType ? 'rgba(0, 102, 255, 0.25)' : 'rgba(255, 255, 255, 0.04)',
                          color: activeView === vType ? '#38bdf8' : '#94a3b8',
                          fontWeight: activeView === vType ? '800' : '600',
                          fontSize: '13px',
                          textTransform: 'uppercase',
                          letterSpacing: '1px',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          boxShadow: activeView === vType ? '0 0 14px rgba(0, 102, 255, 0.4)' : 'none',
                        }}
                      >
                        [ {vType.toUpperCase()} ]
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Color Switcher */}
                {vehicle.colors && vehicle.colors.length > 0 && (
                  <div>
                    <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>
                      Available Exterior Colors: <span style={{ color: '#38bdf8' }}>{selectedColor?.name}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                      {vehicle.colors.map((colorObj) => {
                        const isSelected = selectedColor?.id === colorObj.id;
                        return (
                          <button
                            key={colorObj.id}
                            onClick={() => setSelectedColor(colorObj)}
                            style={{
                              width: '36px',
                              height: '36px',
                              borderRadius: '50%',
                              backgroundColor: colorObj.hex_code,
                              border: isSelected ? '3px solid #38bdf8' : '2px solid rgba(255, 255, 255, 0.3)',
                              boxShadow: isSelected ? '0 0 16px rgba(0, 102, 255, 0.9)' : 'none',
                              cursor: 'pointer',
                              transform: isSelected ? 'scale(1.15)' : 'scale(1)',
                              transition: 'all 0.2s ease',
                              position: 'relative',
                            }}
                            title={colorObj.name}
                          >
                            {isSelected && (
                              <span style={{
                                position: 'absolute',
                                inset: 0,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: colorObj.hex_code === '#F8FAFC' || colorObj.hex_code === '#ffffff' ? '#000' : '#fff',
                              }}>
                                <Check size={16} strokeWidth={3} />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Vehicle Overview / Description */}
            <div style={{
              backgroundColor: '#0a1120',
              borderRadius: '16px',
              border: '1px solid rgba(56, 189, 248, 0.15)',
              padding: '28px',
              marginTop: '28px',
            }}>
              <h4 style={{ fontSize: '20px', fontWeight: '800', color: '#ffffff', marginBottom: '14px' }}>
                Vehicle Overview
              </h4>
              <p style={{ color: '#cbd5e1', lineHeight: 1.7, fontSize: '15px' }}>
                {vehicle.description}
              </p>

              {/* Key Features Bullet List */}
              {vehicle.features && vehicle.features.length > 0 && (
                <div style={{ marginTop: '24px' }}>
                  <h5 style={{ fontSize: '16px', fontWeight: '700', color: '#ffffff', marginBottom: '12px' }}>
                    Key Features & Inclusions
                  </h5>
                  <div className="row g-2">
                    {vehicle.features.map((feat, idx) => (
                      <div key={idx} className="col-12 col-sm-6">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#94a3b8', fontSize: '14px' }}>
                          <CheckCircle2 size={16} color="#38bdf8" />
                          <span>{feat}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: PRICING, SPECS AND ACTIONS */}
          <div className="col-12 col-lg-5">
            <div style={{
              backgroundColor: '#0a1120',
              borderRadius: '16px',
              border: '1px solid rgba(56, 189, 248, 0.15)',
              padding: '30px',
              position: 'sticky',
              top: '90px',
            }}>
              <div style={{ fontSize: '13px', color: '#38bdf8', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' }}>
                {vehicle.brand} • {vehicle.body_type}
              </div>

              <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#ffffff', margin: '6px 0 2px' }}>
                {vehicle.model}
              </h1>

              <div style={{ fontSize: '15px', color: '#94a3b8', marginBottom: '16px' }}>
                {vehicle.variant}
              </div>

              {/* Price in INR */}
              <div style={{
                backgroundColor: 'rgba(0, 102, 255, 0.1)',
                border: '1px solid rgba(56, 189, 248, 0.25)',
                borderRadius: '12px',
                padding: '16px 20px',
                marginBottom: '24px',
              }}>
                <div style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '600' }}>
                  Ex-Showroom Price (INR)
                </div>
                <div style={{ fontSize: '32px', fontWeight: '900', color: '#ffffff' }}>
                  {formatINR(vehicle.price)}
                </div>
                <div style={{ fontSize: '11px', color: '#38bdf8', marginTop: '4px' }}>
                  ✓ Transparent Pricing • Zero Documentation Surcharge
                </div>
              </div>

              {/* Technical Specifications Grid */}
              <div style={{ marginBottom: '28px' }}>
                <h5 style={{ fontSize: '14px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '14px' }}>
                  Specifications
                </h5>
                <div className="row g-2">
                  <div className="col-6">
                    <div style={{ backgroundColor: '#0f1a2e', padding: '12px', borderRadius: '8px', border: '1px solid rgba(56, 189, 248, 0.1)' }}>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>Model Year</div>
                      <div style={{ fontSize: '15px', fontWeight: '700', color: '#fff' }}>Year: {vehicle.year}</div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div style={{ backgroundColor: '#0f1a2e', padding: '12px', borderRadius: '8px', border: '1px solid rgba(56, 189, 248, 0.1)' }}>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>Fuel Type</div>
                      <div style={{ fontSize: '15px', fontWeight: '700', color: '#fff' }}>{vehicle.fuel_type}</div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div style={{ backgroundColor: '#0f1a2e', padding: '12px', borderRadius: '8px', border: '1px solid rgba(56, 189, 248, 0.1)' }}>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>Transmission</div>
                      <div style={{ fontSize: '15px', fontWeight: '700', color: '#fff' }}>{vehicle.transmission}</div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div style={{ backgroundColor: '#0f1a2e', padding: '12px', borderRadius: '8px', border: '1px solid rgba(56, 189, 248, 0.1)' }}>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>Mileage / Range</div>
                      <div style={{ fontSize: '15px', fontWeight: '700', color: '#fff' }}>{vehicle.mileage}</div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div style={{ backgroundColor: '#0f1a2e', padding: '12px', borderRadius: '8px', border: '1px solid rgba(56, 189, 248, 0.1)' }}>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>Engine Output</div>
                      <div style={{ fontSize: '14px', fontWeight: '700', color: '#fff' }}>{vehicle.engine}</div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div style={{ backgroundColor: '#0f1a2e', padding: '12px', borderRadius: '8px', border: '1px solid rgba(56, 189, 248, 0.1)' }}>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>Seating Capacity</div>
                      <div style={{ fontSize: '15px', fontWeight: '700', color: '#fff' }}>{vehicle.seating_capacity} Seater</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <button
                  onClick={() => setShowPurchaseModal(true)}
                  disabled={vehicle.stock_status === 'Sold'}
                  className="btn-carcraft-primary"
                  style={{
                    padding: '14px',
                    fontSize: '16px',
                    fontWeight: '800',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    opacity: vehicle.stock_status === 'Sold' ? 0.5 : 1,
                  }}
                >
                  <CreditCard size={18} /> {vehicle.stock_status === 'Sold' ? 'Vehicle Sold' : 'Book / Buy Now'}
                </button>

                <button
                  onClick={() => setShowTestDriveModal(true)}
                  className="btn-carcraft-outline"
                  style={{
                    padding: '12px',
                    fontSize: '14px',
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                >
                  <Calendar size={18} color="#38bdf8" /> Book At-Home Test Drive
                </button>
              </div>

              {/* Support footnote */}
              <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '12px', color: '#94a3b8' }}>
                Have questions? Call CarCraft Concierge at <strong style={{ color: '#fff' }}>+91 1800 200 4567</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= PURCHASE / BOOKING MODAL (RAZORPAY) ================= */}
      {showPurchaseModal && (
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
            maxWidth: '540px',
            padding: '30px',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 10px 40px rgba(0,0,0,0.8)',
          }}>
            {purchaseSuccess ? (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <CheckCircle2 size={60} color="#38bdf8" style={{ margin: '0 auto 16px' }} />
                <h3 style={{ color: '#fff', fontWeight: '800' }}>Vehicle Booking Confirmed!</h3>
                <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '8px' }}>
                  Thank you! Your order has been placed and payment has been verified on the CarCraft backend.
                </p>
                <div style={{
                  backgroundColor: '#0f1a2e',
                  borderRadius: '10px',
                  padding: '16px',
                  margin: '20px 0',
                  textAlign: 'left',
                  border: '1px solid rgba(56, 189, 248, 0.2)',
                }}>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>Order Number:</div>
                  <div style={{ fontSize: '16px', fontWeight: '800', color: '#38bdf8' }}>{purchaseSuccess.order_number}</div>
                  <div style={{ fontSize: '13px', color: '#fff', marginTop: '6px' }}>{vehicle.brand} {vehicle.model} ({selectedColor?.name})</div>
                  <div style={{ fontSize: '13px', color: '#4ade80', marginTop: '4px' }}>Amount Paid: {formatINR(vehicle.price)}</div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <Link to="/my-orders" className="btn-carcraft-primary flex-fill text-center">
                    View My Orders
                  </Link>
                  <button onClick={() => { setShowPurchaseModal(false); setPurchaseSuccess(null); }} className="btn-carcraft-outline flex-fill">
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <div>
                    <h4 style={{ color: '#fff', fontWeight: '800', margin: 0 }}>Vehicle Purchase Checkout</h4>
                    <p style={{ color: '#94a3b8', fontSize: '13px', margin: '4px 0 0' }}>Immediate Razorpay payment confirmation</p>
                  </div>
                  <button onClick={() => setShowPurchaseModal(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                    <X size={20} />
                  </button>
                </div>

                {actionError && (
                  <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#fca5a5', padding: '10px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px' }}>
                    {actionError}
                  </div>
                )}

                {/* Order Summary Snapshot */}
                <div style={{ backgroundColor: '#0f1a2e', borderRadius: '10px', padding: '14px 18px', marginBottom: '20px', border: '1px solid rgba(56, 189, 248, 0.15)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                    <span style={{ color: '#fff', fontWeight: '700' }}>{vehicle.brand} {vehicle.model}</span>
                    <span style={{ color: '#38bdf8', fontWeight: '800' }}>{formatINR(vehicle.price)}</span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                    Selected Color: <strong>{selectedColor?.name || 'Standard'}</strong> • Year: {vehicle.year}
                  </div>
                </div>

                <form onSubmit={handlePurchaseSubmit}>
                  <div className="mb-3">
                    <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>Customer Name *</label>
                    <input
                      type="text"
                      required
                      value={deliveryName}
                      onChange={(e) => setDeliveryName(e.target.value)}
                      style={{ width: '100%', backgroundColor: '#0f1a2e', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '14px' }}
                    />
                  </div>

                  <div className="mb-3">
                    <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>Phone Number *</label>
                    <input
                      type="tel"
                      required
                      value={deliveryPhone}
                      onChange={(e) => setDeliveryPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      style={{ width: '100%', backgroundColor: '#0f1a2e', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '14px' }}
                    />
                  </div>

                  <div className="mb-3">
                    <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>Delivery / Registration Address *</label>
                    <textarea
                      required
                      rows={2}
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      style={{ width: '100%', backgroundColor: '#0f1a2e', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '14px' }}
                    />
                  </div>

                  <div className="row g-2 mb-4">
                    <div className="col-6">
                      <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>City *</label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Mumbai / Delhi"
                        style={{ width: '100%', backgroundColor: '#0f1a2e', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '14px' }}
                      />
                    </div>
                    <div className="col-6">
                      <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>PIN Code *</label>
                      <input
                        type="text"
                        required
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        placeholder="400050"
                        style={{ width: '100%', backgroundColor: '#0f1a2e', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '14px' }}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="btn-carcraft-primary w-100"
                    style={{ padding: '12px', fontSize: '15px' }}
                  >
                    {actionLoading ? 'Processing Razorpay Order...' : `Pay ${formatINR(vehicle.price)} & Confirm Order`}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= TEST DRIVE BOOKING MODAL ================= */}
      {showTestDriveModal && (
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
            maxWidth: '540px',
            padding: '30px',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 10px 40px rgba(0,0,0,0.8)',
          }}>
            {testDriveSuccess ? (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <CheckCircle2 size={60} color="#38bdf8" style={{ margin: '0 auto 16px' }} />
                <h3 style={{ color: '#fff', fontWeight: '800' }}>Test Drive Booked!</h3>
                <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '8px' }}>
                  Your appointment ID is <strong style={{ color: '#38bdf8' }}>{testDriveSuccess.appointment_id}</strong>.
                  Our dealership specialist will contact you with test vehicle dispatch details.
                </p>
                <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                  <Link to="/my-appointments" className="btn-carcraft-primary flex-fill text-center">
                    View Appointments
                  </Link>
                  <button onClick={() => { setShowTestDriveModal(false); setTestDriveSuccess(null); }} className="btn-carcraft-outline flex-fill">
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <div>
                    <h4 style={{ color: '#fff', fontWeight: '800', margin: 0 }}>Schedule Test Drive</h4>
                    <p style={{ color: '#94a3b8', fontSize: '13px', margin: '4px 0 0' }}>Experience the {vehicle.brand} {vehicle.model}</p>
                  </div>
                  <button onClick={() => setShowTestDriveModal(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                    <X size={20} />
                  </button>
                </div>

                {actionError && (
                  <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#fca5a5', padding: '10px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px' }}>
                    {actionError}
                  </div>
                )}

                <form onSubmit={handleTestDriveSubmit}>
                  <div className="row g-2 mb-3">
                    <div className="col-12 col-sm-6">
                      <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>Your Name *</label>
                      <input
                        type="text"
                        required
                        value={tdName}
                        onChange={(e) => setTdName(e.target.value)}
                        style={{ width: '100%', backgroundColor: '#0f1a2e', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '14px' }}
                      />
                    </div>
                    <div className="col-12 col-sm-6">
                      <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>Phone Number *</label>
                      <input
                        type="tel"
                        required
                        value={tdPhone}
                        onChange={(e) => setTdPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        style={{ width: '100%', backgroundColor: '#0f1a2e', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '14px' }}
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>Email Address *</label>
                    <input
                      type="email"
                      required
                      value={tdEmail}
                      onChange={(e) => setTdEmail(e.target.value)}
                      style={{ width: '100%', backgroundColor: '#0f1a2e', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '14px' }}
                    />
                  </div>

                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>Preferred Date *</label>
                      <input
                        type="date"
                        required
                        min={new Date().toISOString().split('T')[0]}
                        value={tdDate}
                        onChange={(e) => setTdDate(e.target.value)}
                        style={{ width: '100%', backgroundColor: '#0f1a2e', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '13px' }}
                      />
                    </div>
                    <div className="col-6">
                      <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>Preferred Slot *</label>
                      <select
                        value={tdTime}
                        onChange={(e) => setTdTime(e.target.value)}
                        style={{ width: '100%', backgroundColor: '#0f1a2e', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '13px' }}
                      >
                        <option value="10:00 AM">10:00 AM</option>
                        <option value="11:30 AM">11:30 AM</option>
                        <option value="02:00 PM">02:00 PM</option>
                        <option value="04:00 PM">04:00 PM</option>
                        <option value="05:30 PM">05:30 PM</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>Test Drive Location *</label>
                    <select
                      value={tdLocation}
                      onChange={(e) => setTdLocation(e.target.value)}
                      style={{ width: '100%', backgroundColor: '#0f1a2e', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '14px' }}
                    >
                      <option value="Showroom">Showroom Visit (CarCraft Experience Hub)</option>
                      <option value="Home">At-Home Test Drive (Delivered to doorstep)</option>
                    </select>
                  </div>

                  {tdLocation === 'Home' && (
                    <div className="mb-3">
                      <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>Doorstep Address *</label>
                      <textarea
                        required
                        rows={2}
                        value={tdAddress}
                        onChange={(e) => setTdAddress(e.target.value)}
                        placeholder="Street address, building, city"
                        style={{ width: '100%', backgroundColor: '#0f1a2e', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '14px' }}
                      />
                    </div>
                  )}

                  <div className="mb-4">
                    <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>Additional Notes</label>
                    <input
                      type="text"
                      value={tdNotes}
                      onChange={(e) => setTdNotes(e.target.value)}
                      placeholder="e.g. Interested in exchange valuation"
                      style={{ width: '100%', backgroundColor: '#0f1a2e', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '14px' }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="btn-carcraft-primary w-100"
                    style={{ padding: '12px', fontSize: '15px' }}
                  >
                    {actionLoading ? 'Scheduling...' : 'Confirm Test Drive Appointment'}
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
