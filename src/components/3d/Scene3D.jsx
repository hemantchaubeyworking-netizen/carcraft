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
          background: "rgba(12, 14, 18, 0.9)",
          padding: "24px 32px",
          borderRadius: "12px",
          border: "1px solid rgba(220, 38, 38, 0.3)",
          boxShadow: "0 10px 30px rgba(0,0,0,0.8)",
          fontFamily: "'Segoe UI', sans-serif",
          whiteSpace: "nowrap",
        }}
      >
        <div
          style={{
            width: "36px",
            height: "36px",
            border: "3px solid rgba(220, 38, 38, 0.2)",
            borderTop: "3px solid #dc2626",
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
  const [stage, setStage] = useState("driving");
  const [carZ, setCarZ] = useState(12);
  const [doorOpen, setDoorOpen] = useState(false);
  const [orbitEnabled, setOrbitEnabled] = useState(false);
  const [introFinished, setIntroFinished] = useState(false);

  const handleSkipIntro = () => {
    setCarZ(-13);
    setDoorOpen(true);
    setStage("parked");
    setOrbitEnabled(true);
    setIntroFinished(true);
    if (onIntroComplete) onIntroComplete();
  };

  const handleReplayIntro = () => {
    setCarZ(12);
    setDoorOpen(false);
    setStage("driving");
    setOrbitEnabled(false);
    setIntroFinished(false);
  };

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
        background: "radial-gradient(circle at center, #12141a 0%, #060709 100%)",
        overflow: "hidden",
      }}
    >
      {/* Top Left Status Pill */}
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
            background: "rgba(18, 20, 26, 0.85)",
            backdropFilter: "blur(10px)",
            padding: "6px 16px",
            borderRadius: "999px",
            border: "1px solid rgba(255, 255, 255, 0.12)",
            fontSize: "12px",
            letterSpacing: "1px",
            color: "#d1d5db",
            fontWeight: "600",
            textTransform: "uppercase",
          }}
        >
          <span
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              backgroundColor: introFinished ? "#22c55e" : "#dc2626",
              boxShadow: introFinished ? "0 0 10px #22c55e" : "0 0 10px #dc2626",
            }}
          />
          {introFinished ? "Digital Showroom • 360° Inspection" : "Showroom Arrival"}
        </div>
      </div>

      {/* Top-Right Controls */}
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
              background: "rgba(18, 20, 26, 0.85)",
              backdropFilter: "blur(8px)",
              color: "#ffffff",
              border: "1px solid rgba(220, 38, 38, 0.6)",
              padding: "9px 20px",
              borderRadius: "8px",
              fontWeight: "600",
              fontSize: "13px",
              letterSpacing: "1px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              boxShadow: "0 4px 15px rgba(220, 38, 38, 0.25)",
              transition: "all 0.2s ease",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = "#dc2626";
              e.currentTarget.style.transform = "translateY(-1px)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(18, 20, 26, 0.85)";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            SKIP INTRO →
          </button>
        ) : (
          <button
            onClick={handleReplayIntro}
            style={{
              background: "rgba(18, 20, 26, 0.85)",
              backdropFilter: "blur(8px)",
              color: "#e2e8f0",
              border: "1px solid rgba(148, 163, 184, 0.3)",
              padding: "9px 18px",
              borderRadius: "8px",
              fontWeight: "500",
              fontSize: "13px",
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(35, 38, 48, 0.9)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(18, 20, 26, 0.85)";
            }}
          >
            ↺ Replay Arrival
          </button>
        )}
      </div>

      {/* Parked Inspection Bottom Bar */}
      {introFinished && (
        <div
          style={{
            position: "absolute",
            bottom: "24px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 10,
            background: "rgba(14, 16, 22, 0.9)",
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
            <span style={{ fontSize: "11px", color: "#dc2626", fontWeight: "700", letterSpacing: "1px" }}>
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

          <div style={{ fontSize: "12px", color: "#9ca3af" }}>
            🖱️ Drag to rotate 360° &nbsp;•&nbsp; 🔍 Scroll to zoom
          </div>

          <a
            href="/vehicles"
            className="btn-carcraft-red"
            style={{
              padding: "8px 18px",
              fontSize: "13px",
              textDecoration: "none",
            }}
          >
            Explore Inventory →
          </a>
        </div>
      )}

      {/* 3D Canvas */}
      <Canvas
        shadows
        camera={{ position: [8, 4.5, 16], fov: 45 }}
        gl={{ antialias: true, toneMappingExposure: 1.0 }}
      >
        {/* Deep neutral scene fog */}
        <fog attach="fog" args={["#08090b", 15, 60]} />

        {/* Clean Neutral Studio Lighting without greenish/cyan tint */}
        <ambientLight intensity={0.7} color="#ffffff" />

        <directionalLight
          position={[10, 18, 12]}
          intensity={2.0}
          color="#ffffff"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={0.5}
          shadow-camera-far={50}
          shadow-bias={-0.0005}
        />

        {/* Showroom Spotlight */}
        <spotLight
          position={[0, 10, -4]}
          target-position={[0, 0, -4]}
          color="#dc2626"
          intensity={10}
          angle={0.8}
          penumbra={0.6}
          distance={20}
        />

        <CameraController
          stage={stage}
          carZ={carZ}
          orbitEnabled={orbitEnabled}
        />

        <Suspense fallback={<Loader />}>
          <Road />
          <Showroom doorOpen={doorOpen} />

          <CarModel
            modelPath="/models/car.glb"
            startPosition={[0, 0, carZ]}
            targetZ={-13}
            speed={4.2}
            autoDrive={!introFinished}
            onArrival={handleCarArrival}
          />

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