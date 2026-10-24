import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { vehicleService } from '../services/vehicleService';
import { formatINR } from '../utils/formatters';
import { getAccurateVehicleImage } from '../data/automotiveAssets';
import { 
  Search, 
  Filter, 
  RotateCcw, 
  Fuel, 
  Gauge, 
  CheckCircle2, 
  SlidersHorizontal 
} from 'lucide-react';

export default function VehiclesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters state initialized from URL query params
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [brand, setBrand] = useState(searchParams.get('brand') || 'all');
  const [fuel, setFuel] = useState(searchParams.get('fuel') || 'all');
  const [transmission, setTransmission] = useState(searchParams.get('transmission') || 'all');
  const [bodyType, setBodyType] = useState(searchParams.get('body_type') || 'all');
  const [availability, setAvailability] = useState(searchParams.get('availability') || 'all');
  const [minPrice, setMinPrice] = useState(searchParams.get('min_price') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max_price') || '');
  const [ordering, setOrdering] = useState(searchParams.get('ordering') || '-created_at');

  const brandsList = [
    'Toyota', 'Mahindra', 'Tata', 'Hyundai', 'Maruti Suzuki', 'Kia', 'Honda', 'BMW', 'Mercedes-Benz'
  ];

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {};
      if (search) params.search = search;
      if (brand && brand !== 'all') params.brand = brand;
      if (fuel && fuel !== 'all') params.fuel = fuel;
      if (transmission && transmission !== 'all') params.transmission = transmission;
      if (bodyType && bodyType !== 'all') params.body_type = bodyType;
      if (availability && availability !== 'all') params.availability = availability;
      if (minPrice) params.min_price = minPrice;
      if (maxPrice) params.max_price = maxPrice;
      if (ordering) params.ordering = ordering;

      const data = await vehicleService.getVehicles(params);
      setVehicles(data);
    } catch (err) {
      console.error("Error fetching vehicles:", err);
      setError("Unable to connect to the vehicle catalogue API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, [brand, fuel, transmission, bodyType, availability, ordering]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchVehicles();
  };

  const handleResetFilters = () => {
    setSearch('');
    setBrand('all');
    setFuel('all');
    setTransmission('all');
    setBodyType('all');
    setAvailability('all');
    setMinPrice('');
    setMaxPrice('');
    setOrdering('-created_at');
    setSearchParams({});
  };

  return (
    <div style={{ backgroundColor: '#030712', color: '#f8fafc', minHeight: '100vh', padding: '40px 24px 80px' }}>
      <div style={{ maxWidth: '1320px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ color: '#38bdf8', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Verified Inventory
          </div>
          <h1 style={{ fontSize: '36px', fontWeight: '900', color: '#ffffff', margin: '6px 0 10px' }}>
            Explore CarCraft Vehicles
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '15px' }}>
            Browse certified Indian automobiles with real-time stock availability and 3-angle views.
          </p>
        </div>

        {/* Filter Controls Bar */}
        <div style={{
          backgroundColor: '#0a1120',
          border: '1px solid rgba(56, 189, 248, 0.15)',
          borderRadius: '12px',
          padding: '20px',
          marginBottom: '32px',
        }}>
          {/* Top Row: Search and Quick Actions */}
          <div className="row g-3 align-items-center mb-3">
            <div className="col-12 col-md-6 col-lg-5">
              <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '8px' }}>
                <div style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: '#0f1a2e',
                  borderRadius: '8px',
                  padding: '8px 14px',
                  border: '1px solid rgba(56, 189, 248, 0.2)',
                }}>
                  <Search size={18} color="#94a3b8" style={{ marginRight: '10px' }} />
                  <input
                    type="text"
                    placeholder="Search Fortuner, Harrier, Creta..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                      background: 'none',
                      border: 'none',
                      outline: 'none',
                      color: '#fff',
                      width: '100%',
                      fontSize: '14px',
                    }}
                  />
                </div>
                <button type="submit" className="btn-carcraft-primary" style={{ padding: '8px 18px', fontSize: '13px' }}>
                  Filter
                </button>
              </form>
            </div>

            <div className="col-6 col-md-3 col-lg-3">
              <select
                value={ordering}
                onChange={(e) => setOrdering(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: '#0f1a2e',
                  color: '#fff',
                  border: '1px solid rgba(56, 189, 248, 0.2)',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  fontSize: '13px',
                }}
              >
                <option value="-created_at">Sort: Newest First</option>
                <option value="price">Price: Low to High</option>
                <option value="-price">Price: High to Low</option>
                <option value="-year">Year: Newest (2026)</option>
              </select>
            </div>

            <div className="col-6 col-md-3 col-lg-4 text-end">
              <button
                onClick={handleResetFilters}
                style={{
                  background: 'none',
                  border: '1px solid rgba(56, 189, 248, 0.25)',
                  color: '#94a3b8',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                }}
              >
                <RotateCcw size={14} /> Reset Filters
              </button>
            </div>
          </div>

          {/* Bottom Row: Detailed Dropdowns */}
          <div className="row g-2">
            {/* Brand Dropdown */}
            <div className="col-6 col-md-2">
              <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', marginBottom: '4px' }}>
                Brand
              </label>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: '#0f1a2e',
                  color: '#fff',
                  border: '1px solid rgba(56, 189, 248, 0.2)',
                  borderRadius: '6px',
                  padding: '8px',
                  fontSize: '13px',
                }}
              >
                <option value="all">All Brands</option>
                {brandsList.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            {/* Fuel Type */}
            <div className="col-6 col-md-2">
              <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', marginBottom: '4px' }}>
                Fuel Type
              </label>
              <select
                value={fuel}
                onChange={(e) => setFuel(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: '#0f1a2e',
                  color: '#fff',
                  border: '1px solid rgba(56, 189, 248, 0.2)',
                  borderRadius: '6px',
                  padding: '8px',
                  fontSize: '13px',
                }}
              >
                <option value="all">All Fuels</option>
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="Electric">Electric</option>
                <option value="Hybrid">Hybrid</option>
                <option value="CNG">CNG</option>
              </select>
            </div>

            {/* Transmission */}
            <div className="col-6 col-md-2">
              <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', marginBottom: '4px' }}>
                Transmission
              </label>
              <select
                value={transmission}
                onChange={(e) => setTransmission(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: '#0f1a2e',
                  color: '#fff',
                  border: '1px solid rgba(56, 189, 248, 0.2)',
                  borderRadius: '6px',
                  padding: '8px',
                  fontSize: '13px',
                }}
              >
                <option value="all">All Transmissions</option>
                <option value="Automatic">Automatic</option>
                <option value="Manual">Manual</option>
              </select>
            </div>

            {/* Body Type */}
            <div className="col-6 col-md-2">
              <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', marginBottom: '4px' }}>
                Body Type
              </label>
              <select
                value={bodyType}
                onChange={(e) => setBodyType(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: '#0f1a2e',
                  color: '#fff',
                  border: '1px solid rgba(56, 189, 248, 0.2)',
                  borderRadius: '6px',
                  padding: '8px',
                  fontSize: '13px',
                }}
              >
                <option value="all">All Body Types</option>
                <option value="SUV">SUV</option>
                <option value="Sedan">Sedan</option>
                <option value="Hatchback">Hatchback</option>
                <option value="MUV">MUV</option>
                <option value="Luxury">Luxury</option>
              </select>
            </div>

            {/* Availability */}
            <div className="col-6 col-md-2">
              <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', marginBottom: '4px' }}>
                Stock Status
              </label>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: '#0f1a2e',
                  color: '#fff',
                  border: '1px solid rgba(56, 189, 248, 0.2)',
                  borderRadius: '6px',
                  padding: '8px',
                  fontSize: '13px',
                }}
              >
                <option value="all">All Availability</option>
                <option value="In Stock">In Stock</option>
                <option value="Low Stock">Low Stock</option>
                <option value="Sold">Sold</option>
              </select>
            </div>

            {/* Price Filter Button */}
            <div className="col-6 col-md-2 d-flex align-items-end">
              <button
                type="button"
                onClick={fetchVehicles}
                className="btn-carcraft-outline w-100"
                style={{ padding: '8px', fontSize: '13px' }}
              >
                Apply
              </button>
            </div>
          </div>
        </div>

        {/* Results Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div style={{ color: '#94a3b8', fontSize: '14px' }}>
            Showing <strong style={{ color: '#ffffff' }}>{vehicles.length}</strong> vehicles matching your criteria
          </div>
        </div>

        {/* Vehicle Grid / States */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '100px 0' }}>
            <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }} />
            <p style={{ marginTop: '16px', color: '#94a3b8' }}>Loading vehicles from Django REST API...</p>
          </div>
        ) : error ? (
          <div style={{
            textAlign: 'center',
            padding: '50px',
            backgroundColor: '#0a1120',
            borderRadius: '12px',
            border: '1px solid rgba(56, 189, 248, 0.3)',
          }}>
            <p style={{ color: '#38bdf8', fontSize: '16px' }}>{error}</p>
            <button onClick={fetchVehicles} className="btn-carcraft-primary">
              Retry Connection
            </button>
          </div>
        ) : vehicles.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '70px 20px',
            backgroundColor: '#0a1120',
            borderRadius: '12px',
            border: '1px solid rgba(56, 189, 248, 0.15)',
          }}>
            <div style={{ fontSize: '48px', marginBottom: '14px' }}>🚗</div>
            <h3 style={{ color: '#fff', fontWeight: '700' }}>No Vehicles Found</h3>
            <p style={{ color: '#94a3b8', maxWidth: '400px', margin: '8px auto 20px' }}>
              We couldn't find any vehicles matching your filter criteria. Try resetting filters or adjusting search parameters.
            </p>
            <button onClick={handleResetFilters} className="btn-carcraft-primary">
              Reset All Filters
            </button>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '28px',
          }}>
            {vehicles.map((car) => {
              const carImage = getAccurateVehicleImage(car, 'front');
              return (
                <div
                  key={car.id}
                  className="carcraft-card"
                  style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
                >
                  {/* Vehicle Image - Guaranteed Model-Specific */}
                  <div style={{ position: 'relative', height: '210px', backgroundColor: '#070d18' }}>
                    <img
                      src={carImage}
                      alt={`${car.brand} ${car.model}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', gap: '6px' }}>
                      <span className="badge-blue">
                        Year: {car.year}
                      </span>
                      {car.is_featured && (
                        <span style={{
                          backgroundColor: '#0066ff',
                          color: '#fff',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: '700',
                          textTransform: 'uppercase',
                        }}>
                          Featured
                        </span>
                      )}
                    </div>

                    <div style={{ position: 'absolute', bottom: '12px', right: '12px' }}>
                      <span style={{
                        backgroundColor: car.stock_status === 'In Stock' ? 'rgba(34, 197, 94, 0.85)' : 'rgba(234, 179, 8, 0.85)',
                        color: '#000',
                        padding: '3px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: '800',
                      }}>
                        {car.stock_status}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase' }}>
                      {car.brand} • {car.body_type}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '4px' }}>
                      <h3 style={{ fontSize: '19px', fontWeight: '800', color: '#fff', margin: 0 }}>
                        {car.model}
                      </h3>
                      <div style={{ fontSize: '18px', fontWeight: '900', color: '#38bdf8' }}>
                        {formatINR(car.price)}
                      </div>
                    </div>

                    <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '2px' }}>
                      {car.variant}
                    </div>

                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginTop: '16px',
                      padding: '10px 0',
                      borderTop: '1px solid rgba(56, 189, 248, 0.1)',
                      borderBottom: '1px solid rgba(56, 189, 248, 0.1)',
                      fontSize: '12px',
                      color: '#94a3b8',
                    }}>
                      <span>⛽ {car.fuel_type}</span>
                      <span>⚙️ {car.transmission}</span>
                      <span>⚡ {car.mileage}</span>
                    </div>

                    {/* Colors Preview */}
                    {car.colors && car.colors.length > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '12px' }}>
                        <span style={{ fontSize: '11px', color: '#64748b' }}>Colors:</span>
                        {car.colors.map((c) => (
                          <span
                            key={c.id}
                            title={c.name}
                            style={{
                              width: '12px',
                              height: '12px',
                              borderRadius: '50%',
                              backgroundColor: c.hex_code,
                              border: '1px solid rgba(255, 255, 255, 0.3)',
                            }}
                          />
                        ))}
                      </div>
                    )}

                    <div style={{ marginTop: 'auto', paddingTop: '18px' }}>
                      <Link
                        to={`/vehicles/${car.id}`}
                        className="btn-carcraft-outline"
                        style={{
                          display: 'block',
                          textAlign: 'center',
                          fontSize: '13px',
                          fontWeight: '700',
                        }}
                      >
                        3-Angle View & Booking →
                      </Link>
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
