import React, { useRef, useEffect, useState, Suspense, Component } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF, Html } from "@react-three/drei";
import * as THREE from "three";

// Error boundary to catch any GLB loading errors gracefully
class ModelErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error) {
    console.warn("3D Car GLB not loaded yet or failed to load:", error);
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

// Realistic GLB Car component loaded with Drei useGLTF
function GLBCarMesh({ modelPath, isDriving = true, targetZ = -8 }) {
  const { scene } = useGLTF(modelPath);
  const wheelsRef = useRef([]);

  useEffect(() => {
    if (!scene) return;

    wheelsRef.current = [];
    scene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;

        if (child.material) {
          child.material.envMapIntensity = 1.4;
          child.material.needsUpdate = true;
        }

        const name = child.name.toLowerCase();
        if (name.includes("wheel") || name.includes("tire") || name.includes("rim")) {
          wheelsRef.current.push(child);
        }
      }
    });

    // Auto-normalize scale
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z);
    if (maxDim > 15 || maxDim < 0.8) {
      const autoScale = 4.8 / maxDim;
      scene.scale.set(autoScale, autoScale, autoScale);
    }

    const recomputedBox = new THREE.Box3().setFromObject(scene);
    scene.position.y = -recomputedBox.min.y;
  }, [scene]);

  useFrame((state, delta) => {
    if (isDriving && wheelsRef.current.length > 0) {
      wheelsRef.current.forEach((wheel) => {
        wheel.rotation.x -= delta * 6;
      });
    }
  });

  return <primitive object={scene} />;
}

// Fallback preview while car.glb is being placed
function PlaceholderCar() {
  return (
    <group position={[0, 0.45, 0]}>
      <mesh castShadow receiveShadow position={[0, 0.2, 0]}>
        <boxGeometry args={[2.2, 0.55, 4.6]} />
        <meshStandardMaterial
          color="#0f1115"
          metalness={0.9}
          roughness={0.2}
          clearcoat={1.0}
        />
      </mesh>

      <mesh position={[0, 0.65, 0.1]}>
        <boxGeometry args={[1.8, 0.5, 2.4]} />
        <meshStandardMaterial
          color="#050a14"
          metalness={0.95}
          roughness={0.1}
          transparent
          opacity={0.85}
        />
      </mesh>

      <mesh position={[-0.8, 0.25, -2.31]}>
        <boxGeometry args={[0.35, 0.12, 0.05]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={3} />
      </mesh>
      <mesh position={[0.8, 0.25, -2.31]}>
        <boxGeometry args={[0.35, 0.12, 0.05]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={3} />
      </mesh>

      {[
        [-1.15, -0.1, -1.4],
        [1.15, -0.1, -1.4],
        [-1.15, -0.1, 1.4],
        [1.15, -0.1, 1.4],
      ].map((pos, i) => (
        <mesh key={i} position={pos} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.3, 32]} />
          <meshStandardMaterial color="#111111" roughness={0.7} />
        </mesh>
      ))}

      <Html position={[0, 1.6, 0]} center distanceFactor={12}>
        <div
          style={{
            background: "rgba(10, 10, 15, 0.85)",
            backdropFilter: "blur(8px)",
            color: "#fff",
            padding: "8px 14px",
            borderRadius: "8px",
            border: "1px solid rgba(220, 38, 38, 0.5)",
            fontSize: "12px",
            whiteSpace: "nowrap",
            boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
            textAlign: "center",
          }}
        >
          <span style={{ color: "#ef4444", fontWeight: "bold" }}>● READY FOR GLB</span>
          <br />
          Place <strong>car.glb</strong> into <code>public/models/car.glb</code>
        </div>
      </Html>
    </group>
  );
}

function CarModel({
  modelPath = "/models/car.glb",
  startPosition = [0, 0, 8],
  targetZ = -8,
  speed = 2.8,
  autoDrive = true,
  onArrival,
}) {
  const carRef = useRef();
  const [arrived, setArrived] = useState(false);

  useFrame((state, delta) => {
    if (!carRef.current || !autoDrive || arrived) return;

    if (carRef.current.position.z > targetZ) {
      carRef.current.position.z -= delta * speed;
    } else {
      carRef.current.position.z = targetZ;
      if (!arrived) {
        setArrived(true);
        if (onArrival) onArrival();
      }
    }
  });

  return (
    <group ref={carRef} position={startPosition}>
      <spotLight
        position={[-0.8, 0.7, -2.4]}
        target-position={[-0.8, 0, -12]}
        color="#ffffff"
        intensity={15}
        angle={0.6}
        penumbra={0.5}
        distance={25}
        castShadow
      />
      <spotLight
        position={[0.8, 0.7, -2.4]}
        target-position={[0.8, 0, -12]}
        color="#ffffff"
        intensity={15}
        angle={0.6}
        penumbra={0.5}
        distance={25}
        castShadow
      />

      <ModelErrorBoundary fallback={<PlaceholderCar />}>
        <Suspense fallback={<PlaceholderCar />}>
          <GLBCarMesh
            modelPath={modelPath}
            isDriving={autoDrive && !arrived}
            targetZ={targetZ}
          />
        </Suspense>
      </ModelErrorBoundary>
    </group>
  );
}

export default CarModel;