import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { vehicleService } from '../services/vehicleService';
import { serviceService } from '../services/serviceService';
import { formatINR } from '../utils/formatters';
import { 
  categoryImages, 
  showroomImages, 
  getServiceImage, 
  partCategoryImages,
  getAccurateVehicleImage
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
    <div style={{ backgroundColor: '#030712', color: '#f8fafc', minHeight: '100vh' }}>
      {/* Fullscreen 3D Showroom Modal */}
      {fullscreenShowroom && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, backgroundColor: '#000' }}>
          <CarIntro onComplete={() => setFullscreenShowroom(false)} />
        </div>
      )}

      {/* Top Dealership Notification Bar */}
      <div style={{
        backgroundColor: '#050b14',
        borderBottom: '1px solid rgba(56, 189, 248, 0.12)',
        padding: '8px 24px',
        fontSize: '13px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#0066ff', boxShadow: '0 0 8px #0066ff' }} />
          <span style={{ color: '#cbd5e1', fontWeight: '500' }}>
            CarCraft Certified Showroom • 2026 Fleet Delivered Across India Hubs
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            onClick={() => setFullscreenShowroom(true)}
            style={{
              background: 'transparent',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              color: '#38bdf8',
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
      {/* HERO SECTION WITH REAL-TIME COLOR GRADED AUTOMOTIVE SHOWROOM VIDEO  */}
      {/* =================================================================== */}
      <section style={{
        position: 'relative',
        minHeight: '84vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        borderBottom: '1px solid rgba(56, 189, 248, 0.12)',
        backgroundColor: '#02040a',
      }}>
        {/* Background Video with Targeted Green-to-Red Lighting Filter */}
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
            className="carcraft-video-graded"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: 'scale(1.01)',
            }}
          />

          {/* Clean Dealership Vignette - No blanket red overlay */}
          <div className="carcraft-hero-vignette" />

          {/* Architectural CarCraft Logo Badge Concealing Watermark Region */}
          <div style={{
            position: 'absolute',
            top: '24px',
            left: '24px',
            zIndex: 12,
            pointerEvents: 'none',
          }}>
            <div className="carcraft-showroom-badge">
              <Car size={18} color="#38bdf8" />
              <span>CAR<span style={{ color: '#38bdf8' }}>CRAFT</span> • SHOWROOM</span>
            </div>
          </div>

          {/* Discreet Lower Right Verification Badge */}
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
              backgroundColor: 'rgba(5, 11, 20, 0.88)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              borderRadius: '8px',
              padding: '6px 14px',
              fontSize: '11px',
              fontWeight: '700',
              letterSpacing: '1px',
              color: '#94a3b8',
              textTransform: 'uppercase',
              backdropFilter: 'blur(8px)',
            }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#0066ff' }} />
              CarCraft Flagship Hub • Mumbai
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
              backgroundColor: 'rgba(10, 19, 36, 0.85)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              color: '#ffffff',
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
            {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} color="#38bdf8" />}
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
            backgroundColor: 'rgba(10, 19, 36, 0.9)',
            border: '1px solid rgba(56, 189, 248, 0.4)',
            color: '#38bdf8',
            padding: '7px 20px',
            borderRadius: '999px',
            fontSize: '12px',
            fontWeight: '700',
            letterSpacing: '1.2px',
            textTransform: 'uppercase',
            marginBottom: '22px',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.6)',
          }}>
            <Sparkles size={14} color="#38bdf8" /> Certified Digital Automotive Dealership
          </div>

          <h1 style={{
            fontSize: 'clamp(36px, 5.5vw, 68px)',
            fontWeight: '900',
            letterSpacing: '-1px',
            lineHeight: 1.12,
            marginBottom: '18px',
            color: '#ffffff',
            textShadow: '0 4px 30px rgba(0, 0, 0, 0.9)',
          }}>
            PRECISION CRAFTED <br />
            <span style={{ color: '#38bdf8' }}>INDIAN MOTORING</span>
          </h1>

          <p style={{
            fontSize: 'clamp(16px, 2vw, 19px)',
            color: '#e2e8f0',
            maxWidth: '720px',
            margin: '0 auto 34px',
            lineHeight: 1.6,
            textShadow: '0 2px 10px rgba(0, 0, 0, 0.8)',
          }}>
            Experience verified new & certified pre-owned vehicles with 3-angle visualizers, 
            at-home test drive booking, and verified Razorpay instant settlement.
          </p>

          {/* Quick Inventory Search */}
          <form onSubmit={handleSearchSubmit} style={{
            display: 'flex',
            maxWidth: '680px',
            margin: '0 auto 30px',
            backgroundColor: 'rgba(10, 19, 36, 0.94)',
            borderRadius: '12px',
            border: '1px solid rgba(56, 189, 248, 0.25)',
            padding: '6px',
            boxShadow: '0 12px 40px rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(12px)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', paddingLeft: '14px', color: '#94a3b8' }}>
              <Search size={20} />
            </div>
            <input
              type="text"
              placeholder="Search by brand, model or fuel (e.g. Fortuner, Thar, Harrier, Creta)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                flex: 1,
                backgroundColor: 'transparent',
                border: 'none',
                outline: 'none',
                padding: '12px 16px',
                color: '#ffffff',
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
      {/* 2. VISUAL AUTOMOTIVE CATEGORIES (HIGH RESOLUTION REAL PHOTOGRAPHY)  */}
      {/* =================================================================== */}
      <section style={{ maxWidth: '1320px', margin: '0 auto', padding: '60px 24px 30px' }}>
        <div style={{ marginBottom: '28px' }}>
          <div style={{ color: '#38bdf8', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1.2px', marginBottom: '4px' }}>
            Curated Categories
          </div>
          <h2 style={{ fontSize: '28px', fontWeight: '800', color: '#ffffff', margin: 0 }}>
            Browse By Vehicle Class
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
                style={{
                  display: 'block',
                  position: 'relative',
                  height: '240px',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  border: '1px solid rgba(56, 189, 248, 0.15)',
                  textDecoration: 'none',
                  transition: 'all 0.3s ease',
                }}
                className="carcraft-card"
              >
                <img
                  src={cat.img}
                  alt={cat.title}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transition: 'transform 0.4s ease',
                  }}
                  onMouseOver={(e) => { e.currentTarget.style.transform = 'scale(1.05)'; }}
                  onMouseOut={(e) => { e.currentTarget.style.transform = 'scale(1.0)'; }}
                />
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, rgba(3, 7, 18, 0.15) 0%, rgba(3, 7, 18, 0.85) 85%, #030712 100%)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  padding: '20px',
                }}>
                  <span style={{ fontSize: '11px', color: '#38bdf8', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    {cat.count}
                  </span>
                  <h4 style={{ fontSize: '19px', fontWeight: '800', color: '#ffffff', margin: '4px 0 2px' }}>
                    {cat.title}
                  </h4>
                  <p style={{ fontSize: '12px', color: '#94a3b8', margin: 0, lineHeight: 1.4 }}>
                    {cat.desc}
                  </p>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 3. FEATURED INVENTORY (MODEL-SPECIFIC AUTHENTIC VEHICLE IMAGES)     */}
      {/* =================================================================== */}
      <section style={{ maxWidth: '1320px', margin: '0 auto', padding: '60px 24px' }}>
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          marginBottom: '36px',
          gap: '16px',
        }}>
          <div>
            <div style={{ color: '#38bdf8', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>
              Hand-Picked Inventory
            </div>
            <h2 style={{ fontSize: '32px', fontWeight: '800', margin: 0, color: '#ffffff' }}>
              Featured Vehicles
            </h2>
            <p style={{ color: '#94a3b8', margin: '6px 0 0', fontSize: '15px' }}>
              Ready for immediate delivery with full manufacturer warranty and verified titles
            </p>
          </div>
          <Link
            to="/vehicles"
            style={{
              color: '#38bdf8',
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
            <div className="spinner-border text-primary" role="status" />
            <p style={{ marginTop: '14px', color: '#94a3b8' }}>Loading featured vehicles...</p>
          </div>
        ) : error ? (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            backgroundColor: '#0a1120',
            borderRadius: '12px',
            border: '1px solid rgba(56, 189, 248, 0.2)',
          }}>
            <p style={{ color: '#38bdf8' }}>{error}</p>
            <Link to="/vehicles" className="btn-carcraft-primary">View Vehicles</Link>
          </div>
        ) : featuredVehicles.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
            No vehicles currently marked as featured.
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: '28px',
          }}>
            {featuredVehicles.map((car) => {
              const carImage = getAccurateVehicleImage(car, 'front');
              return (
                <div
                  key={car.id}
                  className="carcraft-card"
                  style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
                >
                  {/* Vehicle Image - Guaranteed to match vehicle model */}
                  <div style={{ position: 'relative', height: '220px', backgroundColor: '#070d18' }}>
                    <img
                      src={carImage}
                      alt={`${car.brand} ${car.model}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div style={{ position: 'absolute', top: '14px', left: '14px', display: 'flex', gap: '8px' }}>
                      <span className="badge-blue">
                        Year: {car.year}
                      </span>
                      <span style={{
                        backgroundColor: car.stock_status === 'In Stock' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(234, 179, 8, 0.2)',
                        color: car.stock_status === 'In Stock' ? '#4ade80' : '#fde047',
                        border: `1px solid ${car.stock_status === 'In Stock' ? 'rgba(34, 197, 94, 0.4)' : 'rgba(234, 179, 8, 0.4)'}`,
                        padding: '3px 8px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: '700',
                        textTransform: 'uppercase',
                      }}>
                        {car.stock_status}
                      </span>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div style={{ padding: '22px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div style={{ fontSize: '13px', color: '#94a3b8', fontWeight: '600', textTransform: 'uppercase' }}>
                      {car.brand} • {car.body_type}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '4px' }}>
                      <h3 style={{ fontSize: '20px', fontWeight: '800', margin: 0, color: '#ffffff' }}>
                        {car.model}
                      </h3>
                      <div style={{ fontSize: '19px', fontWeight: '900', color: '#38bdf8' }}>
                        {formatINR(car.price)}
                      </div>
                    </div>

                    <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>
                      {car.variant}
                    </div>

                    <div style={{
                      display: 'flex',
                      gap: '14px',
                      marginTop: '16px',
                      padding: '12px 0',
                      borderTop: '1px solid rgba(56, 189, 248, 0.1)',
                      borderBottom: '1px solid rgba(56, 189, 248, 0.1)',
                      fontSize: '13px',
                      color: '#94a3b8',
                    }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Fuel size={14} color="#38bdf8" /> {car.fuel_type}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Gauge size={14} color="#38bdf8" /> {car.transmission}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        📅 {car.year}
                      </span>
                    </div>

                    <div style={{ marginTop: 'auto', paddingTop: '20px' }}>
                      <Link
                        to={`/vehicles/${car.id}`}
                        className="btn-carcraft-outline"
                        style={{
                          display: 'block',
                          textAlign: 'center',
                          fontSize: '14px',
                          fontWeight: '700',
                        }}
                      >
                        View 3-Angle Views & Details →
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* =================================================================== */}
      {/* 4. THE CARCRAFT FLAGSHIP SHOWROOM EXPERIENCE (REAL PHOTOGRAPHY)     */}
      {/* =================================================================== */}
      <section style={{
        backgroundColor: '#050b14',
        borderTop: '1px solid rgba(56, 189, 248, 0.12)',
        borderBottom: '1px solid rgba(56, 189, 248, 0.12)',
        padding: '70px 24px',
      }}>
        <div style={{ maxWidth: '1320px', margin: '0 auto' }}>
          <div className="row align-items-center g-5">
            <div className="col-12 col-lg-6">
              <div style={{ color: '#38bdf8', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>
                Dealership Network
              </div>
              <h2 style={{ fontSize: '36px', fontWeight: '900', color: '#ffffff', lineHeight: 1.2, marginBottom: '20px' }}>
                Flagship Experience Centers <br />
                <span style={{ color: '#38bdf8' }}>Across Mumbai, Delhi & Bengaluru</span>
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '15px', lineHeight: 1.7, marginBottom: '24px' }}>
                CarCraft operates state-of-the-art climate-controlled experience centers where customers 
                can inspect vehicles in high-definition studio lighting, conduct computerized test-drives, 
                and receive white-glove delivery directly to their driveway.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '32px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'rgba(0, 102, 255, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CheckCircle2 size={16} color="#38bdf8" />
                  </div>
                  <span style={{ color: '#f3f4f6', fontSize: '14px', fontWeight: '600' }}>
                    150-Point Technical Certification & Title Guarantee on every vehicle
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'rgba(0, 102, 255, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CheckCircle2 size={16} color="#38bdf8" />
                  </div>
                  <span style={{ color: '#f3f4f6', fontSize: '14px', fontWeight: '600' }}>
                    At-home doorstep test drives with verified vehicle executive
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'rgba(0, 102, 255, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CheckCircle2 size={16} color="#38bdf8" />
                  </div>
                  <span style={{ color: '#f3f4f6', fontSize: '14px', fontWeight: '600' }}>
                    Instant online Razorpay reservation with 100% money-back guarantee
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px' }}>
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
                  border: '1px solid rgba(56, 189, 248, 0.2)',
                  boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8)',
                  height: '380px',
                }}>
                  <img
                    src={showroomImages.flagshipFloor}
                    alt="CarCraft Flagship Showroom"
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
                  border: '2px solid #0066ff',
                  boxShadow: '0 12px 30px rgba(0, 0, 0, 0.9)',
                }} className="d-none d-sm-block">
                  <img
                    src={showroomImages.serviceBay}
                    alt="High-Tech Service Bay"
                    style={{ width: '100%', height: '140px', objectFit: 'cover' }}
                  />
                  <div style={{ backgroundColor: '#0a1120', padding: '8px 12px', fontSize: '11px', fontWeight: '700', color: '#fff' }}>
                    🔧 OEM Certified Workshop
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
            <div style={{ color: '#38bdf8', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>
              Certified Workshop
            </div>
            <h2 style={{ fontSize: '32px', fontWeight: '800', margin: 0, color: '#ffffff' }}>
              Professional Automotive Services
            </h2>
            <p style={{ color: '#94a3b8', margin: '6px 0 0', fontSize: '15px' }}>
              Book periodic maintenance and repairs online with immediate Razorpay payment
            </p>
          </div>
          <Link to="/services" style={{ color: '#38bdf8', fontWeight: '700', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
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
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      backgroundColor: 'rgba(10, 17, 32, 0.85)',
                      color: '#ffffff',
                      border: '1px solid rgba(56, 189, 248, 0.25)',
                      padding: '4px 10px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontWeight: '700',
                    }}>
                      ⏱ {srv.duration || '2 Hours'}
                    </div>
                  </div>

                  <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <h5 style={{ fontSize: '18px', fontWeight: '800', color: '#ffffff', marginBottom: '8px' }}>
                      {srv.name}
                    </h5>
                    <p style={{ color: '#94a3b8', fontSize: '13px', lineHeight: 1.5, flex: 1 }}>
                      {srv.description?.slice(0, 100)}...
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', paddingTop: '12px', borderTop: '1px solid rgba(56, 189, 248, 0.1)' }}>
                      <div style={{ fontSize: '18px', fontWeight: '900', color: '#38bdf8' }}>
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
      {/* 6. GENUINE OEM PARTS & ACCESSORIES TEASER (REAL PRODUCT IMAGERY)    */}
      {/* =================================================================== */}
      <section style={{
        backgroundColor: '#050b14',
        borderTop: '1px solid rgba(56, 189, 248, 0.12)',
        borderBottom: '1px solid rgba(56, 189, 248, 0.12)',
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
              <div style={{ color: '#38bdf8', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>
                Direct OEM Sourcing
              </div>
              <h2 style={{ fontSize: '32px', fontWeight: '800', margin: 0, color: '#ffffff' }}>
                Certified Parts & Performance Spares
              </h2>
              <p style={{ color: '#94a3b8', margin: '6px 0 0', fontSize: '15px' }}>
                Factory-original brake pads, filters, spark plugs, batteries, and accessories
              </p>
            </div>
            <Link to="/parts" style={{ color: '#38bdf8', fontWeight: '700', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              Explore Parts Catalogue <ArrowRight size={16} />
            </Link>
          </div>

          <div className="row g-4">
            {[
              { name: 'Ceramic Brake Pads', cat: 'Brakes', img: partCategoryImages.Brakes, price: '₹2,500' },
              { name: 'High-Flow Air Filter', cat: 'Engine', img: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=800&q=80', price: '₹1,200' },
              { name: 'LED Headlight Kit', cat: 'Electrical', img: 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=800&q=80', price: '₹2,800' },
              { name: '7D Diamond Floor Mats', cat: 'Accessories', img: 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=800&q=80', price: '₹1,500' },
            ].map((part, idx) => (
              <div key={idx} className="col-12 col-sm-6 col-lg-3">
                <div className="carcraft-card h-100" style={{ overflow: 'hidden' }}>
                  <div style={{ height: '170px', position: 'relative' }}>
                    <img src={part.img} alt={part.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <span style={{ position: 'absolute', top: '12px', left: '12px' }} className="badge-blue">
                      {part.cat}
                    </span>
                  </div>
                  <div style={{ padding: '18px' }}>
                    <h5 style={{ fontSize: '16px', fontWeight: '800', color: '#fff', marginBottom: '6px' }}>
                      {part.name}
                    </h5>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
                      <span style={{ color: '#38bdf8', fontWeight: '800', fontSize: '16px' }}>{part.price}</span>
                      <Link to="/parts" className="btn-carcraft-outline" style={{ padding: '6px 14px', fontSize: '12px' }}>
                        View Part
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 7. TRUST & QUALITY CERTIFICATION STANDARDS                          */}
      {/* =================================================================== */}
      <section style={{ maxWidth: '1320px', margin: '0 auto', padding: '70px 24px' }}>
        <div style={{ textAlign: 'center', maxWidth: '650px', margin: '0 auto 50px' }}>
          <div style={{ color: '#38bdf8', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>
            The CarCraft Standard
          </div>
          <h2 style={{ fontSize: '32px', fontWeight: '800', color: '#ffffff' }}>
            Engineered For Total Confidence
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '15px' }}>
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
                backgroundColor: 'rgba(0, 102, 255, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '18px',
                border: '1px solid rgba(56, 189, 248, 0.3)',
              }}>
                <ShieldCheck size={26} color="#38bdf8" />
              </div>
              <h4 style={{ fontSize: '18px', fontWeight: '700', color: '#ffffff' }}>
                150-Point Quality Inspection
              </h4>
              <p style={{ color: '#94a3b8', fontSize: '14px', lineHeight: 1.6 }}>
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
                backgroundColor: 'rgba(0, 102, 255, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '18px',
                border: '1px solid rgba(56, 189, 248, 0.3)',
              }}>
                <Award size={26} color="#38bdf8" />
              </div>
              <h4 style={{ fontSize: '18px', fontWeight: '700', color: '#ffffff' }}>
                Transparent INR Pricing
              </h4>
              <p style={{ color: '#94a3b8', fontSize: '14px', lineHeight: 1.6 }}>
                No hidden documentation charges or forced dealer markups. 
                Every quote includes all taxes and transparent on-road breakdown.
              </p>
            </div>
          </div>

          <div className="col-12 col-md-4">
            <div className="carcraft-card p-4 h-100">
              <div style={{
                width: '46px',
                height: '46px',
                borderRadius: '10px',
                backgroundColor: 'rgba(0, 102, 255, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '18px',
                border: '1px solid rgba(56, 189, 248, 0.3)',
              }}>
                <Calendar size={26} color="#38bdf8" />
              </div>
              <h4 style={{ fontSize: '18px', fontWeight: '700', color: '#ffffff' }}>
                At-Home Test Drives
              </h4>
              <p style={{ color: '#94a3b8', fontSize: '14px', lineHeight: 1.6 }}>
                Experience your chosen car in your own neighborhood. 
                Book online in 30 seconds with immediate confirmation.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
