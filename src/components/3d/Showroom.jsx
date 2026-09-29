import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";

function Showroom({ doorOpen = false }) {
  const leftDoorRef = useRef();
  const rightDoorRef = useRef();

  useFrame((state, delta) => {
    const targetLeft = doorOpen ? -3.2 : -1.25;
    const targetRight = doorOpen ? 3.2 : 1.25;

    if (leftDoorRef.current) {
      leftDoorRef.current.position.x = THREE.MathUtils.lerp(
        leftDoorRef.current.position.x,
        targetLeft,
        delta * 3.5
      );
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.position.x = THREE.MathUtils.lerp(
        rightDoorRef.current.position.x,
        targetRight,
        delta * 3.5
      );
    }
  });

  return (
    <group position={[0, 0, -14]}>
      {/* High-Gloss Showroom Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.05, 2]}
        receiveShadow
      >
        <planeGeometry args={[18, 16]} />
        <meshStandardMaterial
          color="#18181b"
          roughness={0.15}
          metalness={0.8}
        />
      </mesh>

      {/* Showroom Center Display Turntable Platform */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.08, 1]}
        receiveShadow
      >
        <circleGeometry args={[3.8, 64]} />
        <meshStandardMaterial
          color="#09090b"
          roughness={0.1}
          metalness={0.9}
        />
      </mesh>

      {/* Illuminated Turntable Border Ring */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.09, 1]}
      >
        <ringGeometry args={[3.7, 3.85, 64]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#ef4444"
          emissiveIntensity={2}
        />
      </mesh>

      {/* Back Architectural Wall */}
      <mesh position={[0, 4, -5.8]} receiveShadow>
        <boxGeometry args={[18, 8, 0.4]} />
        <meshStandardMaterial color="#09090b" roughness={0.6} />
      </mesh>

      {/* Left Wall with LED accent strips */}
      <mesh position={[-8.8, 4, 2]} receiveShadow>
        <boxGeometry args={[0.4, 8, 16]} />
        <meshStandardMaterial color="#0f0f12" roughness={0.6} />
      </mesh>

      {/* Right Wall */}
      <mesh position={[8.8, 4, 2]} receiveShadow>
        <boxGeometry args={[0.4, 8, 16]} />
        <meshStandardMaterial color="#0f0f12" roughness={0.6} />
      </mesh>

      {/* Roof */}
      <mesh position={[0, 8, 2]}>
        <boxGeometry args={[18.4, 0.5, 16]} />
        <meshStandardMaterial color="#09090b" />
      </mesh>

      {/* Showroom Interior Downlight / Spotlight */}
      <spotLight
        position={[0, 7.5, 1]}
        target-position={[0, 0, 1]}
        color="#ffffff"
        intensity={25}
        angle={0.7}
        penumbra={0.4}
        distance={20}
        castShadow
      />
      <pointLight position={[-4, 6, 2]} color="#38bdf8" intensity={8} distance={15} />
      <pointLight position={[4, 6, 2]} color="#ef4444" intensity={8} distance={15} />

      {/* Front Entrance Portal Header */}
      <mesh position={[0, 6.2, 9.8]} castShadow>
        <boxGeometry args={[18, 3.6, 0.6]} />
        <meshStandardMaterial color="#09090b" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* CARCRAFT Luminous Neon Branding Header */}
      <group position={[0, 6.2, 10.15]}>
        <mesh>
          <boxGeometry args={[9, 1.8, 0.1]} />
          <meshStandardMaterial
            color="#050505"
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, -0.9, 0.05]}>
          <boxGeometry args={[9.1, 0.08, 0.05]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={3} />
        </mesh>

        <Html transform position={[0, 0, 0.08]} distanceFactor={11}>
          <div
            style={{
              fontFamily: "'Segoe UI', -apple-system, Roboto, sans-serif",
              fontWeight: "900",
              letterSpacing: "10px",
              fontSize: "38px",
              color: "#ffffff",
              textTransform: "uppercase",
              userSelect: "none",
              textShadow: "0 0 10px #ef4444, 0 0 25px #ef4444, 0 0 40px #dc2626",
              whiteSpace: "nowrap",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            CAR<span style={{ color: "#ef4444" }}>CRAFT</span>
          </div>
        </Html>
      </group>

      {/* Front Glass Walls */}
      <mesh position={[-5.8, 2.2, 9.8]}>
        <boxGeometry args={[6, 4.4, 0.1]} />
        <meshStandardMaterial
          color="#38bdf8"
          transparent
          opacity={0.25}
          roughness={0.05}
          metalness={0.95}
        />
      </mesh>
      <mesh position={[5.8, 2.2, 9.8]}>
        <boxGeometry args={[6, 4.4, 0.1]} />
        <meshStandardMaterial
          color="#38bdf8"
          transparent
          opacity={0.25}
          roughness={0.05}
          metalness={0.95}
        />
      </mesh>

      {/* Automatic Sliding Glass Doors */}
      <mesh ref={leftDoorRef} position={[-1.25, 2.2, 9.8]}>
        <boxGeometry args={[2.5, 4.4, 0.08]} />
        <meshStandardMaterial
          color="#67e8f9"
          transparent
          opacity={0.3}
          roughness={0.1}
          metalness={0.9}
        />
      </mesh>

      <mesh ref={rightDoorRef} position={[1.25, 2.2, 9.8]}>
        <boxGeometry args={[2.5, 4.4, 0.08]} />
        <meshStandardMaterial
          color="#67e8f9"
          transparent
          opacity={0.3}
          roughness={0.1}
          metalness={0.9}
        />
      </mesh>

      {/* Entrance Welcome Strip */}
      <mesh position={[0, 0.06, 9.8]}>
        <planeGeometry args={[5, 0.6]} rotation={[-Math.PI / 2, 0, 0]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.5} />
      </mesh>
    </group>
  );
}

export default Showroom;