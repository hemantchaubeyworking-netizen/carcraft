import React, { useState } from "react";
import { Link } from "react-router-dom";
import CarIntro from "../components/3d/CarIntro";

function HomePage() {
  const [showIntro, setShowIntro] = useState(true);

  // Featured vehicles matching reference image
  const featuredCars = [
    {
      id: 1,
      name: "Toyota Fortuner",
      price: "₹ 45,20,000",
      fuel: "Diesel",
      transmission: "Automatic",
      year: "2024",
      badge: "New",
      badgeColor: "#0284c7",
      image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: 2,
      name: "Hyundai i20",
      price: "₹ 9,55,000",
      fuel: "Petrol",
      transmission: "Manual",
      year: "2024",
      badge: "Popular",
      badgeColor: "#ef4444",
      image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: 3,
      name: "Tata Nexon",
      price: "₹ 12,50,000",
      fuel: "Petrol",
      transmission: "Automatic",
      year: "2024",
      badge: "Best Value",
      badgeColor: "#10b981",
      image: "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=600&q=80",
    },
  ];

  return (
    <div style={{ backgroundColor: "#0b1120", color: "#f8fafc", minHeight: "100vh" }}>
      {/* Cinematic Intro Stage */}
      {showIntro ? (
        <CarIntro onComplete={() => setShowIntro(false)} />
      ) : (
        <div>
          {/* Top Bar with Replay Intro CTA */}
          <div
            style={{
              backgroundColor: "rgba(15, 23, 42, 0.95)",
              borderBottom: "1px solid rgba(56, 189, 248, 0.2)",
              padding: "10px 28px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "13px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#38bdf8" }}>
              <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#22c55e" }} />
              <strong>CARCRAFT SHOWROOM LIVE</strong>
            </div>
            <button
              onClick={() => setShowIntro(true)}
              style={{
                background: "transparent",
                border: "1px solid rgba(56, 189, 248, 0.4)",
                color: "#e2e8f0",
                padding: "6px 14px",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "12px",
                fontWeight: "600",
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "rgba(56, 189, 248, 0.15)")}
              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
            >
              ↺ Replay Cinematic Intro
            </button>
          </div>

          {/* ================= HERO SECTION ================= */}
          <section
            style={{
              position: "relative",
              padding: "90px 24px",
              background: "radial-gradient(ellipse at 50% 20%, #1e293b 0%, #0f172a 60%, #0b1120 100%)",
              borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
              textAlign: "center",
            }}
          >
            <div style={{ maxWidth: "860px", margin: "0 auto" }}>
              <div
                style={{
                  display: "inline-block",
                  color: "#38bdf8",
                  fontSize: "13px",
                  fontWeight: "700",
                  letterSpacing: "3px",
                  textTransform: "uppercase",
                  marginBottom: "14px",
                }}
              >
                Welcome to the Digital Experience
              </div>
              <h1
                style={{
                  fontSize: "clamp(36px, 5vw, 62px)",
                  fontWeight: "800",
                  letterSpacing: "-0.5px",
                  marginBottom: "18px",
                  color: "#ffffff",
                }}
              >
                Find Your Perfect Vehicle
              </h1>
              <p
                style={{
                  fontSize: "clamp(15px, 2vw, 19px)",
                  color: "#94a3b8",
                  maxWidth: "680px",
                  margin: "0 auto 36px",
                  lineHeight: 1.6,
                }}
              >
                Explore the latest cars, genuine parts and reliable service — all in one place.
              </p>

              {/* Search Bar matching reference image */}
              <div
                style={{
                  display: "flex",
                  maxWidth: "620px",
                  margin: "0 auto 32px",
                  background: "rgba(15, 23, 42, 0.8)",
                  borderRadius: "12px",
                  border: "1px solid rgba(56, 189, 248, 0.3)",
                  padding: "6px",
                  boxShadow: "0 8px 30px rgba(0, 0, 0, 0.4)",
                }}
              >
                <input
                  type="text"
                  placeholder="Search by brand, model, or keyword..."
                  style={{
                    flex: 1,
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    padding: "10px 18px",
                    color: "#ffffff",
                    fontSize: "15px",
                  }}
                />
                <button
                  style={{
                    backgroundColor: "#0284c7",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "8px",
                    padding: "10px 26px",
                    fontWeight: "700",
                    fontSize: "14px",
                    cursor: "pointer",
                  }}
                >
                  Search
                </button>
              </div>

              {/* Action Buttons */}
              <div style={{ display: "flex", gap: "16px", justifyContent: "center" }}>
                <Link
                  to="/vehicles"
                  style={{
                    backgroundColor: "#ef4444",
                    color: "#ffffff",
                    padding: "13px 32px",
                    borderRadius: "8px",
                    fontWeight: "700",
                    fontSize: "15px",
                    textDecoration: "none",
                    boxShadow: "0 4px 20px rgba(239, 68, 68, 0.35)",
                  }}
                >
                  Browse Cars
                </Link>
                <Link
                  to="/services"
                  style={{
                    backgroundColor: "transparent",
                    color: "#ffffff",
                    border: "1px solid rgba(255, 255, 255, 0.3)",
                    padding: "13px 32px",
                    borderRadius: "8px",
                    fontWeight: "600",
                    fontSize: "15px",
                    textDecoration: "none",
                  }}
                >
                  Book Service
                </Link>
              </div>
            </div>
          </section>

          {/* ================= FEATURED VEHICLES SECTION ================= */}
          <section style={{ maxWidth: "1240px", margin: "0 auto", padding: "70px 24px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "36px",
              }}
            >
              <div>
                <h2 style={{ fontSize: "28px", fontWeight: "800", margin: 0 }}>Featured Vehicles</h2>
                <p style={{ color: "#94a3b8", margin: "6px 0 0", fontSize: "14px" }}>
                  Hand-picked performance and luxury vehicles ready for delivery
                </p>
              </div>
              <Link
                to="/vehicles"
                style={{
                  color: "#38bdf8",
                  fontWeight: "700",
                  fontSize: "14px",
                  textDecoration: "none",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                View All →
              </Link>
            </div>

            {/* Vehicle Cards Grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                gap: "28px",
              }}
            >
              {featuredCars.map((car) => (
                <div
                  key={car.id}
                  style={{
                    backgroundColor: "#131b2e",
                    borderRadius: "14px",
                    overflow: "hidden",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.3)",
                    transition: "transform 0.25s ease, border-color 0.25s ease",
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.borderColor = "rgba(56, 189, 248, 0.4)";
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                  }}
                >
                  <div style={{ position: "relative", height: "200px", overflow: "hidden" }}>
                    <img
                      src={car.image}
                      alt={car.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                    <span
                      style={{
                        position: "absolute",
                        top: "14px",
                        left: "14px",
                        backgroundColor: car.badgeColor,
                        color: "#fff",
                        padding: "4px 12px",
                        borderRadius: "6px",
                        fontSize: "11px",
                        fontWeight: "700",
                        textTransform: "uppercase",
                        letterSpacing: "0.5px",
                      }}
                    >
                      {car.badge}
                    </span>
                  </div>

                  <div style={{ padding: "20px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                      <h3 style={{ fontSize: "19px", fontWeight: "700", margin: 0 }}>{car.name}</h3>
                      <div style={{ fontSize: "18px", fontWeight: "800", color: "#38bdf8" }}>{car.price}</div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        gap: "14px",
                        marginTop: "14px",
                        fontSize: "13px",
                        color: "#94a3b8",
                      }}
                    >
                      <span>⛽ {car.fuel}</span>
                      <span>⚙️ {car.transmission}</span>
                      <span>📅 {car.year}</span>
                    </div>

                    <div style={{ marginTop: "20px" }}>
                      <Link
                        to={`/vehicles/${car.id}`}
                        style={{
                          display: "block",
                          textAlign: "center",
                          backgroundColor: "rgba(56, 189, 248, 0.12)",
                          color: "#38bdf8",
                          border: "1px solid rgba(56, 189, 248, 0.3)",
                          padding: "10px",
                          borderRadius: "8px",
                          fontWeight: "700",
                          fontSize: "13px",
                          textDecoration: "none",
                          transition: "all 0.2s ease",
                        }}
                        onMouseOver={(e) => {
                          e.currentTarget.style.backgroundColor = "#0284c7";
                          e.currentTarget.style.color = "#ffffff";
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.backgroundColor = "rgba(56, 189, 248, 0.12)";
                          e.currentTarget.style.color = "#38bdf8";
                        }}
                      >
                        View Details →
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default HomePage;
