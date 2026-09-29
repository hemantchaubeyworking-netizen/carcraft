import React, { useState, useRef, useEffect } from "react";

function CarIntro({ onComplete }) {
  // Intro stages: 'title' (0 - 1.8s) -> 'video' (playing car.mp4) -> 'transition' -> 'done'
  const [stage, setStage] = useState("title");
  const [fadeTitle, setFadeTitle] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    // Step 1: Title display for 1.6s, then smooth fade into car sequence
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
    }, 1600);

    return () => clearTimeout(titleTimer);
  }, []);

  const handleVideoEnded = () => {
    setStage("transition");
    setTimeout(() => {
      if (onComplete) onComplete();
    }, 600);
  };

  const handleSkip = () => {
    setStage("transition");
    if (videoRef.current) {
      videoRef.current.pause();
    }
    setTimeout(() => {
      if (onComplete) onComplete();
    }, 300);
  };

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "calc(100vh - 68px)",
        background: "radial-gradient(ellipse at center, #0f172a 0%, #090e1c 55%, #030712 100%)",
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
          background: "rgba(15, 23, 42, 0.8)",
          backdropFilter: "blur(12px)",
          color: "#ffffff",
          border: "1px solid rgba(56, 189, 248, 0.5)",
          padding: "10px 22px",
          borderRadius: "8px",
          fontWeight: "700",
          fontSize: "13px",
          letterSpacing: "1.5px",
          cursor: "pointer",
          boxShadow: "0 0 20px rgba(14, 165, 233, 0.3)",
          transition: "all 0.25s ease",
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.backgroundColor = "#0284c7";
          e.currentTarget.style.borderColor = "#38bdf8";
          e.currentTarget.style.boxShadow = "0 0 30px rgba(56, 189, 248, 0.6)";
          e.currentTarget.style.transform = "translateY(-1px)";
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.backgroundColor = "rgba(15, 23, 42, 0.8)";
          e.currentTarget.style.borderColor = "rgba(56, 189, 248, 0.5)";
          e.currentTarget.style.boxShadow = "0 0 20px rgba(14, 165, 233, 0.3)";
          e.currentTarget.style.transform = "translateY(0)";
        }}
      >
        SKIP INTRO →
      </button>

      {/* Top Left Brand Pill */}
      <div
        style={{
          position: "absolute",
          top: "22px",
          left: "26px",
          zIndex: 50,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            background: "rgba(15, 23, 42, 0.75)",
            backdropFilter: "blur(12px)",
            padding: "8px 16px",
            borderRadius: "999px",
            border: "1px solid rgba(56, 189, 248, 0.25)",
            fontSize: "12px",
            letterSpacing: "1px",
            color: "#94a3b8",
            fontWeight: "600",
            textTransform: "uppercase",
          }}
        >
          <span
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              backgroundColor: "#38bdf8",
              boxShadow: "0 0 12px #38bdf8",
            }}
          />
          CARCRAFT • Cinematic Automotive Experience
        </div>
      </div>

      {/* ================= STEP 1: CARCRAFT Title Screen ================= */}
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
            background: "radial-gradient(circle at center, #0f172a 0%, #070b16 70%, #020617 100%)",
            opacity: fadeTitle ? 0 : 1,
            transform: fadeTitle ? "scale(1.05)" : "scale(1)",
            transition: "opacity 0.5s ease, transform 0.5s ease",
            pointerEvents: "none",
          }}
        >
          {/* Subtle Electric Blue Halo behind logo */}
          <div
            style={{
              position: "absolute",
              width: "480px",
              height: "220px",
              background: "radial-gradient(ellipse at center, rgba(14, 165, 233, 0.35) 0%, rgba(30, 58, 138, 0.15) 50%, transparent 75%)",
              filter: "blur(40px)",
              zIndex: -1,
            }}
          />

          {/* CARCRAFT Main Title */}
          <h1
            style={{
              fontSize: "clamp(46px, 8vw, 84px)",
              fontWeight: "900",
              letterSpacing: "12px",
              textTransform: "uppercase",
              margin: 0,
              fontFamily: "'Segoe UI', -apple-system, Roboto, sans-serif",
              background: "linear-gradient(135deg, #ffffff 30%, #cbd5e1 60%, #38bdf8 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              filter: "drop-shadow(0 0 25px rgba(56, 189, 248, 0.4))",
            }}
          >
            CAR<span style={{ color: "#38bdf8", WebkitTextFillColor: "#38bdf8" }}>CRAFT</span>
          </h1>

          {/* Subtitle: DRIVE YOUR DREAMS */}
          <div
            style={{
              marginTop: "16px",
              fontSize: "clamp(13px, 2.2vw, 18px)",
              fontWeight: "600",
              letterSpacing: "8px",
              color: "#94a3b8",
              textTransform: "uppercase",
              display: "flex",
              alignItems: "center",
              gap: "16px",
            }}
          >
            <span style={{ width: "36px", height: "1px", background: "linear-gradient(90deg, transparent, #38bdf8)" }} />
            DRIVE YOUR DREAMS
            <span style={{ width: "36px", height: "1px", background: "linear-gradient(90deg, #38bdf8, transparent)" }} />
          </div>
        </div>
      )}

      {/* ================= STEP 2 & 3: Video Element + Premium Color Grading ================= */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: stage === "transition" ? 0 : 1,
          transition: "opacity 0.6s ease",
        }}
      >
        {/* Source Video */}
        <video
          ref={videoRef}
          src="/videos/car.mp4"
          autoPlay
          muted
          playsInline
          preload="auto"
          onLoadedData={() => setVideoReady(true)}
          onEnded={handleVideoEnded}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            // Advanced Color Grading: Elevates shadows, intensifies contrast and metallic sheen
            filter: "contrast(1.18) brightness(1.08) saturate(1.22) hue-rotate(-4deg)",
          }}
        />

        {/* Cinematic Color Grading Layer 1: Electric Blue & Cyan Lighting Cast */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background: `
              radial-gradient(ellipse at 50% 15%, rgba(14, 165, 233, 0.22) 0%, rgba(30, 58, 138, 0.08) 50%, transparent 75%),
              linear-gradient(180deg, rgba(15, 23, 42, 0.15) 0%, transparent 35%, rgba(2, 6, 23, 0.45) 100%)
            `,
            mixBlendMode: "screen",
          }}
        />

        {/* Cinematic Color Grading Layer 2: Deep Navy Contrast & Rich Vignette */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background: "radial-gradient(circle at 50% 50%, transparent 60%, rgba(6, 14, 28, 0.6) 100%)",
          }}
        />

        {/* Cinematic Color Grading Layer 3: Metallic Silver / Specular Highlights */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background: "linear-gradient(115deg, rgba(255, 255, 255, 0.04) 0%, transparent 40%, rgba(56, 189, 248, 0.06) 80%, transparent 100%)",
            mixBlendMode: "overlay",
          }}
        />
      </div>
    </div>
  );
}

export default CarIntro;
