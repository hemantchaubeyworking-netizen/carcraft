import React, { useState, useRef, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Html } from "@react-three/drei";
import * as THREE from "three";

import CarModel from "./CarModel";
import Road from "./Road";
import Showroom from "./Showroom";
import CameraController from "./CameraController";

function Loader() {
  return (
    <Html center>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "14px",
          color: "#fff",
          background: "rgba(10, 12, 16, 0.9)",
          padding: "24px 32px",
          borderRadius: "12px",
          border: "1px solid rgba(239, 68, 68, 0.3)",
          boxShadow: "0 10px 30px rgba(0,0,0,0.8)",
          fontFamily: "'Segoe UI', sans-serif",
          whiteSpace: "nowrap",
        }}
      >
        <div
          style={{
            width: "36px",
            height: "36px",
            border: "3px solid rgba(239, 68, 68, 0.2)",
            borderTop: "3px solid #ef4444",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <div style={{ letterSpacing: "2px", fontWeight: "600", fontSize: "14px" }}>
          INITIALIZING CARCRAFT 3D SHOWROOM...
        </div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    </Html>
  );
}

function Scene3D({ onIntroComplete }) {
  const [stage, setStage] = useState("driving"); // 'driving' | 'entering' | 'parked'
  const [carZ, setCarZ] = useState(12);
  const [doorOpen, setDoorOpen] = useState(false);
  const [orbitEnabled, setOrbitEnabled] = useState(false);
  const [introFinished, setIntroFinished] = useState(false);

  // Skip Intro Handler
  const handleSkipIntro = () => {
    setCarZ(-13);
    setDoorOpen(true);
    setStage("parked");
    setOrbitEnabled(true);
    setIntroFinished(true);
    if (onIntroComplete) onIntroComplete();
  };

  // Replay Intro Handler
  const handleReplayIntro = () => {
    setCarZ(12);
    setDoorOpen(false);
    setStage("driving");
    setOrbitEnabled(false);
    setIntroFinished(false);
  };

  // Callback when car reaches showroom turntable
  const handleCarArrival = () => {
    setStage("parked");
    setOrbitEnabled(true);
    setIntroFinished(true);
    if (onIntroComplete) onIntroComplete();
  };

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "calc(100vh - 68px)",
        background: "radial-gradient(circle at center, #101217 0%, #060709 100%)",
        overflow: "hidden",
      }}
    >
      {/* Cinematic HUD Overlays */}
      <div
        style={{
          position: "absolute",
          top: "20px",
          left: "24px",
          zIndex: 10,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            background: "rgba(15, 23, 42, 0.75)",
            backdropFilter: "blur(10px)",
            padding: "6px 14px",
            borderRadius: "999px",
            border: "1px solid rgba(255, 255, 255, 0.1)",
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
              backgroundColor: introFinished ? "#22c55e" : "#ef4444",
              boxShadow: introFinished
                ? "0 0 10px #22c55e"
                : "0 0 10px #ef4444",
            }}
          />
          {introFinished ? "Interactive Showroom • 360° Inspection" : "Cinematic 3D Arrival"}
        </div>
      </div>

      {/* Top-Right Action Controls (Skip / Replay) */}
      <div
        style={{
          position: "absolute",
          top: "20px",
          right: "24px",
          zIndex: 10,
          display: "flex",
          gap: "10px",
        }}
      >
        {!introFinished ? (
          <button
            onClick={handleSkipIntro}
            style={{
              background: "rgba(15, 23, 42, 0.8)",
              backdropFilter: "blur(8px)",
              color: "#ffffff",
              border: "1px solid rgba(239, 68, 68, 0.6)",
              padding: "9px 20px",
              borderRadius: "8px",
              fontWeight: "600",
              fontSize: "13px",
              letterSpacing: "1px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              boxShadow: "0 4px 15px rgba(239, 68, 68, 0.25)",
              transition: "all 0.2s ease",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = "#ef4444";
              e.currentTarget.style.transform = "translateY(-1px)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(15, 23, 42, 0.8)";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            SKIP INTRO →
          </button>
        ) : (
          <button
            onClick={handleReplayIntro}
            style={{
              background: "rgba(15, 23, 42, 0.8)",
              backdropFilter: "blur(8px)",
              color: "#e2e8f0",
              border: "1px solid rgba(148, 163, 184, 0.3)",
              padding: "9px 18px",
              borderRadius: "8px",
              fontWeight: "500",
              fontSize: "13px",
              letterSpacing: "0.5px",
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(30, 41, 59, 0.9)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(15, 23, 42, 0.8)";
            }}
          >
            ↺ Replay Arrival
          </button>
        )}
      </div>

      {/* Interactive Inspection Bottom Bar (Visible when car is parked) */}
      {introFinished && (
        <div
          style={{
            position: "absolute",
            bottom: "24px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 10,
            background: "rgba(10, 14, 22, 0.85)",
            backdropFilter: "blur(12px)",
            padding: "12px 24px",
            borderRadius: "14px",
            border: "1px solid rgba(255, 255, 255, 0.12)",
            display: "flex",
            alignItems: "center",
            gap: "24px",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.6)",
            color: "#ffffff",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "11px", color: "#ef4444", fontWeight: "700", letterSpacing: "1px" }}>
              CARCRAFT PREVIEW
            </span>
            <span style={{ fontSize: "15px", fontWeight: "700" }}>
              Digital Showroom Edition
            </span>
          </div>

          <div
            style={{
              height: "28px",
              width: "1px",
              backgroundColor: "rgba(255, 255, 255, 0.15)",
            }}
          />

          <div style={{ fontSize: "12px", color: "#94a3b8" }}>
            🖱️ Drag to rotate 360° &nbsp;•&nbsp; 🔍 Scroll to zoom
          </div>

          <a
            href="/vehicles"
            style={{
              background: "#ef4444",
              color: "#ffffff",
              padding: "8px 18px",
              borderRadius: "8px",
              fontWeight: "600",
              fontSize: "13px",
              textDecoration: "none",
              boxShadow: "0 4px 14px rgba(239, 68, 68, 0.4)",
              transition: "transform 0.2s ease",
            }}
          >
            Explore Inventory →
          </a>
        </div>
      )}

      {/* 3D React Three Fiber Canvas */}
      <Canvas
        shadows
        camera={{ position: [8, 4.5, 16], fov: 45 }}
        gl={{ antialias: true, toneMappingExposure: 1.1 }}
      >
        {/* Atmospheric Night Scene Fog */}
        <fog attach="fog" args={["#08090c", 15, 60]} />

        {/* Studio & Ambient Lighting */}
        <ambientLight intensity={0.8} color="#e0e7ff" />

        {/* Directional Sun / Moonlight with Cast Shadows */}
        <directionalLight
          position={[10, 18, 12]}
          intensity={2.2}
          color="#f8fafc"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={0.5}
          shadow-camera-far={50}
          shadow-camera-left={-15}
          shadow-camera-right={15}
          shadow-camera-top={15}
          shadow-camera-bottom={-15}
          shadow-bias={-0.0005}
        />

        {/* Showroom Entrance Spotlight */}
        <spotLight
          position={[0, 10, -4]}
          target-position={[0, 0, -4]}
          color="#ef4444"
          intensity={12}
          angle={0.8}
          penumbra={0.6}
          distance={20}
        />

        {/* Camera Tracking & Orbit Controller */}
        <CameraController
          stage={stage}
          carZ={carZ}
          orbitEnabled={orbitEnabled}
        />

        <Suspense fallback={<Loader />}>
          {/* Environment Surroundings */}
          <Road />
          <Showroom doorOpen={doorOpen} />

          {/* Realistic Car Model */}
          <CarModel
            modelPath="/models/car.glb"
            startPosition={[0, 0, carZ]}
            targetZ={-13}
            speed={4.2}
            autoDrive={!introFinished}
            onArrival={handleCarArrival}
          />

          {/* Contact Shadows under car & floor */}
          <ContactShadows
            position={[0, 0.02, carZ]}
            opacity={0.85}
            scale={12}
            blur={2.0}
            far={4}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}

export default Scene3D;