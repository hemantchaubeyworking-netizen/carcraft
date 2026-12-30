import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { vehicleService } from '../services/vehicleService';
import { serviceService } from '../services/serviceService';
import { formatINR, formatINRCompact } from '../utils/formatters';
import {
  categoryImages,
  showroomImages,
  getServiceImage,
  partCategoryImages,
  getAccurateVehicleImage,
  handleVehicleImageError,
  handleStaticImageError,
  FALLBACK_VEHICLE_IMAGE,
} from '../data/automotiveAssets';
import { 
  Search, 
  ShieldCheck, 
  Award, 
  Wrench, 
  Calendar, 
  ArrowRight, 
  Fuel, 
  Gauge, 
  Sparkles,
  ChevronRight,
  RotateCcw,
  Volume2,
  VolumeX,
  Package,
  MapPin,
  CheckCircle2,
  Car
} from 'lucide-react';
import CarIntro from '../components/3d/CarIntro';

export default function HomePage() {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);
  const [fullscreenShowroom, setFullscreenShowroom] = useState(false);

  const [featuredVehicles, setFeaturedVehicles] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [vehiclesData, servicesData] = await Promise.all([
          vehicleService.getVehicles({ is_featured: true }),
          serviceService.getServices(),
        ]);
        setFeaturedVehicles(vehiclesData.slice(0, 6));
        setServices(servicesData.slice(0, 4));
      } catch (err) {
        console.error("Failed to load home data:", err);
        setError("Unable to load latest showroom inventory.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/vehicles?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/vehicles');
    }
  };

  const toggleSound = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  return (
    <div style={{ backgroundColor: '#0B0B0D', color: '#FAF7F0', minHeight: '100vh' }}>
      {/* Fullscreen 3D Showroom Modal */}
      {fullscreenShowroom && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, backgroundColor: '#000' }}>
          <CarIntro onComplete={() => setFullscreenShowroom(false)} />
        </div>
      )}

      {/* Top Dealership Notification Bar */}
      <div style={{
        backgroundColor: '#0E0E11',
        borderBottom: '1px solid rgba(250, 247, 240, 0.08)',
        padding: '8px 24px',
        fontSize: '13px',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '10px',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#F5B041', boxShadow: '0 0 8px #F5B041' }} />
          <span style={{ color: '#E7E2D8', fontWeight: '500' }}>
            CarCraft <em className="editorial-serif" style={{ color: '#F5B041', fontSize: '15px' }}>Bharat</em> • 2026 Verified Fleet Delivered Across Mumbai, Delhi NCR &amp; Bengaluru
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            onClick={() => setFullscreenShowroom(true)}
            style={{
              background: 'transparent',
              border: '1px solid rgba(245, 176, 65, 0.38)',
              color: '#F5B041',
              padding: '4px 12px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <RotateCcw size={12} /> Fullscreen Showroom Arrival
          </button>
        </div>
      </div>

      {/* =================================================================== */}
      {/* HERO SECTION WITH AUTOMOTIVE SHOWROOM VIDEO                         */}
      {/* =================================================================== */}
      <section style={{
        position: 'relative',
        minHeight: '84vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        borderBottom: '1px solid rgba(250, 247, 240, 0.1)',
        backgroundColor: '#0B0B0D',
      }}>
        {/* Background Video (Natural, Unaltered Colors) */}
        <div style={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          overflow: 'hidden',
        }}>
          <video
            ref={videoRef}
            src="/videos/car.mp4"
            autoPlay
            loop
            muted={isMuted}
            playsInline
            preload="auto"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />

          {/* Architectural CarCraft Logo Badge Concealing Watermark Region */}
          <div style={{
            position: 'absolute',
            top: '24px',
            left: '24px',
            zIndex: 12,
            pointerEvents: 'none',
          }}>
            <div className="carcraft-showroom-badge">
              <Car size={18} color="#F5B041" />
              <span>CAR<span style={{ color: '#F5B041' }}>CRAFT</span> • SHOWROOM</span>
            </div>
          </div>

          {/* Discreet Lower Left Verification Badge */}
          <div style={{
            position: 'absolute',
            bottom: '24px',
            left: '24px',
            zIndex: 12,
            pointerEvents: 'none',
          }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'rgba(11, 11, 13, 0.85)',
              border: '1px solid rgba(245, 176, 65, 0.3)',
              borderRadius: '8px',
              padding: '6px 14px',
              fontSize: '11px',
              fontWeight: '700',
              letterSpacing: '1px',
              color: '#FAF7F0',
              textTransform: 'uppercase',
              backdropFilter: 'blur(8px)',
            }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#F5B041' }} />
              Flagship Hub • Mumbai, MH
            </div>
          </div>
        </div>

        {/* Video Audio Control Pill */}
        <div style={{
          position: 'absolute',
          bottom: '24px',
          right: '24px',
          zIndex: 15,
        }}>
          <button
            onClick={toggleSound}
            style={{
              backgroundColor: 'rgba(11, 11, 13, 0.82)',
              border: '1px solid rgba(250, 247, 240, 0.24)',
              color: '#FAF7F0',
              padding: '8px 14px',
              borderRadius: '20px',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backdropFilter: 'blur(8px)',
              transition: 'all 0.2s ease',
            }}
            title={isMuted ? "Unmute Engine Sound" : "Mute Sound"}
          >
            {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} color="#F5B041" />}
            <span>{isMuted ? "Engine Muted" : "Engine Audio On"}</span>
          </button>
        </div>

        {/* Hero Frontstage Content */}
        <div style={{
          position: 'relative',
          zIndex: 10,
          maxWidth: '960px',
          margin: '0 auto',
          padding: '60px 24px',
          textAlign: 'center',
        }}>
          {/* Brand Certified Badge */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'rgba(11, 11, 13, 0.82)',
            border: '1px solid rgba(245, 176, 65, 0.42)',
            color: '#F5B041',
            padding: '7px 20px',
            borderRadius: '999px',
            fontSize: '12px',
            fontWeight: '700',
            letterSpacing: '1.2px',
            textTransform: 'uppercase',
            marginBottom: '22px',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.55)',
          }}>
            <Sparkles size={14} color="#F5B041" /> Certified Dealership • <span className="editorial-serif" style={{ fontSize: '16px', textTransform: 'none', letterSpacing: '0.2px', color: '#FAF7F0' }}>Bharat Edition</span>
          </div>

          <h1 style={{
            fontSize: 'clamp(40px, 6vw, 74px)',
            fontWeight: '800',
            letterSpacing: '-1.2px',
            lineHeight: 1.06,
            marginBottom: '18px',
            color: '#FAF7F0',
            textShadow: '0 4px 30px rgba(0, 0, 0, 0.85)',
          }}>
            Precision crafted <br />
            <span className="editorial-serif" style={{ color: '#F5B041', fontSize: 'clamp(46px, 6.8vw, 84px)', fontWeight: 500, letterSpacing: '0px' }}>
              Indian Motoring
            </span>
          </h1>

          <p style={{
            fontSize: 'clamp(16px, 2vw, 19px)',
            color: '#F3EDE0',
            maxWidth: '720px',
            margin: '0 auto 34px',
            lineHeight: 1.65,
            textShadow: '0 2px 12px rgba(0, 0, 0, 0.85)',
          }}>
            Explore verified cars across <em className="editorial-serif" style={{ fontSize: '23px', color: '#FAF7F0' }}>India</em> with transparent ₹ Lakhs &amp; Crores pricing,
            3-angle visualizers, doorstep test drives, and instant Razorpay reservation.
          </p>

          {/* Quick Inventory Search */}
          <form onSubmit={handleSearchSubmit} style={{
            display: 'flex',
            maxWidth: '680px',
            margin: '0 auto 30px',
            backgroundColor: 'rgba(19, 19, 23, 0.92)',
            borderRadius: '12px',
            border: '1px solid rgba(250, 247, 240, 0.22)',
            padding: '6px',
            boxShadow: '0 12px 40px rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(12px)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', paddingLeft: '14px', color: '#B8B2A6' }}>
              <Search size={20} />
            </div>
            <input
              type="text"
              placeholder="Search Fortuner, Thar Roxx, Harrier, Creta, Nexon..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                flex: 1,
                backgroundColor: 'transparent',
                border: 'none',
                outline: 'none',
                padding: '12px 16px',
                color: '#FAF7F0',
                fontSize: '15px',
              }}
            />
            <button
              type="submit"
              className="btn-carcraft-primary"
              style={{ padding: '12px 28px', fontSize: '14px', letterSpacing: '0.5px' }}
            >
              Search
            </button>
          </form>

          {/* Primary Call to Actions */}
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/vehicles" className="btn-carcraft-primary" style={{ padding: '14px 34px', fontSize: '15px' }}>
              Explore Vehicles →
            </Link>
            <Link to="/services" className="btn-carcraft-outline" style={{ padding: '14px 32px', fontSize: '15px' }}>
              Book Service
            </Link>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 2. VISUAL AUTOMOTIVE CATEGORIES (WARM CREAM EDITORIAL BAND)         */}
      {/* =================================================================== */}
      <section className="editorial-cream-band" style={{ padding: '68px 24px' }}>
        <div style={{ maxWidth: '1320px', margin: '0 auto' }}>
          <div style={{ marginBottom: '30px' }}>
            <div className="editorial-kicker-dark" style={{ marginBottom: '6px' }}>
              Curated Categories
            </div>
            <h2 style={{ fontSize: 'clamp(28px, 3.2vw, 36px)', fontWeight: '800', color: '#121216', margin: 0, letterSpacing: '-0.5px' }}>
              Browse by <span className="editorial-serif" style={{ fontSize: '1.15em', color: '#9A5B0A' }}>Vehicle Class</span>
            </h2>
          </div>

          <div className="row g-3">
            {[
              { title: 'SUVs & 4x4', query: 'body_type=SUV', count: '6 Models', img: categoryImages.suv, desc: 'Rugged capability, high clearance & luxury 4WD' },
              { title: 'Luxury Sedans', query: 'body_type=Sedan', count: '3 Models', img: categoryImages.sedan, desc: 'Executive comfort, aerodynamic lines & ride quality' },
              { title: 'Electric Vehicles', query: 'fuel=Electric', count: '4 Models', img: categoryImages.electric, desc: 'Zero emissions, instantaneous torque & smart range' },
              { title: 'Strong Hybrids', query: 'fuel=Hybrid', count: '3 Models', img: categoryImages.hybrid, desc: 'Dual powertrain efficiency for long distance touring' },
            ].map((cat, idx) => (
              <div key={idx} className="col-12 col-sm-6 col-lg-3">
                <Link
                  to={`/vehicles?${cat.query}`}
                  className="car-card-clickable car-card-cream"
                  style={{
                    display: 'block',
                    position: 'relative',
                    height: '250px',
                    overflow: 'hidden',
                  }}
                >
                  <img
                    src={cat.img}
                    alt={cat.title}
                    className="car-card-img"
                    onError={(e) => handleStaticImageError(e, FALLBACK_VEHICLE_IMAGE)}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                  <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(180deg, rgba(11, 11, 13, 0.08) 0%, rgba(11, 11, 13, 0.72) 72%, rgba(11, 11, 13, 0.94) 100%)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    padding: '20px',
                  }}>
                    <span style={{ fontSize: '11px', color: '#F5B041', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1.2px' }}>
                      {cat.count}
                    </span>
                    <h4 style={{ fontSize: '20px', fontWeight: '800', color: '#FAF7F0', margin: '4px 0 2px' }}>
                      {cat.title}
                    </h4>
                    <p style={{ fontSize: '12px', color: '#E2DDD2', margin: 0, lineHeight: 1.45 }}>
                      {cat.desc}
                    </p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 3. FEATURED INVENTORY (FULLY CLICKABLE CARDS & VERIFIED IMAGES)     */}
      {/* =================================================================== */}
      <section style={{ maxWidth: '1320px', margin: '0 auto', padding: '72px 24px' }}>
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          marginBottom: '36px',
          gap: '16px',
        }}>
          <div>
            <div className="editorial-kicker" style={{ marginBottom: '6px' }}>
              Hand-Picked Inventory
            </div>
            <h2 style={{ fontSize: 'clamp(30px, 3.4vw, 38px)', fontWeight: '800', margin: 0, color: '#FAF7F0', letterSpacing: '-0.5px' }}>
              Featured <span className="editorial-serif" style={{ fontSize: '1.15em', color: '#F5B041' }}>Automobiles</span>
            </h2>
            <p style={{ color: '#B8B2A6', margin: '6px 0 0', fontSize: '15px' }}>
              Click any car to inspect 3-angle gallery, exterior shades, full specs &amp; ₹ pricing
            </p>
          </div>
          <Link
            to="/vehicles"
            style={{
              color: '#F5B041',
              fontWeight: '700',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            View Complete Inventory ({featuredVehicles.length}+) <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <div className="spinner-border" role="status" style={{ color: '#F5B041' }} />
            <p style={{ marginTop: '14px', color: '#B8B2A6' }}>Loading featured vehicles...</p>
          </div>
        ) : error ? (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            backgroundColor: '#131317',
            borderRadius: '14px',
            border: '1px solid rgba(245, 176, 65, 0.25)',
          }}>
            <p style={{ color: '#F5B041' }}>{error}</p>
            <Link to="/vehicles" className="btn-carcraft-primary">View Vehicles</Link>
          </div>
        ) : featuredVehicles.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#B8B2A6' }}>
            No vehicles currently marked as featured.
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))',
            gap: '28px',
          }}>
            {featuredVehicles.map((car) => {
              const carImage = getAccurateVehicleImage(car, 'front');
              return (
                <Link
                  key={car.id}
                  to={`/vehicles/${car.id}`}
                  aria-label={`View details for ${car.brand} ${car.model}`}
                  className="carcraft-card car-card-clickable"
                  style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
                >
                  {/* Vehicle Image - Entire image clickable with smooth hover zoom */}
                  <div style={{ position: 'relative', height: '225px', backgroundColor: '#18181D', overflow: 'hidden' }}>
                    <img
                      src={carImage}
                      alt={`${car.brand} ${car.model}`}
                      loading="lazy"
                      className="car-card-img"
                      onError={(e) => handleVehicleImageError(e, car, 'front')}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                    <div style={{ position: 'absolute', top: '14px', left: '14px', display: 'flex', gap: '8px' }}>
                      <span className="badge-amber" style={{ backdropFilter: 'blur(8px)', backgroundColor: 'rgba(11, 11, 13, 0.78)' }}>
                        {car.year}
                      </span>
                      <span style={{
                        backgroundColor: car.stock_status === 'In Stock' ? 'rgba(20, 83, 45, 0.85)' : 'rgba(120, 53, 15, 0.85)',
                        color: car.stock_status === 'In Stock' ? '#86efac' : '#fde68a',
                        border: `1px solid ${car.stock_status === 'In Stock' ? 'rgba(134, 239, 172, 0.35)' : 'rgba(253, 230, 138, 0.35)'}`,
                        padding: '3px 8px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: '700',
                        textTransform: 'uppercase',
                        backdropFilter: 'blur(8px)',
                      }}>
                        {car.stock_status}
                      </span>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div style={{ padding: '22px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div style={{ fontSize: '12px', color: '#B8B2A6', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      {car.brand} • {car.body_type}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginTop: '6px' }}>
                      <h3 style={{ fontSize: '21px', fontWeight: '800', margin: 0, color: '#FAF7F0' }}>
                        {car.model}
                      </h3>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <div style={{ fontSize: '19px', fontWeight: '800', color: '#F5B041', lineHeight: 1.1 }}>
                          {formatINRCompact(car.price)}
                        </div>
                        <div style={{ fontSize: '11px', color: '#8A8478', marginTop: '2px' }}>
                          {formatINR(car.price)}
                        </div>
                      </div>
                    </div>

                    <div style={{ fontSize: '13px', color: '#B8B2A6', marginTop: '4px' }}>
                      {car.variant}
                    </div>

                    <div style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '14px',
                      marginTop: '16px',
                      padding: '12px 0',
                      borderTop: '1px solid rgba(250, 247, 240, 0.08)',
                      borderBottom: '1px solid rgba(250, 247, 240, 0.08)',
                      fontSize: '13px',
                      color: '#B8B2A6',
                    }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Fuel size={14} color="#F5B041" /> {car.fuel_type}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Gauge size={14} color="#F5B041" /> {car.transmission}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Calendar size={14} color="#F5B041" /> {car.year}
                      </span>
                    </div>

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
                        View Specs, Gallery &amp; Details →
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* =================================================================== */}
      {/* 4. THE CARCRAFT FLAGSHIP SHOWROOM EXPERIENCE (REAL PHOTOGRAPHY)     */}
      {/* =================================================================== */}
      <section style={{
        backgroundColor: '#101014',
        borderTop: '1px solid rgba(250, 247, 240, 0.08)',
        borderBottom: '1px solid rgba(250, 247, 240, 0.08)',
        padding: '74px 24px',
      }}>
        <div style={{ maxWidth: '1320px', margin: '0 auto' }}>
          <div className="row align-items-center g-5">
            <div className="col-12 col-lg-6">
              <div className="editorial-kicker" style={{ marginBottom: '10px' }}>
                Dealership Network
              </div>
              <h2 style={{ fontSize: 'clamp(30px, 3.6vw, 40px)', fontWeight: '800', color: '#FAF7F0', lineHeight: 1.16, marginBottom: '20px' }}>
                Flagship Experience Centers <br />
                <span className="editorial-serif" style={{ color: '#F5B041', fontSize: '1.14em' }}>across Mumbai, Delhi &amp; Bengaluru</span>
              </h2>
              <p style={{ color: '#B8B2A6', fontSize: '15px', lineHeight: 1.72, marginBottom: '24px' }}>
                CarCraft operates climate-controlled experience centers where customers inspect vehicles
                under gallery lighting, schedule doorstep test drives, and receive white-glove delivery anywhere in metro <em className="editorial-serif" style={{ color: '#FAF7F0', fontSize: '18px' }}>India</em>.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '32px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'rgba(245, 176, 65, 0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CheckCircle2 size={16} color="#F5B041" />
                  </div>
                  <span style={{ color: '#FAF7F0', fontSize: '14px', fontWeight: '600' }}>
                    150-Point Technical Certification &amp; Title Guarantee on every vehicle
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'rgba(245, 176, 65, 0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CheckCircle2 size={16} color="#F5B041" />
                  </div>
                  <span style={{ color: '#FAF7F0', fontSize: '14px', fontWeight: '600' }}>
                    At-home doorstep test drives with verified vehicle executive
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'rgba(245, 176, 65, 0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CheckCircle2 size={16} color="#F5B041" />
                  </div>
                  <span style={{ color: '#FAF7F0', fontSize: '14px', fontWeight: '600' }}>
                    Instant online Razorpay reservation with 100% money-back guarantee
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <Link to="/about" className="btn-carcraft-primary" style={{ padding: '12px 28px' }}>
                  Explore Our Centers →
                </Link>
                <Link to="/vehicles" className="btn-carcraft-outline" style={{ padding: '12px 24px' }}>
                  View All Models
                </Link>
              </div>
            </div>

            <div className="col-12 col-lg-6">
              <div style={{ position: 'relative' }}>
                {/* Main Showroom Photo */}
                <div style={{
                  borderRadius: '16px',
                  overflow: 'hidden',
                  border: '1px solid rgba(250, 247, 240, 0.16)',
                  boxShadow: '0 20px 50px rgba(0, 0, 0, 0.7)',
                  height: '380px',
                }}>
                  <img
                    src={showroomImages.flagshipFloor}
                    alt="CarCraft Flagship Showroom"
                    onError={(e) => handleStaticImageError(e, showroomImages.fallback)}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>

                {/* Floating Service Bay Photo Badge */}
                <div style={{
                  position: 'absolute',
                  bottom: '-25px',
                  right: '-15px',
                  width: '240px',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  border: '2px solid #F5B041',
                  boxShadow: '0 12px 30px rgba(0, 0, 0, 0.85)',
                }} className="d-none d-sm-block">
                  <img
                    src={showroomImages.serviceBay}
                    alt="High-Tech Service Bay"
                    onError={(e) => handleStaticImageError(e, showroomImages.fallback)}
                    style={{ width: '100%', height: '140px', objectFit: 'cover' }}
                  />
                  <div style={{ backgroundColor: '#131317', padding: '8px 12px', fontSize: '11px', fontWeight: '700', color: '#FAF7F0' }}>
                    OEM Certified Workshop
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 5. WORKSHOP SERVICES (REAL AUTOMOTIVE SERVICE PHOTOGRAPHY)          */}
      {/* =================================================================== */}
      <section style={{ maxWidth: '1320px', margin: '0 auto', padding: '70px 24px' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          marginBottom: '36px',
          flexWrap: 'wrap',
          gap: '16px',
        }}>
          <div>
            <div className="editorial-kicker" style={{ marginBottom: '6px' }}>
              Certified Workshop
            </div>
            <h2 style={{ fontSize: '32px', fontWeight: '800', margin: 0, color: '#FAF7F0' }}>
              Professional <span className="editorial-serif" style={{ fontSize: '1.15em', color: '#F5B041' }}>Service Care</span>
            </h2>
            <p style={{ color: '#B8B2A6', margin: '6px 0 0', fontSize: '15px' }}>
              Book periodic maintenance and repairs online with immediate Razorpay payment
            </p>
          </div>
          <Link to="/services" style={{ color: '#F5B041', fontWeight: '700', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            All Services ({services.length}+) <ArrowRight size={16} />
          </Link>
        </div>

        <div className="row g-4">
          {services.map((srv) => {
            const photoUrl = getServiceImage(srv.name);
            return (
              <div key={srv.id} className="col-12 col-sm-6 col-lg-3">
                <div className="carcraft-card h-100 d-flex flex-column" style={{ overflow: 'hidden' }}>
                  {/* Service Photo */}
                  <div style={{ position: 'relative', height: '160px', overflow: 'hidden' }}>
                    <img
                      src={photoUrl}
                      alt={srv.name}
                      onError={(e) => handleStaticImageError(e, '/images/services/periodic_maintenance.jpg')}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      backgroundColor: 'rgba(11, 11, 13, 0.85)',
                      color: '#FAF7F0',
                      border: '1px solid rgba(245, 176, 65, 0.3)',
                      padding: '4px 10px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontWeight: '700',
                    }}>
                      {srv.duration || '2 Hours'}
                    </div>
                  </div>

                  <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <h5 style={{ fontSize: '18px', fontWeight: '800', color: '#FAF7F0', marginBottom: '8px' }}>
                      {srv.name}
                    </h5>
                    <p style={{ color: '#B8B2A6', fontSize: '13px', lineHeight: 1.5, flex: 1 }}>
                      {srv.description?.slice(0, 100)}...
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', paddingTop: '12px', borderTop: '1px solid rgba(250, 247, 240, 0.08)' }}>
                      <div style={{ fontSize: '18px', fontWeight: '900', color: '#F5B041' }}>
                        {formatINR(srv.price)}
                      </div>
                      <Link to="/services" className="btn-carcraft-outline" style={{ padding: '7px 16px', fontSize: '12px', fontWeight: '700' }}>
                        Book Now
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 6. GENUINE OEM PARTS & ACCESSORIES TEASER (LOCAL VERIFIED IMAGERY)  */}
      {/* =================================================================== */}
      <section style={{
        backgroundColor: '#101014',
        borderTop: '1px solid rgba(250, 247, 240, 0.08)',
        borderBottom: '1px solid rgba(250, 247, 240, 0.08)',
        padding: '70px 24px',
      }}>
        <div style={{ maxWidth: '1320px', margin: '0 auto' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginBottom: '36px',
            flexWrap: 'wrap',
            gap: '16px',
          }}>
            <div>
              <div className="editorial-kicker" style={{ marginBottom: '6px' }}>
                Direct OEM Sourcing
              </div>
              <h2 style={{ fontSize: '32px', fontWeight: '800', margin: 0, color: '#FAF7F0' }}>
                Certified Parts &amp; <span className="editorial-serif" style={{ fontSize: '1.15em', color: '#F5B041' }}>Spares</span>
              </h2>
              <p style={{ color: '#B8B2A6', margin: '6px 0 0', fontSize: '15px' }}>
                Factory-original brake pads, filters, spark plugs, batteries, and accessories
              </p>
            </div>
            <Link to="/parts" style={{ color: '#F5B041', fontWeight: '700', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              Explore Parts Catalogue <ArrowRight size={16} />
            </Link>
          </div>

          <div className="row g-4">
            {[
              { name: 'Ceramic Brake Pads', cat: 'Brakes', img: partCategoryImages.Brakes, price: '₹2,500' },
              { name: 'High-Flow Air Filter', cat: 'Engine', img: '/images/parts/air_filter.jpg', price: '₹1,200' },
              { name: 'LED Headlight Kit', cat: 'Electrical', img: '/images/parts/headlight.jpg', price: '₹2,800' },
              { name: '7D Diamond Floor Mats', cat: 'Accessories', img: '/images/parts/floor_mat.jpg', price: '₹1,500' },
            ].map((part, idx) => (
              <div key={idx} className="col-12 col-sm-6 col-lg-3">
                <Link to="/parts" className="carcraft-card car-card-clickable h-100 d-block" style={{ overflow: 'hidden' }}>
                  <div style={{ height: '170px', position: 'relative', overflow: 'hidden' }}>
                    <img
                      src={part.img}
                      alt={part.name}
                      className="car-card-img"
                      onError={(e) => handleStaticImageError(e, partCategoryImages.default)}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <span style={{ position: 'absolute', top: '12px', left: '12px', backdropFilter: 'blur(8px)', backgroundColor: 'rgba(11, 11, 13, 0.78)' }} className="badge-amber">
                      {part.cat}
                    </span>
                  </div>
                  <div style={{ padding: '18px' }}>
                    <h5 style={{ fontSize: '16px', fontWeight: '800', color: '#FAF7F0', marginBottom: '6px' }}>
                      {part.name}
                    </h5>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
                      <span style={{ color: '#F5B041', fontWeight: '800', fontSize: '16px' }}>{part.price}</span>
                      <span className="btn-carcraft-outline" style={{ padding: '6px 14px', fontSize: '12px' }}>
                        View Part
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 7. TRUST & QUALITY CERTIFICATION STANDARDS                          */}
      {/* =================================================================== */}
      <section style={{ maxWidth: '1320px', margin: '0 auto', padding: '74px 24px' }}>
        <div style={{ textAlign: 'center', maxWidth: '650px', margin: '0 auto 50px' }}>
          <div className="editorial-kicker" style={{ marginBottom: '8px' }}>
            The CarCraft Standard
          </div>
          <h2 style={{ fontSize: '34px', fontWeight: '800', color: '#FAF7F0' }}>
            Engineered for <span className="editorial-serif" style={{ fontSize: '1.15em', color: '#F5B041' }}>Total Confidence</span>
          </h2>
          <p style={{ color: '#B8B2A6', fontSize: '15px' }}>
            Every vehicle, service package, and spare part follows rigorous multi-tier certification.
          </p>
        </div>

        <div className="row g-4">
          <div className="col-12 col-md-4">
            <div className="carcraft-card p-4 h-100">
              <div style={{
                width: '46px',
                height: '46px',
                borderRadius: '10px',
                backgroundColor: 'rgba(245, 176, 65, 0.14)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '18px',
                border: '1px solid rgba(245, 176, 65, 0.3)',
              }}>
                <ShieldCheck size={26} color="#F5B041" />
              </div>
              <h4 style={{ fontSize: '18px', fontWeight: '700', color: '#FAF7F0' }}>
                150-Point Quality Inspection
              </h4>
              <p style={{ color: '#B8B2A6', fontSize: '14px', lineHeight: 1.6 }}>
                Complete mechanical, electrical, structural, and roadworthiness verification
                performed by certified master technicians.
              </p>
            </div>
          </div>

          <div className="col-12 col-md-4">
            <div className="carcraft-card p-4 h-100">
              <div style={{
                width: '46px',
                height: '46px',
                borderRadius: '10px',
                backgroundColor: 'rgba(245, 176, 65, 0.14)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '18px',
                border: '1px solid rgba(245, 176, 65, 0.3)',
              }}>
                <Award size={26} color="#F5B041" />
              </div>
              <h4 style={{ fontSize: '18px', fontWeight: '700', color: '#FAF7F0' }}>
                Transparent ₹ INR Pricing
              </h4>
              <p style={{ color: '#B8B2A6', fontSize: '14px', lineHeight: 1.6 }}>
                No hidden documentation charges or forced dealer markups.
                Every quote displays clear ₹ Lakhs / Crores and on-road breakdown.
              </p>
            </div>
          </div>

          <div className="col-12 col-md-4">
            <div className="carcraft-card p-4 h-100">
              <div style={{
                width: '46px',
                height: '46px',
                borderRadius: '10px',
                backgroundColor: 'rgba(245, 176, 65, 0.14)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '18px',
                border: '1px solid rgba(245, 176, 65, 0.3)',
              }}>
                <Calendar size={26} color="#F5B041" />
              </div>
              <h4 style={{ fontSize: '18px', fontWeight: '700', color: '#FAF7F0' }}>
                At-Home Test Drives
              </h4>
              <p style={{ color: '#B8B2A6', fontSize: '14px', lineHeight: 1.6 }}>
                Experience your chosen car in your own neighbourhood across major Indian cities.
                Book online in 30 seconds with immediate confirmation.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
