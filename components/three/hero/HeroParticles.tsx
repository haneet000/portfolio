"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { stageState } from "@/lib/stageState";

interface HeroParticlesProps {
  count?: number;
  spread?: number;
  reducedMotion?: boolean;
}

// Cyan, Violet, occasional Amber
const PACKET_COLORS = [
  "#22D3EE",
  "#22D3EE",
  "#8B5CF6",
  "#8B5CF6",
  "#F59E0B",
];

export function HeroParticles({
  count = 84,
  spread = 1,
  reducedMotion = false,
}: HeroParticlesProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const capsuleGeo = useMemo(() => new THREE.CapsuleGeometry(1, 1.5, 4, 8), []);

  // Curved closed/looping orbital splines weaving behind (z < -1.8) and in front (z > +1.6)
  const curves = useMemo(() => {
    const orbits = [
      [
        new THREE.Vector3(-2.6 * spread, 0.6 * spread, -2.2),
        new THREE.Vector3(0.2 * spread, 1.65 * spread, 1.85),
        new THREE.Vector3(2.7 * spread, -0.3 * spread, -1.7),
        new THREE.Vector3(-0.3 * spread, -1.55 * spread, 1.55),
      ],
      [
        new THREE.Vector3(2.4 * spread, 1.2 * spread, -2.0),
        new THREE.Vector3(-0.4 * spread, 0.45 * spread, 2.05),
        new THREE.Vector3(-2.4 * spread, -1.0 * spread, -1.8),
        new THREE.Vector3(0.5 * spread, -1.3 * spread, 1.45),
      ],
      [
        new THREE.Vector3(0.0, 2.2 * spread, -1.6),
        new THREE.Vector3(2.15 * spread, -0.4 * spread, 1.75),
        new THREE.Vector3(0.0, -2.25 * spread, -2.1),
        new THREE.Vector3(-2.1 * spread, 0.5 * spread, 1.65),
      ],
      [
        new THREE.Vector3(-1.9 * spread, -1.6 * spread, 1.3),
        new THREE.Vector3(1.8 * spread, -1.2 * spread, -2.2),
        new THREE.Vector3(1.7 * spread, 1.5 * spread, 1.6),
        new THREE.Vector3(-1.8 * spread, 1.4 * spread, -1.9),
      ],
    ];
    return orbits.map((pts) => new THREE.CatmullRomCurve3(pts, true, "catmullrom", 0.5));
  }, [spread]);

  const tubeGeometries = useMemo(
    () =>
      curves.map(
        (curve) => new THREE.TubeGeometry(curve, 72, 0.0085, 6, true)
      ),
    [curves]
  );

  const packetData = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      curveIndex: i % curves.length,
      offset: i / count + ((i * 31) % 100) / 1000,
      baseSpeed: reducedMotion ? 0.025 : 0.14 + ((i * 17) % 10) * 0.012,
      scale: 0.72 + ((i * 13) % 5) * 0.11,
      color: new THREE.Color(PACKET_COLORS[i % PACKET_COLORS.length]),
    }));
  }, [count, curves.length, reducedMotion]);

  useEffect(() => {
    if (!meshRef.current) return;
    packetData.forEach((p, idx) => {
      meshRef.current?.setColorAt(idx, p.color);
    });
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [packetData]);

  const tubeMaterials = useMemo(
    () => [
      new THREE.MeshBasicMaterial({
        color: "#22D3EE",
        transparent: true,
        opacity: 0.14,
      }),
      new THREE.MeshBasicMaterial({
        color: "#8B5CF6",
        transparent: true,
        opacity: 0.14,
      }),
    ],
    []
  );

  const packetMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        toneMapped: false,
        transparent: true,
        opacity: 1,
      }),
    []
  );

  useEffect(() => {
    return () => {
      capsuleGeo.dispose();
      packetMaterial.dispose();
      tubeGeometries.forEach((geo) => geo.dispose());
      tubeMaterials.forEach((mat) => mat.dispose());
    };
  }, [capsuleGeo, packetMaterial, tubeGeometries, tubeMaterials]);

  const tempPos = useMemo(() => new THREE.Vector3(), []);
  const tempTangent = useMemo(() => new THREE.Vector3(), []);
  const upVec = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const phaseTime = useRef(0);

  useFrame((state, delta) => {
    if (Math.abs(state.camera.position.y) >= 11.5) return;
    const mesh = meshRef.current;
    if (!mesh) return;

    const dt = Math.min(delta, 0.05);
    const speedMultiplier = reducedMotion
      ? 1
      : 1 + stageState.holdIntensity * 2.1;
    phaseTime.current += dt * speedMultiplier;

    // Fade out cleanly as camera leaves Hero so bright orbital capsules don't cross About headings
    const fadeOut = THREE.MathUtils.clamp(
      (stageState.scrollProgress - 0.05) / 0.13,
      0,
      1
    );
    packetMaterial.opacity = 1 - fadeOut * 0.92;
    tubeMaterials.forEach((mat) => {
      mat.opacity = 0.14 * (1 - fadeOut * 0.85);
    });
    if (groupRef.current) {
      groupRef.current.position.y = -fadeOut * 0.85;
    }

    for (let i = 0; i < packetData.length; i++) {
      const p = packetData[i];
      const u = (phaseTime.current * p.baseSpeed + p.offset) % 1;
      const curve = curves[p.curveIndex];
      curve.getPointAt(u, tempPos);
      curve.getTangentAt(u, tempTangent);

      dummy.position.copy(tempPos);
      dummy.quaternion.setFromUnitVectors(upVec, tempTangent.normalize());
      const streak = 1 + stageState.holdIntensity * 0.8;
      dummy.scale.set(
        0.032 * p.scale,
        0.13 * p.scale * streak,
        0.032 * p.scale
      );
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={groupRef}>
      {/* Faint orbital conduit paths */}
      {tubeGeometries.map((geo, i) => (
        <mesh
          key={i}
          geometry={geo}
          material={tubeMaterials[i % 2]}
        />
      ))}

      {/* Instanced glowing event packets */}
      <instancedMesh
        ref={meshRef}
        args={[capsuleGeo, packetMaterial, count]}
      />
    </group>
  );
}
