"use client";

import { AdaptiveDpr } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useDeviceProfile } from "@/lib/useDeviceProfile";

interface AckConvergenceCanvasProps {
  acked: boolean;
}

function ConvergenceParticles({
  acked,
  count,
  reducedMotion,
}: {
  acked: boolean;
  count: number;
  reducedMotion: boolean;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const burstProgress = useRef(0);

  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const theta = (i / count) * Math.PI * 2;
        const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
        const radius = 3.4 + (i % 5) * 0.45;
        return {
          dir: new THREE.Vector3(
            Math.sin(phi) * Math.cos(theta),
            Math.sin(phi) * Math.sin(theta),
            Math.cos(phi)
          ),
          radius,
          speed: reducedMotion ? 0.08 : 0.25 + (i % 4) * 0.06,
          offset: (i * 17) % 100 / 100,
          color: new THREE.Color(
            i % 3 === 0 ? "#A3E635" : i % 2 === 0 ? "#22D3EE" : "#8B5CF6"
          ),
        };
      }),
    [count, reducedMotion]
  );

  useEffect(() => {
    if (!meshRef.current) return;
    particles.forEach((p, idx) => meshRef.current?.setColorAt(idx, p.color));
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [particles]);

  useEffect(() => {
    if (acked) {
      burstProgress.current = 1;
    }
  }, [acked]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (burstProgress.current > 0) {
      burstProgress.current = Math.max(0, burstProgress.current - dt * 0.85);
    }

    if (coreRef.current) {
      const pulse = 1 + Math.sin(t * 3.2) * 0.08 + burstProgress.current * 0.45;
      coreRef.current.scale.setScalar(pulse);
      coreRef.current.rotation.y += dt * 0.45;
    }

    if (ringRef.current) {
      const ringScale = 1 + (1 - burstProgress.current) * (acked ? 1.8 : 0.2);
      ringRef.current.scale.setScalar(acked ? ringScale : 1 + Math.sin(t * 2) * 0.05);
    }

    const mesh = meshRef.current;
    if (!mesh) return;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const progress = (t * p.speed + p.offset) % 1;
      const dist = acked
        ? 0.25 + burstProgress.current * p.radius * 1.15
        : p.radius * (1 - progress);

      dummy.position.copy(p.dir).multiplyScalar(dist);
      const s = 0.045 * (acked ? 1.2 : 0.7 + progress * 0.5);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.56, 1]} />
        <meshStandardMaterial
          color="#0B101D"
          emissive={acked ? "#A3E635" : "#22D3EE"}
          emissiveIntensity={acked ? 2.1 : 1.1}
          wireframe
        />
      </mesh>

      <mesh ref={ringRef} rotation={[Math.PI / 2.2, 0.2, 0]}>
        <torusGeometry args={[1.25, 0.02, 12, 72]} />
        <meshBasicMaterial
          color="#A3E635"
          transparent
          opacity={acked ? 0.7 : 0.32}
        />
      </mesh>

      <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

export function AckConvergenceCanvas({ acked }: AckConvergenceCanvasProps) {
  const profile = useDeviceProfile();

  return (
    <Canvas
      dpr={profile.dpr}
      camera={{ position: [0, 0, 6.2], fov: 44 }}
      gl={{ antialias: !profile.isMobile, alpha: true, powerPreference: "high-performance" }}
    >
      <ambientLight intensity={0.5} />
      <Suspense fallback={null}>
        <ConvergenceParticles
          acked={acked}
          count={profile.isMobile ? 36 : 64}
          reducedMotion={profile.reducedMotion}
        />
      </Suspense>
      <AdaptiveDpr pixelated />
    </Canvas>
  );
}
