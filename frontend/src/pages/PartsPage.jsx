import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { partService } from '../services/partService';
import { orderService } from '../services/orderService';
import { paymentService } from '../services/paymentService';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/formatters';
import { getPartImage } from '../data/automotiveAssets';
import { 
  Package, 
  Search, 
  CheckCircle2, 
  CreditCard, 
  X, 
  ShieldCheck, 
  RotateCcw 
} from 'lucide-react';

export default function PartsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  // Purchase Modal
  const [selectedPart, setSelectedPart] = useState(null);
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [deliveryName, setDeliveryName] = useState('');
  const [deliveryPhone, setDeliveryPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [buyLoading, setBuyLoading] = useState(false);
  const [buyError, setBuyError] = useState(null);
  const [buySuccess, setBuySuccess] = useState(null);

  const categories = [
    'Engine', 'Brakes', 'Suspension', 'Electrical', 'Tires', 'Accessories'
  ];

  useEffect(() => {
    fetchParts();
  }, [category]);

  useEffect(() => {
    if (user) {
      setDeliveryName(user.name || `${user.first_name || ''} ${user.last_name || ''}`.trim());
      setDeliveryPhone(user.phone || '');
      setDeliveryAddress(user.address || '');
      setCity(user.city || '');
    }
  }, [user]);

  const fetchParts = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {};
      if (search) params.search = search;
      if (category && category !== 'all') params.category = category;
      const data = await partService.getParts(params);
      setParts(data);
    } catch (err) {
      console.error("Error fetching parts:", err);
      setError("Unable to load spare parts catalogue.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchParts();
  };

  const handleOpenBuy = (part) => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: '/parts' } } });
      return;
    }
    setSelectedPart(part);
    setQuantity(1);
    setBuySuccess(null);
    setBuyError(null);
    setShowBuyModal(true);
  };

  const handleBuySubmit = async (e) => {
    e.preventDefault();
    if (!selectedPart || !user) return;

    try {
      setBuyLoading(true);
      setBuyError(null);

      const totalAmount = parseFloat(selectedPart.price) * quantity;

      // 1. Create order on backend
      const orderPayload = {
        part: selectedPart.id,
        order_type: 'part',
        quantity: quantity,
        amount: totalAmount,
        delivery_name: deliveryName,
        delivery_phone: deliveryPhone,
        delivery_address: deliveryAddress,
        city: city,
        pincode: pincode,
      };

      const createdOrder = await orderService.createOrder(orderPayload);

      // 2. Process Razorpay payment
      await paymentService.processPayment({
        amount: totalAmount,
        type: 'order',
        referenceId: createdOrder.id,
        itemTitle: `${selectedPart.name} (${quantity} unit)`,
        user,
        onSuccess: (verifyRes) => {
          setBuyLoading(false);
          setBuySuccess(createdOrder);
        },
        onError: (err) => {
          setBuyLoading(false);
          setBuyError(err.message || "Payment verification failed.");
        }
      });
    } catch (err) {
      console.error("Part purchase error:", err);
      setBuyLoading(false);
      setBuyError(err.response?.data?.detail || "Unable to process parts order.");
    }
  };

  return (
    <div style={{ backgroundColor: '#030712', color: '#f8fafc', minHeight: '100vh', padding: '40px 24px 80px' }}>
      <div style={{ maxWidth: '1320px', margin: '0 auto' }}>
        {/* Page Header */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ color: '#38bdf8', fontSize: '13px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' }}>
            OEM Certified Parts & Upgrades
          </div>
          <h1 style={{ fontSize: '36px', fontWeight: '900', color: '#ffffff', margin: '6px 0 10px' }}>
            Genuine Automotive Spare Parts
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '15px' }}>
            100% authentic performance parts, brake components, filtration systems, and custom accessories.
          </p>
        </div>

        {/* Filter Bar */}
        <div style={{
          backgroundColor: '#0a1120',
          border: '1px solid rgba(56, 189, 248, 0.15)',
          borderRadius: '12px',
          padding: '16px 20px',
          marginBottom: '32px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '16px',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          {/* Search Box */}
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px', minWidth: '300px', flex: 1 }}>
            <div style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#0f1a2e',
              borderRadius: '8px',
              padding: '8px 14px',
              border: '1px solid rgba(56, 189, 248, 0.2)',
            }}>
              <Search size={16} color="#94a3b8" style={{ marginRight: '8px' }} />
              <input
                type="text"
                placeholder="Search by part name, brand, part number..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  background: 'none',
                  border: 'none',
                  outline: 'none',
                  color: '#fff',
                  width: '100%',
                  fontSize: '13px',
                }}
              />
            </div>
            <button type="submit" className="btn-carcraft-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
              Search
            </button>
          </form>

          {/* Category Dropdown */}
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '700' }}>Category:</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{
                backgroundColor: '#0f1a2e',
                color: '#fff',
                border: '1px solid rgba(56, 189, 248, 0.2)',
                borderRadius: '8px',
                padding: '8px 14px',
                fontSize: '13px',
              }}
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Parts Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }} />
            <p style={{ marginTop: '16px', color: '#94a3b8' }}>Loading Spare Parts Inventory...</p>
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '40px', backgroundColor: '#0a1120', borderRadius: '12px', border: '1px solid rgba(56, 189, 248, 0.3)' }}>
            <p style={{ color: '#38bdf8' }}>{error}</p>
            <button onClick={fetchParts} className="btn-carcraft-primary">Retry</button>
          </div>
        ) : parts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: '#0a1120', borderRadius: '12px', border: '1px solid rgba(56, 189, 248, 0.15)' }}>
            <h4 style={{ color: '#fff' }}>No Parts Found</h4>
            <p style={{ color: '#94a3b8' }}>Try adjusting your search query or selecting a different category.</p>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '24px',
          }}>
            {parts.map((p) => {
              // Priority: Part's own verified image URL, or accurate keyword-matched product photography
              const partImg = p.image_url || getPartImage(p.category, p.name);
              return (
                <div key={p.id} className="carcraft-card d-flex flex-column" style={{ overflow: 'hidden' }}>
                  {/* High Quality Automotive Part Photography */}
                  <div style={{ height: '175px', position: 'relative', overflow: 'hidden', backgroundColor: '#070d18' }}>
                    <img
                      src={partImg}
                      alt={p.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(10,17,32,0.9) 100%)',
                    }} />
                    <div style={{ position: 'absolute', top: '12px', left: '12px' }}>
                      <span className="badge-blue">{p.category}</span>
                    </div>
                    <div style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      backgroundColor: 'rgba(10, 17, 32, 0.9)',
                      padding: '3px 8px',
                      borderRadius: '6px',
                      border: '1px solid rgba(56, 189, 248, 0.25)',
                      fontSize: '11px',
                      color: p.stock > 0 ? '#4ade80' : '#f87171',
                      fontWeight: '700',
                    }}>
                      {p.stock > 0 ? `${p.stock} in Stock` : 'Out of Stock'}
                    </div>
                  </div>

                  <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <h4 style={{ fontSize: '18px', fontWeight: '800', color: '#ffffff', marginBottom: '4px' }}>
                      {p.name}
                    </h4>

                    <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '8px' }}>
                      Brand: <strong style={{ color: '#ffffff' }}>{p.brand}</strong> &nbsp;•&nbsp; PN: {p.part_number}
                    </div>

                    <p style={{ color: '#94a3b8', fontSize: '13px', lineHeight: 1.5, flex: 1 }}>
                      {p.description}
                    </p>

                    <div style={{ fontSize: '12px', color: '#64748b', margin: '8px 0 16px' }}>
                      Fitment: {p.compatibility}
                    </div>

                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingTop: '16px',
                      borderTop: '1px solid rgba(56, 189, 248, 0.1)',
                      marginTop: 'auto',
                    }}>
                      <div style={{ fontSize: '20px', fontWeight: '900', color: '#38bdf8' }}>
                        {formatINR(p.price)}
                      </div>
                      <button
                        onClick={() => handleOpenBuy(p)}
                        disabled={p.stock <= 0}
                        className="btn-carcraft-primary"
                        style={{ padding: '8px 18px', fontSize: '13px' }}
                      >
                        Buy Now
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ================= BUY PART MODAL (RAZORPAY) ================= */}
      {showBuyModal && selectedPart && (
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
            maxWidth: '500px',
            padding: '30px',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 10px 40px rgba(0,0,0,0.8)',
          }}>
            {buySuccess ? (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <CheckCircle2 size={60} color="#38bdf8" style={{ margin: '0 auto 16px' }} />
                <h3 style={{ color: '#fff', fontWeight: '800' }}>Part Purchase Confirmed!</h3>
                <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '8px' }}>
                  Order: <strong style={{ color: '#38bdf8' }}>{buySuccess.order_number}</strong>.
                  Your genuine spare part will be dispatched to your address.
                </p>
                <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                  <Link to="/my-orders" className="btn-carcraft-primary flex-fill text-center">
                    View My Orders
                  </Link>
                  <button onClick={() => { setShowBuyModal(false); setBuySuccess(null); }} className="btn-carcraft-outline flex-fill">
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <div>
                    <h4 style={{ color: '#fff', fontWeight: '800', margin: 0 }}>Checkout Spare Part</h4>
                    <p style={{ color: '#94a3b8', fontSize: '13px', margin: '4px 0 0' }}>{selectedPart.name}</p>
                  </div>
                  <button onClick={() => setShowBuyModal(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                    <X size={20} />
                  </button>
                </div>

                {buyError && (
                  <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#fca5a5', padding: '10px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px' }}>
                    {buyError}
                  </div>
                )}

                <div style={{ backgroundColor: '#0f1a2e', borderRadius: '10px', padding: '14px 18px', marginBottom: '20px', border: '1px solid rgba(56, 189, 248, 0.15)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '14px', color: '#fff' }}>Unit Price:</span>
                    <span style={{ fontSize: '15px', fontWeight: '700', color: '#fff' }}>{formatINR(selectedPart.price)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                    <span style={{ fontSize: '14px', color: '#94a3b8' }}>Quantity:</span>
                    <input
                      type="number"
                      min={1}
                      max={selectedPart.stock}
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      style={{ width: '70px', backgroundColor: '#0a1120', color: '#fff', border: '1px solid rgba(56, 189, 248, 0.3)', borderRadius: '6px', padding: '4px 8px', textAlign: 'center' }}
                    />
                  </div>
                  <hr style={{ borderColor: 'rgba(56, 189, 248, 0.15)', margin: '12px 0' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '14px', fontWeight: '700', color: '#fff' }}>Total Amount:</span>
                    <span style={{ fontSize: '20px', fontWeight: '900', color: '#38bdf8' }}>
                      {formatINR(parseFloat(selectedPart.price) * quantity)}
                    </span>
                  </div>
                </div>

                <form onSubmit={handleBuySubmit}>
                  <div className="mb-3">
                    <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>Receiver Name *</label>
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
                      style={{ width: '100%', backgroundColor: '#0f1a2e', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '14px' }}
                    />
                  </div>

                  <div className="mb-3">
                    <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>Shipping Address *</label>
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
                        style={{ width: '100%', backgroundColor: '#0f1a2e', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '14px' }}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={buyLoading}
                    className="btn-carcraft-primary w-100"
                    style={{ padding: '12px', fontSize: '15px' }}
                  >
                    {buyLoading ? 'Processing Razorpay Payment...' : `Pay ${formatINR(parseFloat(selectedPart.price) * quantity)} & Buy`}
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
