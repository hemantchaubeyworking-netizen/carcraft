import React, { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

function CameraController({ stage, carZ, orbitEnabled }) {
  const { camera } = useThree();
  const controlsRef = useRef();

  useFrame((state, delta) => {
    if (orbitEnabled && controlsRef.current) return;

    if (stage === "driving") {
      const targetCamPos = new THREE.Vector3(7, 3.8, carZ + 6);
      const lookAtTarget = new THREE.Vector3(0, 1.0, carZ - 2);
      camera.position.lerp(targetCamPos, delta * 2.2);
      camera.lookAt(lookAtTarget);
    } else if (stage === "entering") {
      const targetCamPos = new THREE.Vector3(3.5, 3.0, -8);
      const lookAtTarget = new THREE.Vector3(0, 1.2, -13);
      camera.position.lerp(targetCamPos, delta * 2.5);
      camera.lookAt(lookAtTarget);
    } else if (stage === "parked") {
      const targetCamPos = new THREE.Vector3(4.8, 2.4, -9.5);
      const lookAtTarget = new THREE.Vector3(0, 1.0, -13);
      camera.position.lerp(targetCamPos, delta * 3.0);
      camera.lookAt(lookAtTarget);
    }
  });

  return orbitEnabled ? (
    <OrbitControls
      ref={controlsRef}
      target={[0, 1.0, -13]}
      maxPolarAngle={Math.PI / 2 - 0.05}
      minDistance={3.5}
      maxDistance={14}
      enableDamping
      dampingFactor={0.05}
    />
  ) : null;
}

export default CameraController;