import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { vehicleService } from '../services/vehicleService';
import { formatINR, formatINRCompact } from '../utils/formatters';
import { getAccurateVehicleImage, handleVehicleImageError } from '../data/automotiveAssets';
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
    <div style={{ backgroundColor: '#0B0B0D', color: '#FAF7F0', minHeight: '100vh', padding: '44px 24px 80px' }}>
      <div style={{ maxWidth: '1320px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <div className="editorial-kicker" style={{ marginBottom: '8px' }}>
            Verified Inventory
          </div>
          <h1 style={{ fontSize: 'clamp(32px, 4vw, 44px)', fontWeight: '800', color: '#FAF7F0', margin: '4px 0 10px', letterSpacing: '-0.6px' }}>
            Explore <span className="editorial-serif" style={{ fontSize: '1.14em', color: '#F5B041' }}>Bharat's</span> Finest Fleet
          </h1>
          <p style={{ color: '#B8B2A6', fontSize: '15px' }}>
            Click any car photo or card to open its full specifications, 3-angle gallery, exterior colors &amp; ₹ pricing.
          </p>
        </div>

        {/* Filter Controls Bar */}
        <div style={{
          backgroundColor: '#131317',
          border: '1px solid rgba(250, 247, 240, 0.12)',
          borderRadius: '14px',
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
                  backgroundColor: '#1B1B21',
                  borderRadius: '8px',
                  padding: '8px 14px',
                  border: '1px solid rgba(250, 247, 240, 0.14)',
                }}>
                  <Search size={18} color="#B8B2A6" style={{ marginRight: '10px' }} />
                  <input
                    type="text"
                    placeholder="Search Fortuner, Harrier, Creta..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                      background: 'none',
                      border: 'none',
                      outline: 'none',
                      color: '#FAF7F0',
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
                  backgroundColor: '#1B1B21',
                  color: '#FAF7F0',
                  border: '1px solid rgba(250, 247, 240, 0.14)',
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
                  border: '1px solid rgba(250, 247, 240, 0.2)',
                  color: '#B8B2A6',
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
              <label style={{ fontSize: '11px', color: '#B8B2A6', fontWeight: '700', textTransform: 'uppercase', marginBottom: '4px' }}>
                Brand
              </label>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: '#1B1B21',
                  color: '#FAF7F0',
                  border: '1px solid rgba(250, 247, 240, 0.14)',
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
              <label style={{ fontSize: '11px', color: '#B8B2A6', fontWeight: '700', textTransform: 'uppercase', marginBottom: '4px' }}>
                Fuel Type
              </label>
              <select
                value={fuel}
                onChange={(e) => setFuel(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: '#1B1B21',
                  color: '#FAF7F0',
                  border: '1px solid rgba(250, 247, 240, 0.14)',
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
              <label style={{ fontSize: '11px', color: '#B8B2A6', fontWeight: '700', textTransform: 'uppercase', marginBottom: '4px' }}>
                Transmission
              </label>
              <select
                value={transmission}
                onChange={(e) => setTransmission(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: '#1B1B21',
                  color: '#FAF7F0',
                  border: '1px solid rgba(250, 247, 240, 0.14)',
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
              <label style={{ fontSize: '11px', color: '#B8B2A6', fontWeight: '700', textTransform: 'uppercase', marginBottom: '4px' }}>
                Body Type
              </label>
              <select
                value={bodyType}
                onChange={(e) => setBodyType(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: '#1B1B21',
                  color: '#FAF7F0',
                  border: '1px solid rgba(250, 247, 240, 0.14)',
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
              <label style={{ fontSize: '11px', color: '#B8B2A6', fontWeight: '700', textTransform: 'uppercase', marginBottom: '4px' }}>
                Stock Status
              </label>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: '#1B1B21',
                  color: '#FAF7F0',
                  border: '1px solid rgba(250, 247, 240, 0.14)',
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
          <div style={{ color: '#B8B2A6', fontSize: '14px' }}>
            Showing <strong style={{ color: '#FAF7F0' }}>{vehicles.length}</strong> vehicles matching your criteria
          </div>
        </div>

        {/* Vehicle Grid / States */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '100px 0' }}>
            <div className="spinner-border" role="status" style={{ width: '3rem', height: '3rem', color: '#F5B041' }} />
            <p style={{ marginTop: '16px', color: '#B8B2A6' }}>Loading vehicles from CarCraft inventory...</p>
          </div>
        ) : error ? (
          <div style={{
            textAlign: 'center',
            padding: '50px',
            backgroundColor: '#131317',
            borderRadius: '14px',
            border: '1px solid rgba(245, 176, 65, 0.3)',
          }}>
            <p style={{ color: '#F5B041', fontSize: '16px' }}>{error}</p>
            <button onClick={fetchVehicles} className="btn-carcraft-primary">
              Retry Connection
            </button>
          </div>
        ) : vehicles.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '70px 20px',
            backgroundColor: '#131317',
            borderRadius: '14px',
            border: '1px solid rgba(250, 247, 240, 0.12)',
          }}>
            <h3 style={{ color: '#FAF7F0', fontWeight: '700' }}>No Vehicles Found</h3>
            <p style={{ color: '#B8B2A6', maxWidth: '400px', margin: '8px auto 20px' }}>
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
                <Link
                  key={car.id}
                  to={`/vehicles/${car.id}`}
                  aria-label={`View details for ${car.brand} ${car.model}`}
                  className="carcraft-card car-card-clickable"
                  style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
                >
                  {/* Vehicle Image - Entire image clickable with hover zoom & safe fallback */}
                  <div style={{ position: 'relative', height: '215px', backgroundColor: '#18181D', overflow: 'hidden' }}>
                    <img
                      src={carImage}
                      alt={`${car.brand} ${car.model}`}
                      loading="lazy"
                      className="car-card-img"
                      onError={(e) => handleVehicleImageError(e, car, 'front')}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                    <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', gap: '6px' }}>
                      <span className="badge-amber" style={{ backdropFilter: 'blur(8px)', backgroundColor: 'rgba(11, 11, 13, 0.78)' }}>
                        {car.year}
                      </span>
                      {car.is_featured && (
                        <span style={{
                          backgroundColor: '#F5B041',
                          color: '#0B0B0D',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: '800',
                          textTransform: 'uppercase',
                        }}>
                          Featured
                        </span>
                      )}
                    </div>

                    <div style={{ position: 'absolute', bottom: '12px', right: '12px' }}>
                      <span style={{
                        backgroundColor: car.stock_status === 'In Stock' ? 'rgba(20, 83, 45, 0.9)' : 'rgba(120, 53, 15, 0.9)',
                        color: car.stock_status === 'In Stock' ? '#bbf7d0' : '#fde68a',
                        padding: '3px 8px',
                        borderRadius: '5px',
                        fontSize: '11px',
                        fontWeight: '700',
                        backdropFilter: 'blur(6px)',
                      }}>
                        {car.stock_status}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div style={{ fontSize: '12px', color: '#B8B2A6', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                      {car.brand} • {car.body_type}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginTop: '5px' }}>
                      <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#FAF7F0', margin: 0 }}>
                        {car.model}
                      </h3>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <div style={{ fontSize: '18px', fontWeight: '800', color: '#F5B041', lineHeight: 1.1 }}>
                          {formatINRCompact(car.price)}
                        </div>
                        <div style={{ fontSize: '11px', color: '#8A8478', marginTop: '2px' }}>
                          {formatINR(car.price)}
                        </div>
                      </div>
                    </div>

                    <div style={{ fontSize: '13px', color: '#B8B2A6', marginTop: '3px' }}>
                      {car.variant}
                    </div>

                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginTop: '16px',
                      padding: '10px 0',
                      borderTop: '1px solid rgba(250, 247, 240, 0.08)',
                      borderBottom: '1px solid rgba(250, 247, 240, 0.08)',
                      fontSize: '12px',
                      color: '#B8B2A6',
                    }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Fuel size={13} color="#F5B041" /> {car.fuel_type}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Gauge size={13} color="#F5B041" /> {car.transmission}
                      </span>
                      <span>{car.mileage}</span>
                    </div>

                    {/* Colors Preview */}
                    {car.colors && car.colors.length > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '12px' }}>
                        <span style={{ fontSize: '11px', color: '#8A8478' }}>Shades:</span>
                        {car.colors.map((c) => (
                          <span
                            key={c.id}
                            title={c.name}
                            style={{
                              width: '12px',
                              height: '12px',
                              borderRadius: '50%',
                              backgroundColor: c.hex_code,
                              border: '1px solid rgba(250, 247, 240, 0.35)',
                            }}
                          />
                        ))}
                      </div>
                    )}

                    <div style={{ marginTop: 'auto', paddingTop: '18px' }}>
                      <div
                        className="btn-carcraft-outline"
                        style={{
                          display: 'block',
                          textAlign: 'center',
                          fontSize: '13px',
                          fontWeight: '700',
                        }}
                      >
                        3-Angle View &amp; Details →
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
