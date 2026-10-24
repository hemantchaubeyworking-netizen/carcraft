import React, { useState, useRef, useEffect } from "react";
import { Car } from "lucide-react";

function CarIntro({ onComplete }) {
  const [stage, setStage] = useState("title");
  const [fadeTitle, setFadeTitle] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    const titleTimer = setTimeout(() => {
      setFadeTitle(true);
      setTimeout(() => {
        setStage("video");
        if (videoRef.current) {
          videoRef.current.currentTime = 0;
          videoRef.current.play().catch((err) => {
            console.log("Autoplay note:", err);
          });
        }
      }, 500);
    }, 1500);

    return () => clearTimeout(titleTimer);
  }, []);

  const handleVideoEnded = () => {
    setStage("transition");
    setTimeout(() => {
      if (onComplete) onComplete();
    }, 500);
  };

  const handleSkip = () => {
    setStage("transition");
    if (videoRef.current) {
      videoRef.current.pause();
    }
    setTimeout(() => {
      if (onComplete) onComplete();
    }, 200);
  };

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "calc(100vh - 68px)",
        background: "radial-gradient(ellipse at center, #0a1324 0%, #050b14 60%, #02040a 100%)",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Top Right SKIP INTRO Button */}
      <button
        onClick={handleSkip}
        style={{
          position: "absolute",
          top: "22px",
          right: "26px",
          zIndex: 50,
          background: "rgba(10, 19, 36, 0.85)",
          backdropFilter: "blur(12px)",
          color: "#ffffff",
          border: "1px solid rgba(56, 189, 248, 0.4)",
          padding: "10px 22px",
          borderRadius: "8px",
          fontWeight: "700",
          fontSize: "13px",
          letterSpacing: "1px",
          cursor: "pointer",
          boxShadow: "0 4px 15px rgba(0, 102, 255, 0.3)",
          transition: "all 0.2s ease",
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.backgroundColor = "#0066ff";
          e.currentTarget.style.transform = "translateY(-1px)";
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.backgroundColor = "rgba(10, 19, 36, 0.85)";
          e.currentTarget.style.transform = "translateY(0)";
        }}
      >
        SKIP INTRO →
      </button>

      {/* Top Left Brand Pill / Watermark Conceal Plate */}
      <div
        style={{
          position: "absolute",
          top: "22px",
          left: "26px",
          zIndex: 50,
          pointerEvents: "none",
        }}
      >
        <div className="carcraft-showroom-badge">
          <Car size={18} color="#38bdf8" />
          <span>CAR<span style={{ color: "#38bdf8" }}>CRAFT</span> • SHOWROOM</span>
        </div>
      </div>

      {/* Title Stage */}
      {stage === "title" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 30,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "radial-gradient(circle at center, #0a1324 0%, #050b14 75%, #02040a 100%)",
            opacity: fadeTitle ? 0 : 1,
            transform: fadeTitle ? "scale(1.03)" : "scale(1)",
            transition: "opacity 0.5s ease, transform 0.5s ease",
            pointerEvents: "none",
          }}
        >
          <h1
            style={{
              fontSize: "clamp(46px, 8vw, 84px)",
              fontWeight: "900",
              letterSpacing: "8px",
              textTransform: "uppercase",
              margin: 0,
              fontFamily: "'Segoe UI', -apple-system, Roboto, sans-serif",
              color: "#ffffff",
              textShadow: "0 4px 25px rgba(0, 102, 255, 0.6)",
            }}
          >
            CAR<span style={{ color: "#38bdf8" }}>CRAFT</span>
          </h1>

          <div
            style={{
              marginTop: "16px",
              fontSize: "clamp(13px, 2vw, 17px)",
              fontWeight: "600",
              letterSpacing: "6px",
              color: "#94a3b8",
              textTransform: "uppercase",
              display: "flex",
              alignItems: "center",
              gap: "16px",
            }}
          >
            <span style={{ width: "36px", height: "2px", background: "#0066ff" }} />
            DRIVE YOUR AMBITION
            <span style={{ width: "36px", height: "2px", background: "#0066ff" }} />
          </div>
        </div>
      )}

      {/* Video Element with Targeted Showroom Lighting Filter */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: stage === "transition" ? 0 : 1,
          transition: "opacity 0.5s ease",
          backgroundColor: "#02040a",
        }}
      >
        <video
          ref={videoRef}
          src="/videos/car.mp4"
          autoPlay
          muted
          playsInline
          preload="auto"
          onEnded={handleVideoEnded}
          className="carcraft-video-graded"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
          }}
        />

        {/* Clean Vignette (No blanket red wash across the whole screen) */}
        <div className="carcraft-hero-vignette" />
      </div>
    </div>
  );
}

export default CarIntro;
