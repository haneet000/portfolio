"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const STAGE_Y = -48;

const MONOLITHS = [
  { pos: [-3.1, 0.5, -0.5] as [number, number, number], scale: [1.3, 1.8, 0.25] as [number, number, number], color: "#22D3EE" },
  { pos: [0, 0.2, -1.2] as [number, number, number], scale: [1.4, 2.0, 0.25] as [number, number, number], color: "#8B5CF6" },
  { pos: [3.1, 0.5, -0.5] as [number, number, number], scale: [1.3, 1.8, 0.25] as [number, number, number], color: "#A3E635" },
  { pos: [-1.7, -1.35, 0.2] as [number, number, number], scale: [1.1, 1.2, 0.2] as [number, number, number], color: "#22D3EE" },
  { pos: [1.7, -1.35, 0.2] as [number, number, number], scale: [1.1, 1.2, 0.2] as [number, number, number], color: "#F59E0B" },
];

export function ProjectsStage({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const boxGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);

  useEffect(() => {
    return () => {
      boxGeo.dispose();
    };
  }, [boxGeo]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const isNear = Math.abs(state.camera.position.y - STAGE_Y) < 9.2;
    groupRef.current.visible = isNear;
    if (!isNear || reducedMotion) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    meshRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.rotation.y += dt * (idx % 2 === 0 ? 0.14 : -0.14);
      mesh.position.y = MONOLITHS[idx].pos[1] + Math.sin(t * 0.9 + idx) * 0.12;
    });
  });

  return (
    <group ref={groupRef} position={[0, STAGE_Y, -9]}>
      {MONOLITHS.map((m, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
          position={m.pos}
          scale={m.scale}
          geometry={boxGeo}
        >
          <meshStandardMaterial
            color="#0A0E17"
            emissive={m.color}
            emissiveIntensity={0.65}
            transparent
            opacity={0.32}
            wireframe
          />
        </mesh>
      ))}
    </group>
  );
}
