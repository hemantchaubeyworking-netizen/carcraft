import React from "react";

function Road() {
  const roadLength = 32;
  const roadCenterZ = 6;

  return (
    <group>
      {/* Asphalt / Runway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, roadCenterZ]} receiveShadow>
        <planeGeometry args={[10, roadLength]} />
        <meshStandardMaterial color="#111216" roughness={0.8} metalness={0.1} />
      </mesh>

      {/* Center Dashes */}
      {[-8, -4, 0, 4, 8, 12, 16].map((z, idx) => (
        <mesh key={idx} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, z]}>
          <planeGeometry args={[0.2, 2.4]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
      ))}

      {/* Curbs */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-5.1, 0.02, roadCenterZ]}>
        <planeGeometry args={[0.25, roadLength]} />
        <meshStandardMaterial color="#dc2626" emissive="#dc2626" emissiveIntensity={0.8} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[5.1, 0.02, roadCenterZ]}>
        <planeGeometry args={[0.25, roadLength]} />
        <meshStandardMaterial color="#dc2626" emissive="#dc2626" emissiveIntensity={0.8} />
      </mesh>

      {/* Ground Terrain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[70, 70]} />
        <meshStandardMaterial color="#08090b" roughness={0.95} />
      </mesh>

      {/* Warm / Neutral Studio Lighting Bollards */}
      {[-2, 4, 10, 16].map((z, idx) => (
        <group key={`light-${idx}`}>
          <mesh position={[-5.8, 1.2, z]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 2.4, 16]} />
            <meshStandardMaterial color="#1e2129" metalness={0.8} />
          </mesh>
          <mesh position={[-5.8, 2.35, z]}>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={2} />
          </mesh>
          <pointLight position={[-5.6, 2.4, z]} color="#ffffff" intensity={2.5} distance={8} />

          <mesh position={[5.8, 1.2, z]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 2.4, 16]} />
            <meshStandardMaterial color="#1e2129" metalness={0.8} />
          </mesh>
          <mesh position={[5.8, 2.35, z]}>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={2} />
          </mesh>
          <pointLight position={[5.6, 2.4, z]} color="#ffffff" intensity={2.5} distance={8} />
        </group>
      ))}
    </group>
  );
}

export default Road;