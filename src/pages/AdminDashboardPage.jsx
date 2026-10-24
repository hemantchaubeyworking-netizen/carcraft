import React, { useState, useEffect } from 'react';
import { dashboardService } from '../services/dashboardService';
import { vehicleService } from '../services/vehicleService';
import { orderService } from '../services/orderService';
import { appointmentService } from '../services/appointmentService';
import { serviceService } from '../services/serviceService';
import { authService } from '../services/authService';
import { formatINR, formatDate, formatDateTime } from '../utils/formatters';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  TrendingUp, IndianRupee, Car, ShoppingBag, Users, Calendar,
  Wrench, CheckCircle, AlertTriangle, Sliders, Plus, Trash2, Edit3,
  Search, RefreshCw, X, ShieldAlert, CheckCircle2
} from 'lucide-react';

const COLORS = ['#0066ff', '#38bdf8', '#2563eb', '#60a5fa', '#1d4ed8', '#0284c7', '#0369a1'];
const PIE_COLORS = ['#0066ff', '#38bdf8', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4'];

export default function AdminDashboardPage() {
  const [activeSection, setActiveSection] = useState('analytics'); // 'analytics' | 'vehicles' | 'orders' | 'appointments' | 'services' | 'customers'

  // Analytics & Summary State
  const [summary, setSummary] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [dateFilter, setDateFilter] = useState('all'); // 'today' | 'this_week' | 'this_month' | 'last_month' | 'this_year' | 'all'
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  // Management State
  const [vehicles, setVehicles] = useState([]);
  const [orders, setOrders] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [customerSearch, setCustomerSearch] = useState('');

  // Modals & Action States
  const [showAddVehicleModal, setShowAddVehicleModal] = useState(false);
  const [showAddServiceModal, setShowAddServiceModal] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);

  // New Vehicle Form
  const [newVehicle, setNewVehicle] = useState({
    brand: 'Tata',
    model: '',
    variant: '',
    year: 2026,
    price: '',
    fuel_type: 'Petrol',
    transmission: 'Automatic',
    body_type: 'SUV',
    mileage: '16.5 kmpl',
    engine: '1498 cc, 120 bhp',
    seating_capacity: 5,
    description: '',
    stock_status: 'In Stock',
    is_featured: false,
  });

  // New Service Form
  const [newService, setNewService] = useState({
    name: '',
    description: '',
    price: '',
    duration: '2 Hours',
    image_url: '',
    active: true,
  });

  useEffect(() => {
    loadDashboardData();
  }, [dateFilter]);

  const loadDashboardData = async () => {
    try {
      setAnalyticsLoading(true);
      const [sumData, analData] = await Promise.all([
        dashboardService.getSummary(dateFilter),
        dashboardService.getAnalytics(),
      ]);
      setSummary(sumData);
      setAnalytics(analData);
    } catch (err) {
      console.error("Dashboard metrics load error:", err);
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const loadSectionData = async (section) => {
    setActiveSection(section);
    try {
      if (section === 'vehicles') {
        const v = await vehicleService.getVehicles();
        setVehicles(v);
      } else if (section === 'orders') {
        const o = await orderService.getOrders();
        setOrders(o);
      } else if (section === 'appointments') {
        const a = await appointmentService.getAppointments();
        setAppointments(a);
      } else if (section === 'services') {
        const s = await serviceService.getServices();
        setServices(s);
      } else if (section === 'customers') {
        const c = await authService.getCustomers(customerSearch);
        setCustomers(c);
      }
    } catch (err) {
      console.error(`Failed to load ${section} data:`, err);
    }
  };

  // Vehicles Actions
  const handleCreateVehicle = async (e) => {
    e.preventDefault();
    try {
      await vehicleService.createVehicle(newVehicle);
      setShowAddVehicleModal(false);
      setActionMessage("Vehicle successfully added to inventory.");
      loadSectionData('vehicles');
      loadDashboardData();
      setTimeout(() => setActionMessage(null), 3000);
    } catch (err) {
      console.error("Failed to add vehicle:", err);
      alert("Error adding vehicle: " + JSON.stringify(err.response?.data || err.message));
    }
  };

  const handleDeleteVehicle = async (vehId) => {
    if (!window.confirm("Are you sure you want to remove this vehicle from inventory?")) return;
    try {
      await vehicleService.deleteVehicle(vehId);
      setVehicles(vehicles.filter((v) => v.id !== vehId));
      loadDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateVehicleStock = async (vehId, newStatus) => {
    try {
      await vehicleService.updateVehicle(vehId, { stock_status: newStatus });
      setVehicles(vehicles.map((v) => v.id === vehId ? { ...v, stock_status: newStatus } : v));
      loadDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  // Order Status update
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await orderService.updateOrderStatus(orderId, { order_status: newStatus });
      setOrders(orders.map((o) => o.id === orderId ? { ...o, order_status: newStatus } : v));
      loadDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  // Appointment Status update
  const handleUpdateAppointmentStatus = async (appId, newStatus) => {
    try {
      await appointmentService.updateAppointmentStatus(appId, { status: newStatus });
      setAppointments(appointments.map((a) => a.id === appId ? { ...a, status: newStatus } : a));
      loadDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  // Service Actions
  const handleCreateService = async (e) => {
    e.preventDefault();
    try {
      await serviceService.createService(newService);
      setShowAddServiceModal(false);
      setActionMessage("Workshop service successfully created.");
      loadSectionData('services');
      loadDashboardData();
      setTimeout(() => setActionMessage(null), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteService = async (serviceId) => {
    if (!window.confirm("Are you sure you want to delete this service?")) return;
    try {
      await serviceService.deleteService(serviceId);
      setServices(services.filter((s) => s.id !== serviceId));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ backgroundColor: '#030712', color: '#f8fafc', minHeight: '100vh', padding: '30px 24px 80px' }}>
      <div style={{ maxWidth: '1440px', margin: '0 auto' }}>
        {/* Top Header */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          marginBottom: '28px',
          paddingBottom: '20px',
          borderBottom: '1px solid rgba(56, 189, 248, 0.15)',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{
                backgroundColor: '#0066ff',
                color: '#fff',
                fontSize: '11px',
                fontWeight: '800',
                padding: '2px 8px',
                borderRadius: '4px',
                textTransform: 'uppercase',
              }}>
                Dealership Command Center
              </span>
              <span style={{ color: '#38bdf8', fontSize: '12px' }}>● Live DRF Sync</span>
            </div>
            <h1 style={{ fontSize: '30px', fontWeight: '900', color: '#ffffff', margin: '4px 0 0' }}>
              Dashboard
            </h1>
          </div>

          {/* Quick Refresh & Notification */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={() => { loadDashboardData(); loadSectionData(activeSection); }}
              style={{
                backgroundColor: '#12141a',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#fff',
                padding: '8px 16px',
                borderRadius: '8px',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer',
              }}
            >
              <RefreshCw size={14} /> Refresh Data
            </button>
          </div>
        </div>

        {actionMessage && (
          <div style={{ backgroundColor: 'rgba(34, 197, 94, 0.15)', border: '1px solid #22c55e', color: '#86efac', padding: '12px 18px', borderRadius: '8px', fontSize: '14px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={18} /> {actionMessage}
          </div>
        )}

        {/* Navigation Tabs */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
          backgroundColor: '#12141a',
          padding: '6px',
          borderRadius: '10px',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          marginBottom: '32px',
        }}>
          {[
            { id: 'analytics', label: '📊 Dealership Analytics' },
            { id: 'vehicles', label: '🚗 Vehicle Inventory' },
            { id: 'orders', label: '📦 Orders & Sales' },
            { id: 'appointments', label: '📅 Test Drive Appointments' },
            { id: 'services', label: '🔧 Workshop Services' },
            { id: 'customers', label: '👥 Registered Customers' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => loadSectionData(tab.id)}
              style={{
                backgroundColor: activeSection === tab.id ? '#0066ff' : 'transparent',
                color: activeSection === tab.id ? '#ffffff' : '#9ca3af',
                border: 'none',
                padding: '10px 18px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ================= 1. DEALERSHIP BUSINESS ANALYTICS ================= */}
        {activeSection === 'analytics' && (
          <div>
            {/* Date Filters Header */}
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: '#12141a',
              borderRadius: '10px',
              padding: '12px 18px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              marginBottom: '24px',
              gap: '12px',
            }}>
              <div style={{ fontSize: '13px', color: '#9ca3af', fontWeight: '700', textTransform: 'uppercase' }}>
                Filter Period:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {[
                  { id: 'today', label: 'Today' },
                  { id: 'this_week', label: 'This Week' },
                  { id: 'this_month', label: 'This Month' },
                  { id: 'last_month', label: 'Last Month' },
                  { id: 'this_year', label: 'This Year' },
                  { id: 'all', label: 'All-Time' },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setDateFilter(f.id)}
                    style={{
                      backgroundColor: dateFilter === f.id ? '#0066ff' : '#181a24',
                      color: dateFilter === f.id ? '#ffffff' : '#9ca3af',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      padding: '6px 14px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: '700',
                      cursor: 'pointer',
                    }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {analyticsLoading || !summary ? (
              <div style={{ textAlign: 'center', padding: '80px 0' }}>
                <div className="spinner-border text-danger" role="status" style={{ width: '3rem', height: '3rem' }} />
                <p style={{ marginTop: '16px', color: '#9ca3af' }}>Calculating real-time analytics from Django ORM...</p>
              </div>
            ) : (
              <div>
                {/* KPI Cards Grid */}
                <div className="row g-3 mb-4">
                  {/* Total Revenue */}
                  <div className="col-12 col-sm-6 col-xl-3">
                    <div className="carcraft-card p-4">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase', fontWeight: '700' }}>
                            Total Revenue (INR)
                          </div>
                          <div style={{ fontSize: '26px', fontWeight: '900', color: '#ffffff', marginTop: '4px' }}>
                            {formatINR(summary.total_revenue)}
                          </div>
                        </div>
                        <div style={{ width: '42px', height: '42px', borderRadius: '8px', backgroundColor: 'rgba(0, 102, 255, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <IndianRupee size={22} color="#38bdf8" />
                        </div>
                      </div>
                      <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '10px' }}>
                        Cars: {formatINR(summary.vehicle_revenue)} • Srv: {formatINR(summary.service_revenue)}
                      </div>
                    </div>
                  </div>

                  {/* Total Sales */}
                  <div className="col-12 col-sm-6 col-xl-3">
                    <div className="carcraft-card p-4">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase', fontWeight: '700' }}>
                            Paid Orders
                          </div>
                          <div style={{ fontSize: '26px', fontWeight: '900', color: '#ffffff', marginTop: '4px' }}>
                            {summary.total_sales}
                          </div>
                        </div>
                        <div style={{ width: '42px', height: '42px', borderRadius: '8px', backgroundColor: 'rgba(34, 197, 94, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <TrendingUp size={22} color="#22c55e" />
                        </div>
                      </div>
                      <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '10px' }}>
                        Pending verification: {summary.pending_orders}
                      </div>
                    </div>
                  </div>

                  {/* Inventory Status (Cars Sold vs Available) */}
                  <div className="col-12 col-sm-6 col-xl-3">
                    <div className="carcraft-card p-4">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase', fontWeight: '700' }}>
                            Cars In Stock / Sold
                          </div>
                          <div style={{ fontSize: '26px', fontWeight: '900', color: '#ffffff', marginTop: '4px' }}>
                            {summary.cars_available} <span style={{ fontSize: '16px', color: '#9ca3af' }}>/ {summary.cars_sold} sold</span>
                          </div>
                        </div>
                        <div style={{ width: '42px', height: '42px', borderRadius: '8px', backgroundColor: 'rgba(234, 179, 8, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Car size={22} color="#eab308" />
                        </div>
                      </div>
                      <div style={{ fontSize: '12px', color: '#22c55e', marginTop: '10px' }}>
                        Live Showroom Capacity Ready
                      </div>
                    </div>
                  </div>

                  {/* Customer Engagements */}
                  <div className="col-12 col-sm-6 col-xl-3">
                    <div className="carcraft-card p-4">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase', fontWeight: '700' }}>
                            Customers & Drives
                          </div>
                          <div style={{ fontSize: '26px', fontWeight: '900', color: '#ffffff', marginTop: '4px' }}>
                            {summary.customers}
                          </div>
                        </div>
                        <div style={{ width: '42px', height: '42px', borderRadius: '8px', backgroundColor: 'rgba(56, 189, 248, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Users size={22} color="#38bdf8" />
                        </div>
                      </div>
                      <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '10px' }}>
                        {summary.test_drives} Test Drives • {summary.service_bookings} Workshop
                      </div>
                    </div>
                  </div>
                </div>

                {/* Dealership Visualizations Row 1 */}
                <div className="row g-4 mb-4">
                  {/* Monthly Revenue Chart */}
                  <div className="col-12 col-lg-8">
                    <div className="carcraft-card p-4 h-100">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <div>
                          <h4 style={{ fontSize: '18px', fontWeight: '800', color: '#ffffff', margin: 0 }}>
                            Monthly Revenue Performance (INR)
                          </h4>
                          <span style={{ fontSize: '12px', color: '#9ca3af' }}>Consolidated Vehicle Sales & Workshop Revenue</span>
                        </div>
                      </div>
                      <div style={{ width: '100%', height: '300px' }}>
                        {analytics?.monthly_performance?.length > 0 ? (
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analytics.monthly_performance}>
                              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                              <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} />
                              <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={(val) => `₹${val / 100000}L`} />
                              <Tooltip
                                contentStyle={{ backgroundColor: '#12141a', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }}
                                formatter={(val) => [formatINR(val), 'Revenue']}
                              />
                              <Legend />
                              <Bar dataKey="vehicle_revenue" name="Vehicle Sales" fill="#0066ff" radius={[4, 4, 0, 0]} />
                              <Bar dataKey="service_revenue" name="Workshop Services" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        ) : (
                          <div style={{ textAlign: 'center', padding: '60px 0', color: '#9ca3af' }}>No data available</div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Stock Breakdown Donut */}
                  <div className="col-12 col-lg-4">
                    <div className="carcraft-card p-4 h-100">
                      <h4 style={{ fontSize: '18px', fontWeight: '800', color: '#ffffff', marginBottom: '6px' }}>
                        Inventory Distribution
                      </h4>
                      <span style={{ fontSize: '12px', color: '#9ca3af', display: 'block', marginBottom: '16px' }}>
                        Stock status classification
                      </span>
                      <div style={{ width: '100%', height: '260px' }}>
                        {analytics?.stock_breakdown?.length > 0 ? (
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={analytics.stock_breakdown}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={85}
                                paddingAngle={5}
                                dataKey="count"
                              >
                                {analytics.stock_breakdown.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                ))}
                              </Pie>
                              <Tooltip contentStyle={{ backgroundColor: '#12141a', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }} />
                              <Legend />
                            </PieChart>
                          </ResponsiveContainer>
                        ) : (
                          <div style={{ textAlign: 'center', padding: '60px 0', color: '#9ca3af' }}>No data available</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Dealership Visualizations Row 2 */}
                <div className="row g-4 mb-4">
                  {/* Sales by Brand */}
                  <div className="col-12 col-lg-6">
                    <div className="carcraft-card p-4 h-100">
                      <h4 style={{ fontSize: '18px', fontWeight: '800', color: '#ffffff', marginBottom: '6px' }}>
                        Sales Volume by Automotive Brand
                      </h4>
                      <span style={{ fontSize: '12px', color: '#9ca3af', display: 'block', marginBottom: '20px' }}>
                        Units sold across top manufacturers
                      </span>
                      <div style={{ width: '100%', height: '260px' }}>
                        {analytics?.sales_by_brand?.length > 0 ? (
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analytics.sales_by_brand} layout="vertical">
                              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                              <XAxis type="number" stroke="#9ca3af" fontSize={12} />
                              <YAxis dataKey="brand" type="category" stroke="#9ca3af" fontSize={12} width={100} />
                              <Tooltip
                                contentStyle={{ backgroundColor: '#12141a', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }}
                                formatter={(val, name) => [name === 'revenue' ? formatINR(val) : val, name]}
                              />
                              <Bar dataKey="sales" name="Units Sold" fill="#0066ff" radius={[0, 4, 4, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        ) : (
                          <div style={{ textAlign: 'center', padding: '60px 0', color: '#9ca3af' }}>No data available</div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Sales by Body Type & Fuel */}
                  <div className="col-12 col-lg-6">
                    <div className="carcraft-card p-4 h-100">
                      <h4 style={{ fontSize: '18px', fontWeight: '800', color: '#ffffff', marginBottom: '6px' }}>
                        Sales by Category (Body Type)
                      </h4>
                      <span style={{ fontSize: '12px', color: '#9ca3af', display: 'block', marginBottom: '20px' }}>
                        SUVs, Sedans, Hybrids & Electric
                      </span>
                      <div style={{ width: '100%', height: '260px' }}>
                        {analytics?.sales_by_category?.length > 0 ? (
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analytics.sales_by_category}>
                              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                              <XAxis dataKey="category" stroke="#9ca3af" fontSize={12} />
                              <YAxis stroke="#9ca3af" fontSize={12} />
                              <Tooltip contentStyle={{ backgroundColor: '#12141a', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }} />
                              <Bar dataKey="value" name="Vehicles Sold" fill="#ef4444" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        ) : (
                          <div style={{ textAlign: 'center', padding: '60px 0', color: '#9ca3af' }}>No data available</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tables Row: Recent Orders & Upcoming Test Drives */}
                <div className="row g-4">
                  {/* Recent Orders */}
                  <div className="col-12 col-lg-7">
                    <div className="carcraft-card p-4">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                        <h4 style={{ fontSize: '18px', fontWeight: '800', color: '#ffffff', margin: 0 }}>
                          Recent Customer Orders
                        </h4>
                        <button onClick={() => loadSectionData('orders')} style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>
                          Manage All Orders →
                        </button>
                      </div>

                      <div className="table-responsive">
                        <table className="table table-dark table-hover" style={{ backgroundColor: 'transparent', margin: 0, fontSize: '13px' }}>
                          <thead>
                            <tr style={{ color: '#9ca3af', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                              <th>Order ID</th>
                              <th>Item</th>
                              <th>Amount</th>
                              <th>Payment</th>
                              <th>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {analytics.recent_orders?.map((ord) => (
                              <tr key={ord.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                                <td style={{ color: '#38bdf8', fontWeight: '700' }}>{ord.order_number}</td>
                                <td>{ord.item_title}</td>
                                <td style={{ fontWeight: '700' }}>{formatINR(ord.amount)}</td>
                                <td>
                                  <span style={{ color: ord.payment_status === 'Paid' ? '#4ade80' : '#fde047' }}>
                                    {ord.payment_status}
                                  </span>
                                </td>
                                <td>{ord.order_status}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  {/* Upcoming Test Drives */}
                  <div className="col-12 col-lg-5">
                    <div className="carcraft-card p-4">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                        <h4 style={{ fontSize: '18px', fontWeight: '800', color: '#ffffff', margin: 0 }}>
                          Upcoming Test Drives
                        </h4>
                        <button onClick={() => loadSectionData('appointments')} style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>
                          All Drives →
                        </button>
                      </div>

                      {analytics.upcoming_appointments?.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          {analytics.upcoming_appointments.map((app) => (
                            <div key={app.id} style={{ backgroundColor: '#181a24', padding: '12px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <strong style={{ color: '#fff' }}>{app.vehicle_name}</strong>
                                <span style={{ color: '#4ade80', fontSize: '11px', fontWeight: '700' }}>{app.status}</span>
                              </div>
                              <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>
                                Customer: {app.customer_name} ({app.customer_phone})
                              </div>
                              <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>
                                📅 {formatDate(app.preferred_date)} at {app.preferred_time} • {app.location_type}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div style={{ color: '#9ca3af', textAlign: 'center', padding: '30px' }}>No upcoming test drives</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= 2. VEHICLE INVENTORY MANAGEMENT ================= */}
        {activeSection === 'vehicles' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '22px', fontWeight: '800', color: '#ffffff', margin: 0 }}>
                Inventory Management ({vehicles.length} Vehicles)
              </h3>
              <button onClick={() => setShowAddVehicleModal(true)} className="btn-carcraft-red" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Plus size={16} /> Add New Vehicle
              </button>
            </div>

            <div className="table-responsive carcraft-card p-3">
              <table className="table table-dark table-hover" style={{ backgroundColor: 'transparent', margin: 0, fontSize: '13px' }}>
                <thead>
                  <tr style={{ color: '#9ca3af', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <th>Vehicle</th>
                    <th>Year</th>
                    <th>Body / Fuel</th>
                    <th>Price (INR)</th>
                    <th>Stock Status</th>
                    <th>Featured</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {vehicles.map((v) => (
                    <tr key={v.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td>
                        <div style={{ fontWeight: '700', color: '#ffffff' }}>{v.brand} {v.model}</div>
                        <div style={{ fontSize: '11px', color: '#9ca3af' }}>{v.variant}</div>
                      </td>
                      <td>Year: {v.year}</td>
                      <td>{v.body_type} • {v.fuel_type}</td>
                      <td style={{ fontWeight: '800', color: '#38bdf8' }}>{formatINR(v.price)}</td>
                      <td>
                        <select
                          value={v.stock_status}
                          onChange={(e) => handleUpdateVehicleStock(v.id, e.target.value)}
                          style={{ backgroundColor: '#181a24', color: '#fff', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '4px', padding: '4px 8px', fontSize: '12px' }}
                        >
                          <option value="In Stock">In Stock</option>
                          <option value="Low Stock">Low Stock</option>
                          <option value="Out of Stock">Out of Stock</option>
                          <option value="Sold">Sold</option>
                        </select>
                      </td>
                      <td>
                        <span style={{ color: v.is_featured ? '#22c55e' : '#6b7280', fontWeight: '700' }}>
                          {v.is_featured ? '★ Yes' : 'No'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            onClick={() => handleDeleteVehicle(v.id)}
                            style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                            title="Delete Vehicle"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= 3. ORDERS MANAGEMENT ================= */}
        {activeSection === 'orders' && (
          <div>
            <h3 style={{ fontSize: '22px', fontWeight: '800', color: '#ffffff', marginBottom: '20px' }}>
              Customer Orders Management ({orders.length} Orders)
            </h3>
            <div className="table-responsive carcraft-card p-3">
              <table className="table table-dark table-hover" style={{ backgroundColor: 'transparent', margin: 0, fontSize: '13px' }}>
                <thead>
                  <tr style={{ color: '#9ca3af', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <th>Order Number</th>
                    <th>Customer</th>
                    <th>Item Purchased</th>
                    <th>Total (INR)</th>
                    <th>Payment</th>
                    <th>Order Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((ord) => (
                    <tr key={ord.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ color: '#38bdf8', fontWeight: '700' }}>{ord.order_number}</td>
                      <td>
                        <div>{ord.delivery_name || ord.customer_details?.name || 'Customer'}</div>
                        <div style={{ fontSize: '11px', color: '#9ca3af' }}>{ord.delivery_phone}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: '600' }}>{ord.item_title}</div>
                        {ord.selected_color && <div style={{ fontSize: '11px', color: '#9ca3af' }}>Color: {ord.selected_color}</div>}
                      </td>
                      <td style={{ fontWeight: '800' }}>{formatINR(ord.amount)}</td>
                      <td>
                        <span style={{ color: ord.payment_status === 'Paid' ? '#4ade80' : '#fde047', fontWeight: '700' }}>
                          {ord.payment_status}
                        </span>
                      </td>
                      <td>
                        <select
                          value={ord.order_status}
                          onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                          style={{ backgroundColor: '#181a24', color: '#fff', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '4px', padding: '4px 8px', fontSize: '12px' }}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Paid">Paid</option>
                          <option value="Processing">Processing</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td style={{ color: '#9ca3af' }}>{formatDate(ord.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= 4. APPOINTMENTS (TEST DRIVES) MANAGEMENT ================= */}
        {activeSection === 'appointments' && (
          <div>
            <h3 style={{ fontSize: '22px', fontWeight: '800', color: '#ffffff', marginBottom: '20px' }}>
              Test Drive Appointments ({appointments.length})
            </h3>
            <div className="table-responsive carcraft-card p-3">
              <table className="table table-dark table-hover" style={{ backgroundColor: 'transparent', margin: 0, fontSize: '13px' }}>
                <thead>
                  <tr style={{ color: '#9ca3af', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <th>ID</th>
                    <th>Customer</th>
                    <th>Vehicle</th>
                    <th>Schedule</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((a) => (
                    <tr key={a.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ color: '#38bdf8', fontWeight: '700' }}>{a.appointment_id}</td>
                      <td>
                        <div style={{ fontWeight: '600' }}>{a.customer_name}</div>
                        <div style={{ fontSize: '11px', color: '#9ca3af' }}>{a.customer_phone}</div>
                      </td>
                      <td>{a.vehicle_name}</td>
                      <td>{formatDate(a.preferred_date)} at {a.preferred_time}</td>
                      <td>{a.location_type}</td>
                      <td>
                        <span style={{ color: a.status === 'Confirmed' ? '#4ade80' : a.status === 'Completed' ? '#38bdf8' : '#fde047', fontWeight: '700' }}>
                          {a.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            onClick={() => handleUpdateAppointmentStatus(a.id, 'Confirmed')}
                            className="btn btn-sm btn-outline-success"
                            style={{ fontSize: '11px', padding: '2px 8px' }}
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => handleUpdateAppointmentStatus(a.id, 'Completed')}
                            className="btn btn-sm btn-outline-info"
                            style={{ fontSize: '11px', padding: '2px 8px' }}
                          >
                            Complete
                          </button>
                          <button
                            onClick={() => handleUpdateAppointmentStatus(a.id, 'Cancelled')}
                            className="btn btn-sm btn-outline-danger"
                            style={{ fontSize: '11px', padding: '2px 8px' }}
                          >
                            Cancel
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= 5. SERVICES MANAGEMENT ================= */}
        {activeSection === 'services' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '22px', fontWeight: '800', color: '#ffffff', margin: 0 }}>
                Workshop Services Management ({services.length})
              </h3>
              <button onClick={() => setShowAddServiceModal(true)} className="btn-carcraft-red" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Plus size={16} /> Add New Service
              </button>
            </div>

            <div className="table-responsive carcraft-card p-3">
              <table className="table table-dark table-hover" style={{ backgroundColor: 'transparent', margin: 0, fontSize: '13px' }}>
                <thead>
                  <tr style={{ color: '#9ca3af', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <th>Service Name</th>
                    <th>Duration</th>
                    <th>Price (INR)</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((s) => (
                    <tr key={s.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ fontWeight: '700', color: '#fff' }}>{s.name}</td>
                      <td>{s.duration}</td>
                      <td style={{ fontWeight: '800', color: '#38bdf8' }}>{formatINR(s.price)}</td>
                      <td>
                        <span style={{ color: s.active ? '#4ade80' : '#f87171', fontWeight: '700' }}>
                          {s.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <button onClick={() => handleDeleteService(s.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}>
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= 6. CUSTOMER MANAGEMENT ================= */}
        {activeSection === 'customers' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
              <h3 style={{ fontSize: '22px', fontWeight: '800', color: '#ffffff', margin: 0 }}>
                Registered Customers ({customers.length})
              </h3>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  placeholder="Search customer name, email, phone..."
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  style={{ backgroundColor: '#181a24', color: '#fff', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '8px', padding: '8px 14px', fontSize: '13px', width: '280px' }}
                />
                <button onClick={() => loadSectionData('customers')} className="btn-carcraft-red" style={{ padding: '8px 16px', fontSize: '13px' }}>
                  Search
                </button>
              </div>
            </div>

            <div className="table-responsive carcraft-card p-3">
              <table className="table table-dark table-hover" style={{ backgroundColor: 'transparent', margin: 0, fontSize: '13px' }}>
                <thead>
                  <tr style={{ color: '#9ca3af', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <th>Customer Name</th>
                    <th>Email Address</th>
                    <th>Phone</th>
                    <th>City</th>
                    <th>Joined Date</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => (
                    <tr key={c.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ fontWeight: '700', color: '#fff' }}>{c.name || `${c.first_name} ${c.last_name}`}</td>
                      <td>{c.email}</td>
                      <td>{c.phone || '-'}</td>
                      <td>{c.city || '-'}</td>
                      <td style={{ color: '#9ca3af' }}>{formatDate(c.date_joined)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ================= MODAL: ADD VEHICLE ================= */}
      {showAddVehicleModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.8)',
          backdropFilter: 'blur(8px)',
          zIndex: 2000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
        }}>
          <div style={{
            backgroundColor: '#12141a',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '640px',
            padding: '30px',
            maxHeight: '90vh',
            overflowY: 'auto',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h4 style={{ color: '#fff', fontWeight: '800', margin: 0 }}>Add Vehicle to Inventory</h4>
              <button onClick={() => setShowAddVehicleModal(false)} style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateVehicle}>
              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600' }}>Brand *</label>
                  <input
                    type="text"
                    required
                    value={newVehicle.brand}
                    onChange={(e) => setNewVehicle({ ...newVehicle, brand: e.target.value })}
                    style={{ width: '100%', backgroundColor: '#181a24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                  />
                </div>
                <div className="col-6">
                  <label style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600' }}>Model Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Harrier / Thar"
                    value={newVehicle.model}
                    onChange={(e) => setNewVehicle({ ...newVehicle, model: e.target.value })}
                    style={{ width: '100%', backgroundColor: '#181a24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600' }}>Variant</label>
                  <input
                    type="text"
                    placeholder="e.g. Fearless+ Dark"
                    value={newVehicle.variant}
                    onChange={(e) => setNewVehicle({ ...newVehicle, variant: e.target.value })}
                    style={{ width: '100%', backgroundColor: '#181a24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                  />
                </div>
                <div className="col-6">
                  <label style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600' }}>Model Year (Numeric) *</label>
                  <input
                    type="number"
                    required
                    value={newVehicle.year}
                    onChange={(e) => setNewVehicle({ ...newVehicle, year: parseInt(e.target.value) || 2026 })}
                    style={{ width: '100%', backgroundColor: '#181a24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600' }}>Price (INR Decimal) *</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 2150000"
                    value={newVehicle.price}
                    onChange={(e) => setNewVehicle({ ...newVehicle, price: e.target.value })}
                    style={{ width: '100%', backgroundColor: '#181a24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                  />
                </div>
                <div className="col-6">
                  <label style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600' }}>Body Type *</label>
                  <select
                    value={newVehicle.body_type}
                    onChange={(e) => setNewVehicle({ ...newVehicle, body_type: e.target.value })}
                    style={{ width: '100%', backgroundColor: '#181a24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                  >
                    <option value="SUV">SUV</option>
                    <option value="Sedan">Sedan</option>
                    <option value="Hatchback">Hatchback</option>
                    <option value="MUV">MUV</option>
                    <option value="Luxury">Luxury</option>
                  </select>
                </div>
              </div>

              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600' }}>Fuel Type *</label>
                  <select
                    value={newVehicle.fuel_type}
                    onChange={(e) => setNewVehicle({ ...newVehicle, fuel_type: e.target.value })}
                    style={{ width: '100%', backgroundColor: '#181a24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                  >
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Electric">Electric</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="CNG">CNG</option>
                  </select>
                </div>
                <div className="col-6">
                  <label style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600' }}>Transmission *</label>
                  <select
                    value={newVehicle.transmission}
                    onChange={(e) => setNewVehicle({ ...newVehicle, transmission: e.target.value })}
                    style={{ width: '100%', backgroundColor: '#181a24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                  >
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>
              </div>

              <div className="mb-3">
                <label style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600' }}>Description *</label>
                <textarea
                  required
                  rows={2}
                  value={newVehicle.description}
                  onChange={(e) => setNewVehicle({ ...newVehicle, description: e.target.value })}
                  style={{ width: '100%', backgroundColor: '#181a24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                />
              </div>

              <div className="row g-2 mb-4">
                <div className="col-6">
                  <label style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600' }}>Stock Status</label>
                  <select
                    value={newVehicle.stock_status}
                    onChange={(e) => setNewVehicle({ ...newVehicle, stock_status: e.target.value })}
                    style={{ width: '100%', backgroundColor: '#181a24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                  >
                    <option value="In Stock">In Stock</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Sold">Sold</option>
                  </select>
                </div>
                <div className="col-6 d-flex align-items-center pt-3">
                  <label style={{ color: '#fff', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="checkbox"
                      checked={newVehicle.is_featured}
                      onChange={(e) => setNewVehicle({ ...newVehicle, is_featured: e.target.checked })}
                    />
                    Mark as Featured
                  </label>
                </div>
              </div>

              <button type="submit" className="btn-carcraft-red w-100" style={{ padding: '12px' }}>
                Save Vehicle to Database
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD SERVICE ================= */}
      {showAddServiceModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.8)',
          backdropFilter: 'blur(8px)',
          zIndex: 2000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
        }}>
          <div style={{
            backgroundColor: '#12141a',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '520px',
            padding: '30px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h4 style={{ color: '#fff', fontWeight: '800', margin: 0 }}>Add Workshop Service</h4>
              <button onClick={() => setShowAddServiceModal(false)} style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateService}>
              <div className="mb-3">
                <label style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600' }}>Service Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Transmission Flush & Fluid Exchange"
                  value={newService.name}
                  onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                  style={{ width: '100%', backgroundColor: '#181a24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                />
              </div>

              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600' }}>Price (INR) *</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 2499"
                    value={newService.price}
                    onChange={(e) => setNewService({ ...newService, price: e.target.value })}
                    style={{ width: '100%', backgroundColor: '#181a24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                  />
                </div>
                <div className="col-6">
                  <label style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600' }}>Duration</label>
                  <input
                    type="text"
                    placeholder="e.g. 2 Hours"
                    value={newService.duration}
                    onChange={(e) => setNewService({ ...newService, duration: e.target.value })}
                    style={{ width: '100%', backgroundColor: '#181a24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div className="mb-4">
                <label style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600' }}>Description *</label>
                <textarea
                  required
                  rows={3}
                  value={newService.description}
                  onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                  style={{ width: '100%', backgroundColor: '#181a24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '8px 12px', color: '#fff', fontSize: '13px' }}
                />
              </div>

              <button type="submit" className="btn-carcraft-red w-100" style={{ padding: '12px' }}>
                Save Service
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
