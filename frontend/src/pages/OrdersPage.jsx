import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderService } from '../services/orderService';
import { formatINR, formatDateTime } from '../utils/formatters';
import { ShoppingBag, ArrowRight, CheckCircle2, Clock, Package } from 'lucide-react';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await orderService.getOrders();
      setOrders(data);
    } catch (err) {
      console.error("Error fetching orders:", err);
      setError("Unable to load orders history.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Confirmed':
      case 'Completed':
      case 'Paid':
        return { bg: 'rgba(34, 197, 94, 0.2)', border: 'rgba(34, 197, 94, 0.4)', color: '#4ade80' };
      case 'Processing':
        return { bg: 'rgba(56, 189, 248, 0.2)', border: 'rgba(56, 189, 248, 0.4)', color: '#38bdf8' };
      case 'Cancelled':
      case 'Failed':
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
            Customer History
          </div>
          <h1 style={{ fontSize: '36px', fontWeight: '900', color: '#ffffff', margin: '6px 0 10px' }}>
            My Purchases & Orders
          </h1>
          <p style={{ color: '#9ca3af', fontSize: '15px' }}>
            View your verified vehicle bookings and spare parts orders.
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div className="spinner-border" role="status" style={{ width: '3rem', height: '3rem', color: '#0066ff' }} />
            <p style={{ marginTop: '16px', color: '#9ca3af' }}>Loading orders history...</p>
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '40px', backgroundColor: '#12141a', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
            <p style={{ color: '#f87171' }}>{error}</p>
            <button onClick={fetchOrders} className="btn-carcraft-primary">Retry</button>
          </div>
        ) : orders.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '70px 20px',
            backgroundColor: '#12141a',
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
          }}>
            <ShoppingBag size={52} color="#0066ff" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ color: '#ffffff', fontWeight: '800' }}>No Orders Found</h3>
            <p style={{ color: '#9ca3af', maxWidth: '400px', margin: '8px auto 24px' }}>
              You haven't placed any vehicle bookings or spare part orders yet.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <Link to="/vehicles" className="btn-carcraft-primary">
                Browse Vehicles
              </Link>
              <Link to="/parts" className="btn-carcraft-outline">
                Browse Parts
              </Link>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {orders.map((ord) => {
              const orderBadge = getStatusBadge(ord.order_status);
              const payBadge = getStatusBadge(ord.payment_status);

              return (
                <div
                  key={ord.id}
                  style={{
                    backgroundColor: '#12141a',
                    borderRadius: '14px',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    padding: '24px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                  }}
                >
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '14px', paddingBottom: '12px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)' }}>
                    <div>
                      <span style={{ fontSize: '12px', color: '#9ca3af' }}>Order Number: </span>
                      <strong style={{ color: '#38bdf8', fontSize: '15px' }}>{ord.order_number}</strong>
                      <span style={{ color: '#6b7280', fontSize: '13px', marginLeft: '12px' }}>
                        📅 {formatDateTime(ord.created_at)}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <span style={{
                        backgroundColor: payBadge.bg,
                        color: payBadge.color,
                        border: `1px solid ${payBadge.border}`,
                        padding: '3px 10px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: '700',
                        textTransform: 'uppercase',
                      }}>
                        Payment: {ord.payment_status}
                      </span>
                      <span style={{
                        backgroundColor: orderBadge.bg,
                        color: orderBadge.color,
                        border: `1px solid ${orderBadge.border}`,
                        padding: '3px 10px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: '700',
                        textTransform: 'uppercase',
                      }}>
                        Status: {ord.order_status}
                      </span>
                    </div>
                  </div>

                  <div className="row g-3 align-items-center">
                    <div className="col-12 col-md-7">
                      <h4 style={{ fontSize: '18px', fontWeight: '800', color: '#ffffff', margin: 0 }}>
                        {ord.item_title}
                      </h4>
                      {ord.selected_color && (
                        <div style={{ fontSize: '13px', color: '#9ca3af', marginTop: '4px' }}>
                          Selected Color: <strong style={{ color: '#ffffff' }}>{ord.selected_color}</strong>
                        </div>
                      )}
                      <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
                        Ship to: {ord.delivery_name || 'Customer'} • {ord.delivery_address}, {ord.city} - {ord.pincode}
                      </div>
                    </div>

                    <div className="col-12 col-md-5 text-md-end">
                      <div style={{ fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase' }}>Total Paid (INR)</div>
                      <div style={{ fontSize: '22px', fontWeight: '900', color: '#ffffff' }}>
                        {formatINR(ord.amount)}
                      </div>
                      {ord.razorpay_payment_id && (
                        <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '2px' }}>
                          Ref: {ord.razorpay_payment_id}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
