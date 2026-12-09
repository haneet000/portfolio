"use client";

import { AdaptiveDpr } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useDeviceProfile } from "@/lib/useDeviceProfile";

const LANE_Y = [-1.35, -0.45, 0.45, 1.35];
const LANE_COLORS = ["#22D3EE", "#8B5CF6", "#A3E635", "#F59E0B"];

function PartitionLanes({
  packetCount,
  reducedMotion,
}: {
  packetCount: number;
  reducedMotion: boolean;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const packets = useMemo(
    () =>
      Array.from({ length: packetCount }, (_, i) => ({
        lane: i % LANE_Y.length,
        offset: (i / packetCount) + ((i * 23) % 100) / 1000,
        speed: reducedMotion ? 0.04 : 0.18 + (i % 4) * 0.03,
        color: new THREE.Color(LANE_COLORS[i % LANE_COLORS.length]),
      })),
    [packetCount, reducedMotion]
  );

  useEffect(() => {
    if (!meshRef.current) return;
    packets.forEach((p, i) => meshRef.current?.setColorAt(i, p.color));
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [packets]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (coreRef.current) {
      coreRef.current.rotation.y += dt * (reducedMotion ? 0.05 : 0.25);
      coreRef.current.rotation.x += dt * (reducedMotion ? 0.02 : 0.12);
    }

    const mesh = meshRef.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;

    for (let i = 0; i < packets.length; i++) {
      const p = packets[i];
      const u = (t * p.speed + p.offset) % 1;
      const x = -7 + u * 14;
      const y = LANE_Y[p.lane];
      const z = Math.sin(u * Math.PI) * 0.45 - 0.5;

      dummy.position.set(x, y, z);
      dummy.rotation.set(0, 0, Math.PI / 2);
      dummy.scale.set(0.05, 0.22, 0.05);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {/* Central pulled-back broker node */}
      <mesh ref={coreRef} position={[-3.2, 0, -0.6]}>
        <octahedronGeometry args={[0.85, 0]} />
        <meshStandardMaterial
          color="#0B101D"
          emissive="#22D3EE"
          emissiveIntensity={0.85}
          wireframe
        />
      </mesh>

      {/* Four partition rails */}
      {LANE_Y.map((y, idx) => (
        <mesh key={idx} position={[0, y, -0.3]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.01, 0.01, 14, 8]} />
          <meshBasicMaterial
            color={LANE_COLORS[idx]}
            transparent
            opacity={0.28}
          />
        </mesh>
      ))}

      {/* Instanced packets flowing through partitions */}
      <instancedMesh ref={meshRef} args={[undefined, undefined, packetCount]}>
        <capsuleGeometry args={[1, 1.5, 4, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

export function BrokerPartitionsCanvas() {
  const profile = useDeviceProfile();

  return (
    <Canvas
      dpr={profile.dpr}
      camera={{ position: [0, 0, 7.2], fov: 42 }}
      gl={{ antialias: !profile.isMobile, alpha: true, powerPreference: "high-performance" }}
    >
      <fog attach="fog" args={["#04060B", 6, 15]} />
      <ambientLight intensity={0.5} />
      <Suspense fallback={null}>
        <PartitionLanes
          packetCount={profile.isMobile ? 28 : 48}
          reducedMotion={profile.reducedMotion}
        />
      </Suspense>
      <AdaptiveDpr pixelated />
    </Canvas>
  );
}
