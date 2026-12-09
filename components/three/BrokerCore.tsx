"use client";

import { Float, MeshTransmissionMaterial } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

interface BrokerCoreProps {
  scale?: number;
  lowPower?: boolean;
  interactive?: boolean;
  accentColor?: string;
}

export function BrokerCore({
  scale = 1,
  lowPower = false,
  interactive = true,
  accentColor = "#22D3EE",
}: BrokerCoreProps) {
  const groupRef = useRef<THREE.Group>(null);
  const outerKnotRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const ringTwoRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    // Ensure MeshTransmissionMaterial skips its internal FBO pass when culled
    let ancestorVisible = true;
    let obj: THREE.Object3D | null = groupRef.current;
    while (obj) {
      if (!obj.visible) {
        ancestorVisible = false;
        break;
      }
      obj = obj.parent;
    }
    if (outerKnotRef.current) {
      outerKnotRef.current.visible = ancestorVisible;
    }
    if (!ancestorVisible) return;

    if (groupRef.current) {
      if (interactive) {
        const targetX = state.pointer.y * 0.25;
        const targetY = state.pointer.x * 0.35;
        groupRef.current.rotation.x = THREE.MathUtils.lerp(
          groupRef.current.rotation.x,
          targetX,
          dt * 3
        );
        groupRef.current.rotation.y = THREE.MathUtils.lerp(
          groupRef.current.rotation.y,
          targetY + state.clock.elapsedTime * 0.14,
          dt * 3
        );
      } else {
        groupRef.current.rotation.y += dt * 0.18;
      }
    }

    if (outerKnotRef.current) {
      outerKnotRef.current.rotation.z += dt * 0.12;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= dt * 0.24;
    }
    if (ringTwoRef.current) {
      ringTwoRef.current.rotation.x += dt * 0.2;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.25} floatIntensity={0.45}>
      <group ref={groupRef} scale={scale}>
        {/* Outer refractive glass torus-knot broker */}
        <mesh ref={outerKnotRef}>
          <torusKnotGeometry args={[1.05, 0.3, lowPower ? 72 : 140, lowPower ? 16 : 32, 2, 3]} />
          {lowPower ? (
            <meshPhysicalMaterial
              color="#7dd3fc"
              roughness={0.12}
              metalness={0.2}
              transmission={0.75}
              thickness={0.6}
              ior={1.45}
              transparent
              opacity={0.88}
            />
          ) : (
            <MeshTransmissionMaterial
              backside
              samples={4}
              resolution={256}
              thickness={0.85}
              roughness={0.08}
              ior={1.48}
              chromaticAberration={0.14}
              anisotropy={0.25}
              distortion={0.12}
              distortionScale={0.25}
              temporalDistortion={0.08}
              color="#a5f3fc"
              attenuationColor="#8b5cf6"
              attenuationDistance={2.2}
            />
          )}
        </mesh>

        {/* Inner faceted crystal core */}
        <mesh>
          <icosahedronGeometry args={[0.52, 0]} />
          <meshStandardMaterial
            color="#0B101D"
            emissive={accentColor}
            emissiveIntensity={1.1}
            metalness={0.9}
            roughness={0.15}
            wireframe
          />
        </mesh>

        {/* Emissive orbital partition rings */}
        <mesh ref={ringRef} rotation={[Math.PI / 2.4, 0.2, 0]}>
          <torusGeometry args={[1.72, 0.014, 12, 96]} />
          <meshBasicMaterial color="#22D3EE" transparent opacity={0.65} />
        </mesh>

        <mesh ref={ringTwoRef} rotation={[Math.PI / 3.2, -0.5, 0]}>
          <torusGeometry args={[2.02, 0.01, 12, 96]} />
          <meshBasicMaterial color="#8B5CF6" transparent opacity={0.55} />
        </mesh>
      </group>
    </Float>
  );
}
