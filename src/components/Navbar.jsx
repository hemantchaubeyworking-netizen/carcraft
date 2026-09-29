import React from "react";
import { Link, useLocation } from "react-router-dom";

export default function Navbar({ onReplayIntro }) {
  const location = useLocation();

  const navLinks = [
    { label: "Home", path: "/" },
    { label: "Vehicles", path: "/vehicles" },
    { label: "Parts", path: "/parts" },
    { label: "Services", path: "/services" },
    { label: "About", path: "/about" },
  ];

  const isActive = (path) => {
    if (path === "/" && location.pathname === "/") return true;
    if (path !== "/" && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <nav
      className="navbar navbar-expand-lg px-3 px-lg-4"
      style={{
        backgroundColor: "rgba(6, 11, 22, 0.92)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(56, 189, 248, 0.15)",
        position: "sticky",
        top: 0,
        zIndex: 1000,
        transition: "all 0.3s ease",
      }}
    >
      <div className="container-fluid px-0">
        {/* CarCraft Brand Logo */}
        <Link
          to="/"
          className="navbar-brand d-flex align-items-center gap-2"
          style={{ textDecoration: "none" }}
        >
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "8px",
              background: "linear-gradient(135deg, #0284c7 0%, #00d4ff 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 16px rgba(0, 212, 255, 0.4)",
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#030712"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
              <circle cx="7" cy="17" r="2" />
              <path d="M9 17h6" />
              <circle cx="17" cy="17" r="2" />
            </svg>
          </div>
          <span
            style={{
              fontFamily: "'Syncopate', sans-serif",
              fontWeight: "800",
              fontSize: "1.3rem",
              letterSpacing: "3px",
              color: "#ffffff",
              textTransform: "uppercase",
            }}
          >
            CAR<span style={{ color: "#00d4ff" }}>CRAFT</span>
          </span>
        </Link>

        {/* Mobile Toggle Button */}
        <button
          className="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#carcraftNavbar"
          aria-controls="carcraftNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
          style={{
            background: "rgba(14, 25, 51, 0.8)",
            padding: "8px 12px",
            borderRadius: "6px",
          }}
        >
          <span className="navbar-toggler-icon" style={{ filter: "invert(1)" }}></span>
        </button>

        {/* Navigation Links and Action Buttons */}
        <div className="collapse navbar-collapse" id="carcraftNavbar">
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0 gap-1 gap-lg-2">
            {navLinks.map((link) => (
              <li className="nav-item" key={link.path}>
                <Link
                  className={`nav-link px-3 py-2 rounded-2 ${isActive(link.path) ? "active" : ""}`}
                  to={link.path}
                  style={{
                    color: isActive(link.path) ? "#00d4ff" : "#cbd5e1",
                    fontWeight: isActive(link.path) ? "600" : "500",
                    fontSize: "0.95rem",
                    letterSpacing: "0.5px",
                    background: isActive(link.path)
                      ? "rgba(0, 212, 255, 0.08)"
                      : "transparent",
                    border: isActive(link.path)
                      ? "1px solid rgba(0, 212, 255, 0.25)"
                      : "1px solid transparent",
                    transition: "all 0.2s ease",
                  }}
                  onMouseOver={(e) => {
                    if (!isActive(link.path)) {
                      e.currentTarget.style.color = "#ffffff";
                      e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
                    }
                  }}
                  onMouseOut={(e) => {
                    if (!isActive(link.path)) {
                      e.currentTarget.style.color = "#cbd5e1";
                      e.currentTarget.style.background = "transparent";
                    }
                  }}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Right Action Icons & Auth */}
          <div className="d-flex align-items-center gap-2 mt-3 mt-lg-0">
            {/* Replay Cinematic Intro button */}
            {onReplayIntro && (
              <button
                onClick={onReplayIntro}
                title="Replay Cinematic 3D Intro"
                style={{
                  background: "rgba(10, 18, 36, 0.8)",
                  border: "1px solid rgba(56, 189, 248, 0.3)",
                  color: "#38bdf8",
                  padding: "7px 14px",
                  borderRadius: "8px",
                  fontSize: "12px",
                  fontWeight: "600",
                  letterSpacing: "0.5px",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  transition: "all 0.2s ease",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.borderColor = "#00d4ff";
                  e.currentTarget.style.color = "#ffffff";
                  e.currentTarget.style.background = "rgba(2, 132, 199, 0.25)";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.borderColor = "rgba(56, 189, 248, 0.3)";
                  e.currentTarget.style.color = "#38bdf8";
                  e.currentTarget.style.background = "rgba(10, 18, 36, 0.8)";
                }}
              >
                <span>↺</span>
                <span className="d-none d-md-inline">Replay Intro</span>
              </button>
            )}

            {/* Quick Dealer / Admin Link */}
            <Link
              to="/dealer"
              style={{
                background: "rgba(14, 25, 51, 0.7)",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                color: "#94a3b8",
                padding: "7px 14px",
                borderRadius: "8px",
                fontSize: "12px",
                fontWeight: "600",
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                transition: "all 0.2s ease",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.color = "#ffffff";
                e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.25)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.color = "#94a3b8";
                e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)";
              }}
            >
              Dealer Portal
            </Link>

            {/* Login Link */}
            <Link
              className="btn-glass py-2 px-3"
              to="/login"
              style={{ fontSize: "13px" }}
            >
              Login
            </Link>

            {/* Sign Up Button */}
            <Link
              className="btn-electric py-2 px-3"
              to="/signup"
              style={{ fontSize: "13px" }}
            >
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}