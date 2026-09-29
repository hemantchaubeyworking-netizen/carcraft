import React, { useState, useRef, useEffect } from "react";
import carVideo from "../assets/videos/car.mp4";

/**
 * CARCRAFT CINEMATIC INTRO
 * - Step 1: CARCRAFT "DRIVE YOUR DREAMS" Metallic Silver & Electric Blue title
 * - Step 2: Car starts moving quickly with zero dead time
 * - Step 3: Realistic color grading (Deep Navy + Electric Blue + Cyan highlights + Metallic Silver)
 * - Step 4-8: Showroom arrival sequence
 * - Step 9: Natural transition into the CarCraft Digital Showroom / Homepage
 * - Skip Intro & Replay controls
 */
export default function CinematicIntro({ onComplete }) {
  const [phase, setPhase] = useState("title"); // 'title' | 'video' | 'transitioning' | 'completed'
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [titleVisible, setTitleVisible] = useState(true);
  const videoRef = useRef(null);

  // Transition from title card to car action quickly
  useEffect(() => {
    // Show title boldly, then smoothly unveil video action
    const titleTimer = setTimeout(() => {
      setTitleVisible(false);
      setPhase("video");
      if (videoRef.current) {
        // Start video promptly
        videoRef.current.play().catch((err) => {
          console.warn("Autoplay was prevented by browser policy:", err);
        });
      }
    }, 2400);

    return () => clearTimeout(titleTimer);
  }, []);

  // Update time and handle end of video
  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const curr = videoRef.current.currentTime;
    setCurrentTime(curr);

    // If near the end (last 0.8s), start the smooth showroom reveal transition
    if (duration > 0 && curr >= duration - 0.8 && phase === "video") {
      triggerTransition();
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const triggerTransition = () => {
    setPhase("transitioning");
    setTimeout(() => {
      setPhase("completed");
      if (onComplete) onComplete();
    }, 900);
  };

  const handleSkip = () => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    setPhase("completed");
    if (onComplete) onComplete();
  };

  const toggleSound = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(videoRef.current.muted);
    }
  };

  // Keyboard shortcut: Press Escape to skip intro
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        handleSkip();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      className={`cinematic-intro-wrapper ${phase === "transitioning" ? "intro-fade-out" : ""}`}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        backgroundColor: "#060b16",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transition: "opacity 0.9s cubic-bezier(0.16, 1, 0.3, 1), transform 0.9s ease",
        opacity: phase === "transitioning" ? 0 : 1,
        pointerEvents: phase === "completed" ? "none" : "all",
      }}
    >
      {/* ============================================================
          CINEMATIC VIDEO BACKGROUND WITH AUTOMOTIVE COLOR GRADING
          ============================================================ */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          overflow: "hidden",
        }}
      >
        <video
          ref={videoRef}
          src={carVideo}
          autoPlay
          muted={isMuted}
          playsInline
          preload="auto"
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={triggerTransition}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            /* Color Grading: Enhances deep navy & metallic gloss, controls pitch black, adds cool temperature */
            filter: "contrast(1.15) brightness(1.06) saturate(1.18) hue-rotate(-4deg)",
            transform: phase === "transitioning" ? "scale(1.06)" : "scale(1.005)",
            transition: "transform 1.2s ease-out, filter 1s ease",
          }}
        />

        {/* Automotive Color Grading Lens Overlay: Electric Blue & Cyan Highlights */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background:
              "radial-gradient(circle at 50% 45%, rgba(0, 212, 255, 0.08) 0%, rgba(2, 132, 199, 0.12) 40%, rgba(6, 11, 22, 0.65) 100%)",
            mixBlendMode: "screen",
          }}
        />

        {/* Subtle Horizontal Anamorphic Blue Flare Streak */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: 0,
            right: 0,
            height: "1px",
            background:
              "linear-gradient(90deg, transparent 0%, rgba(0, 212, 255, 0.15) 30%, rgba(255, 255, 255, 0.4) 50%, rgba(0, 212, 255, 0.15) 70%, transparent 100%)",
            boxShadow: "0 0 16px 2px rgba(0, 212, 255, 0.3)",
            opacity: phase === "video" ? 0.35 : 0.8,
            pointerEvents: "none",
            transform: "translateY(-50%)",
            transition: "opacity 1.5s ease",
          }}
        />

        {/* Vignette border to focus attention on vehicle */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            boxShadow: "inset 0 0 120px rgba(6, 11, 22, 0.85)",
          }}
        />
      </div>

      {/* ============================================================
          STEP 1: CARCRAFT LOGO / TITLE OVERLAY
          Display:
          CARCRAFT
          DRIVE YOUR DREAMS
          ============================================================ */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: titleVisible
            ? "radial-gradient(ellipse at center, rgba(10, 18, 36, 0.94) 0%, rgba(6, 11, 22, 0.98) 100%)"
            : "transparent",
          pointerEvents: titleVisible ? "all" : "none",
          transition: "opacity 0.9s cubic-bezier(0.16, 1, 0.3, 1), background 1s ease",
          opacity: titleVisible ? 1 : 0,
          zIndex: 20,
          padding: "20px",
          textAlign: "center",
        }}
      >
        {/* Subtle Automotive Emblem Accent */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            padding: "8px 18px",
            borderRadius: "999px",
            background: "rgba(2, 132, 199, 0.12)",
            border: "1px solid rgba(0, 212, 255, 0.35)",
            color: "#38bdf8",
            fontSize: "12px",
            fontWeight: "600",
            letterSpacing: "4px",
            textTransform: "uppercase",
            marginBottom: "20px",
            boxShadow: "0 0 25px rgba(0, 212, 255, 0.2)",
            animation: "subtlePulse 2.5s infinite ease-in-out",
          }}
        >
          <span
            style={{
              width: "7px",
              height: "7px",
              borderRadius: "50%",
              backgroundColor: "#00d4ff",
              boxShadow: "0 0 10px #00d4ff",
            }}
          />
          AUTOMOTIVE EXCELLENCE
        </div>

        {/* CARCRAFT Main Title */}
        <h1
          style={{
            fontFamily: "'Syncopate', sans-serif",
            fontSize: "clamp(2.5rem, 7vw, 5.5rem)",
            fontWeight: "800",
            letterSpacing: "clamp(8px, 2vw, 18px)",
            textTransform: "uppercase",
            margin: "0 0 12px 0",
            background:
              "linear-gradient(135deg, #ffffff 0%, #cbd5e1 45%, #00d4ff 75%, #0084ff 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            textShadow: "0 0 45px rgba(0, 212, 255, 0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          CARCRAFT
        </h1>

        {/* DRIVE YOUR DREAMS Subtitle */}
        <p
          style={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: "clamp(1rem, 2.2vw, 1.4rem)",
            fontWeight: "400",
            letterSpacing: "clamp(4px, 1vw, 10px)",
            textTransform: "uppercase",
            color: "#e2e8f0",
            margin: "0 0 32px 0",
            opacity: 0.9,
          }}
        >
          DRIVE YOUR DREAMS
        </p>

        {/* Metallic Light Divider */}
        <div
          style={{
            width: "120px",
            height: "2px",
            background:
              "linear-gradient(90deg, transparent 0%, #00d4ff 50%, transparent 100%)",
            boxShadow: "0 0 12px #00d4ff",
            marginBottom: "28px",
          }}
        />

        {/* Quick Launch Button / Hint */}
        <button
          onClick={() => {
            setTitleVisible(false);
            setPhase("video");
            if (videoRef.current) {
              videoRef.current.play().catch(() => {});
            }
          }}
          style={{
            background: "rgba(10, 18, 36, 0.7)",
            border: "1px solid rgba(0, 212, 255, 0.4)",
            color: "#ffffff",
            padding: "10px 24px",
            borderRadius: "30px",
            fontSize: "13px",
            fontWeight: "600",
            letterSpacing: "2px",
            cursor: "pointer",
            backdropFilter: "blur(10px)",
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            boxShadow: "0 0 20px rgba(0, 212, 255, 0.25)",
            transition: "all 0.3s ease",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = "linear-gradient(135deg, #0284c7, #00d4ff)";
            e.currentTarget.style.color = "#030712";
            e.currentTarget.style.transform = "scale(1.04)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = "rgba(10, 18, 36, 0.7)";
            e.currentTarget.style.color = "#ffffff";
            e.currentTarget.style.transform = "scale(1)";
          }}
        >
          ENTER SHOWROOM
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </button>
      </div>

      {/* ============================================================
          TOP HUD BAR: BRAND BADGE & CONTROLS
          ============================================================ */}
      <div
        style={{
          position: "absolute",
          top: "24px",
          left: "28px",
          right: "28px",
          zIndex: 30,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          pointerEvents: "none",
        }}
      >
        {/* Top-Left Live Status */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            background: "rgba(6, 11, 22, 0.7)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(56, 189, 248, 0.2)",
            padding: "7px 16px",
            borderRadius: "8px",
            fontSize: "12px",
            fontWeight: "600",
            letterSpacing: "1.5px",
            color: "#cbd5e1",
            textTransform: "uppercase",
            boxShadow: "0 4px 16px rgba(0, 0, 0, 0.4)",
            pointerEvents: "auto",
          }}
        >
          <span
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              backgroundColor: "#00d4ff",
              boxShadow: "0 0 10px #00d4ff",
              animation: "subtlePulse 1.8s infinite ease-in-out",
            }}
          />
          CARCRAFT // DIGITAL SHOWROOM INTRO
        </div>

        {/* Top-Right Controls: Sound & SKIP INTRO */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            pointerEvents: "auto",
          }}
        >
          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            aria-label={isMuted ? "Unmute sound" : "Mute sound"}
            style={{
              background: "rgba(10, 18, 36, 0.75)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255, 255, 255, 0.15)",
              color: "#e2e8f0",
              width: "40px",
              height: "40px",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.borderColor = "#38bdf8";
              e.currentTarget.style.color = "#00d4ff";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.15)";
              e.currentTarget.style.color = "#e2e8f0";
            }}
          >
            {isMuted ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <line x1="23" y1="9" x2="17" y2="15"></line>
                <line x1="17" y1="9" x2="23" y2="15"></line>
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
              </svg>
            )}
          </button>

          {/* SKIP INTRO BUTTON */}
          <button
            onClick={handleSkip}
            id="skip-intro-btn"
            style={{
              background: "rgba(10, 18, 36, 0.8)",
              backdropFilter: "blur(12px)",
              color: "#ffffff",
              border: "1px solid rgba(0, 212, 255, 0.4)",
              padding: "10px 22px",
              borderRadius: "8px",
              fontWeight: "600",
              fontSize: "13px",
              letterSpacing: "1.5px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              boxShadow: "0 4px 20px rgba(0, 132, 255, 0.25)",
              transition: "all 0.25s ease",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = "linear-gradient(135deg, #0284c7, #00d4ff)";
              e.currentTarget.style.color = "#030712";
              e.currentTarget.style.borderColor = "#00d4ff";
              e.currentTarget.style.boxShadow = "0 6px 28px rgba(0, 212, 255, 0.55)";
              e.currentTarget.style.transform = "translateY(-1px)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = "rgba(10, 18, 36, 0.8)";
              e.currentTarget.style.color = "#ffffff";
              e.currentTarget.style.borderColor = "rgba(0, 212, 255, 0.4)";
              e.currentTarget.style.boxShadow = "0 4px 20px rgba(0, 132, 255, 0.25)";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            SKIP INTRO
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="5 4 15 12 5 20 5 4"></polygon>
              <line x1="19" y1="5" x2="19" y2="19"></line>
            </svg>
          </button>
        </div>
      </div>

      {/* ============================================================
          BOTTOM HUD: CINEMATIC CHAPTER PROGRESS BAR
          ============================================================ */}
      <div
        style={{
          position: "absolute",
          bottom: "24px",
          left: "28px",
          right: "28px",
          zIndex: 30,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            maxWidth: "760px",
            margin: "0 auto",
            background: "rgba(6, 11, 22, 0.75)",
            backdropFilter: "blur(14px)",
            border: "1px solid rgba(56, 189, 248, 0.2)",
            borderRadius: "10px",
            padding: "10px 18px",
            boxShadow: "0 8px 30px rgba(0, 0, 0, 0.6)",
          }}
        >
          {/* Chapter Labels */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "11px",
              fontWeight: "600",
              letterSpacing: "1px",
              color: "#94a3b8",
              textTransform: "uppercase",
              marginBottom: "8px",
            }}
          >
            <span style={{ color: progressPercent >= 0 ? "#00d4ff" : "#94a3b8" }}>
              01 • Launch
            </span>
            <span style={{ color: progressPercent >= 30 ? "#00d4ff" : "#94a3b8" }}>
              02 • City Transit
            </span>
            <span style={{ color: progressPercent >= 65 ? "#00d4ff" : "#94a3b8" }}>
              03 • Showroom Arrival
            </span>
            <span style={{ color: progressPercent >= 90 ? "#00d4ff" : "#94a3b8" }}>
              04 • Digital Showroom
            </span>
          </div>

          {/* Progress Bar Track */}
          <div
            style={{
              width: "100%",
              height: "4px",
              background: "rgba(255, 255, 255, 0.12)",
              borderRadius: "999px",
              overflow: "hidden",
              position: "relative",
            }}
          >
            <div
              style={{
                width: `${Math.min(100, Math.max(0, progressPercent))}%`,
                height: "100%",
                background: "linear-gradient(90deg, #0284c7 0%, #00d4ff 100%)",
                boxShadow: "0 0 10px #00d4ff",
                transition: "width 0.15s linear",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
