"use client";

import { Float } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { stageState } from "@/lib/stageState";
import { DeviceTier } from "@/lib/useDeviceProfile";
import { ObsidianCoreMaterial } from "./ObsidianCoreMaterial";

interface ObsidianCoreProps {
  scale?: number;
  quality: DeviceTier;
  reducedMotion: boolean;
}

/**
 * Generates a custom closed, organic intertwined sculpture with a modulated
 * elliptical cross-section and smooth parallel-transport frame (zero seam).
 */
function buildObsidianSculptureGeometry(
  uSegments: number,
  vSegments: number
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const evalCenter = (u: number, out: THREE.Vector3) => {
    const t = u * Math.PI * 2;
    const r = 0.94 + 0.30 * Math.cos(3 * t);
    out.set(
      r * Math.cos(2 * t),
      r * Math.sin(2 * t) * 0.94,
      0.68 * Math.sin(3 * t)
    );
  };

  const centers: THREE.Vector3[] = [];
  const tangents: THREE.Vector3[] = [];
  for (let i = 0; i <= uSegments; i++) {
    const u = i / uSegments;
    const p = new THREE.Vector3();
    evalCenter(u, p);
    centers.push(p);
  }

  for (let i = 0; i <= uSegments; i++) {
    const prev = centers[(i - 1 + uSegments) % uSegments];
    const next = centers[(i + 1) % uSegments];
    tangents.push(new THREE.Vector3().subVectors(next, prev).normalize());
  }

  // Parallel transport frames to avoid Frenet torsion flips
  const normals: THREE.Vector3[] = [];
  const binormals: THREE.Vector3[] = [];
  const refUp = new THREE.Vector3(0, 1, 0);
  if (Math.abs(tangents[0].dot(refUp)) > 0.9) refUp.set(1, 0, 0);
  const n0 = new THREE.Vector3().crossVectors(tangents[0], refUp).normalize();
  const b0 = new THREE.Vector3().crossVectors(tangents[0], n0).normalize();
  normals.push(n0);
  binormals.push(b0);

  for (let i = 1; i <= uSegments; i++) {
    const prevN = normals[i - 1].clone();
    const prevT = tangents[i - 1];
    const currT = tangents[i];
    const axis = new THREE.Vector3().crossVectors(prevT, currT);
    if (axis.lengthSq() > 1e-8) {
      axis.normalize();
      const angle = Math.acos(THREE.MathUtils.clamp(prevT.dot(currT), -1, 1));
      prevN.applyAxisAngle(axis, angle);
    }
    prevN.normalize();
    normals.push(prevN);
    binormals.push(new THREE.Vector3().crossVectors(currT, prevN).normalize());
  }

  // Close loop twist correction so i=0 and i=uSegments match seamlessly
  const endN = normals[uSegments];
  const twistError = Math.atan2(
    endN.dot(binormals[0]),
    endN.dot(normals[0])
  );

  for (let i = 0; i <= uSegments; i++) {
    const u = i / uSegments;
    const theta = u * Math.PI * 2;
    const center = centers[i];

    // Smoothly distribute twist closure around the loop
    const corrAngle = -twistError * u;
    const n = normals[i].clone().applyAxisAngle(tangents[i], corrAngle);
    const b = binormals[i].clone().applyAxisAngle(tangents[i], corrAngle);

    // Sculptural ribbon swell & pinch without self-intersection
    const swell = 1 + 0.22 * Math.cos(3 * theta) + 0.08 * Math.sin(6 * theta);
    const rx = 0.205 * swell;
    const ry = 0.142 * (1 + 0.18 * Math.sin(3 * theta + 0.7));

    for (let j = 0; j <= vSegments; j++) {
      const v = j / vSegments;
      const phi = v * Math.PI * 2;
      const flute = 1 + 0.05 * Math.cos(3 * phi + 4 * theta);

      const cosPhi = Math.cos(phi) * rx * flute;
      const sinPhi = Math.sin(phi) * ry * flute;

      const vx = center.x + n.x * cosPhi + b.x * sinPhi;
      const vy = center.y + n.y * cosPhi + b.y * sinPhi;
      const vz = center.z + n.z * cosPhi + b.z * sinPhi;

      positions.push(vx, vy, vz);
      uvs.push(u, v);
    }
  }

  const stride = vSegments + 1;
  for (let i = 0; i < uSegments; i++) {
    for (let j = 0; j < vSegments; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function ObsidianCore({
  scale = 1,
  quality,
  reducedMotion,
}: ObsidianCoreProps) {
  const groupRef = useRef<THREE.Group>(null);
  const sculptureRef = useRef<THREE.Mesh>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const haloOneRef = useRef<THREE.Mesh>(null);
  const haloTwoRef = useRef<THREE.Mesh>(null);

  const sculptureGeo = useMemo(() => {
    const uSegs = quality === "desktop" ? 180 : quality === "tablet" ? 110 : 76;
    const vSegs = quality === "desktop" ? 38 : quality === "tablet" ? 24 : 18;
    return buildObsidianSculptureGeometry(uSegs, vSegs);
  }, [quality]);

  const innerGeo = useMemo(
    () => new THREE.IcosahedronGeometry(0.42, quality === "desktop" ? 4 : 2),
    [quality]
  );

  const haloOneGeo = useMemo(
    () => new THREE.TorusGeometry(1.74, 0.007, 8, quality === "mobile" ? 48 : 96),
    [quality]
  );

  const haloTwoGeo = useMemo(
    () => new THREE.TorusGeometry(2.04, 0.0055, 8, quality === "mobile" ? 48 : 96),
    [quality]
  );

  useEffect(() => {
    return () => {
      sculptureGeo.dispose();
      innerGeo.dispose();
      haloOneGeo.dispose();
      haloTwoGeo.dispose();
    };
  }, [haloOneGeo, haloTwoGeo, innerGeo, sculptureGeo]);

  useFrame((state, delta) => {
    if (Math.abs(state.camera.position.y) >= 11.5) return;
    const dt = Math.min(delta, 0.05);
    const group = groupRef.current;
    if (!group) return;

    const scrollPull = Math.min(1, stageState.scrollProgress / 0.22);
    const holdBoost = 1 + stageState.holdIntensity * 1.4;

    if (!reducedMotion) {
      const targetRotX =
        stageState.pointerY * 0.24 + scrollPull * 0.45;
      const targetRotY =
        stageState.pointerX * 0.36 +
        state.clock.elapsedTime * 0.13 +
        scrollPull * 1.35;

      group.rotation.x = THREE.MathUtils.lerp(
        group.rotation.x,
        targetRotX,
        dt * 3.5
      );
      group.rotation.y = THREE.MathUtils.lerp(
        group.rotation.y,
        targetRotY,
        dt * 3.5
      );

      if (sculptureRef.current) {
        sculptureRef.current.rotation.z += dt * 0.07 * holdBoost;
      }
      if (innerCoreRef.current) {
        innerCoreRef.current.rotation.y -= dt * 0.18 * holdBoost;
      }
      if (haloOneRef.current) {
        haloOneRef.current.rotation.z -= dt * 0.22 * holdBoost;
      }
      if (haloTwoRef.current) {
        haloTwoRef.current.rotation.x += dt * 0.16 * holdBoost;
      }
    }

    const pulseScale = scale * (1 + stageState.holdIntensity * 0.045);
    group.scale.setScalar(
      THREE.MathUtils.lerp(group.scale.x, pulseScale, dt * 6)
    );
  });

  const coreContent = (
    <group ref={groupRef} scale={scale}>
      {/* Sculpted organic intertwined liquid-chrome form */}
      <mesh ref={sculptureRef} geometry={sculptureGeo}>
        <ObsidianCoreMaterial quality={quality} reducedMotion={reducedMotion} />
      </mesh>

      {/* Inner suspended obsidian core */}
      <mesh ref={innerCoreRef} geometry={innerGeo}>
        <ObsidianCoreMaterial quality={quality} reducedMotion={reducedMotion} />
      </mesh>

      {/* Precision metallic orbital filaments */}
      <mesh
        ref={haloOneRef}
        geometry={haloOneGeo}
        rotation={[Math.PI / 2.45, 0.28, 0]}
      >
        <meshBasicMaterial color="#22D3EE" transparent opacity={0.48} />
      </mesh>

      <mesh
        ref={haloTwoRef}
        geometry={haloTwoGeo}
        rotation={[Math.PI / 3.1, -0.52, 0.15]}
      >
        <meshBasicMaterial color="#8B5CF6" transparent opacity={0.38} />
      </mesh>
    </group>
  );

  if (reducedMotion) {
    return coreContent;
  }

  return (
    <Float speed={1.35} rotationIntensity={0.18} floatIntensity={0.36}>
      {coreContent}
    </Float>
  );
}
