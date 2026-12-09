"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { stageState } from "@/lib/stageState";

const LANE_Y = [-1.5, -0.5, 0.5, 1.5];
const LANE_COLORS = ["#16879E", "#6D46C7", "#16879E", "#75AD24"];
const STAGE_Y = -12;

interface AboutStageProps {
  packetCount: number;
  reducedMotion: boolean;
}

export function AboutStage({ packetCount, reducedMotion }: AboutStageProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const brokerRackRef = useRef<THREE.Group>(null);
  const ackRingsRef = useRef<(THREE.Mesh | null)[]>([]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Shared reusable geometries (disposed on unmount)
  const railGeo = useMemo(() => new THREE.CylinderGeometry(0.0075, 0.0075, 13.6, 6), []);
  const packetGeo = useMemo(() => new THREE.CapsuleGeometry(1, 1.5, 4, 8), []);
  const brokerColumnGeo = useMemo(() => new THREE.BoxGeometry(0.85, 3.6, 0.85), []);
  const brokerCoreGeo = useMemo(() => new THREE.OctahedronGeometry(0.5, 0), []);
  const nodeRingGeo = useMemo(() => new THREE.TorusGeometry(0.22, 0.012, 8, 28), []);
  const datumBarGeo = useMemo(() => new THREE.BoxGeometry(13.6, 0.007, 0.007), []);

  const gridGeo = useMemo(() => {
    const pts: number[] = [];
    for (let x = -6; x <= 6; x += 2) {
      pts.push(x, -2.6, -2.2, x, 2.6, -2.2);
    }
    for (let y = -2; y <= 2; y += 1) {
      pts.push(-6.5, y, -2.2, 6.5, y, -2.2);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return geo;
  }, []);

  const packets = useMemo(
    () =>
      Array.from({ length: packetCount }, (_, i) => ({
        lane: i % LANE_Y.length,
        offset: i / packetCount + ((i * 29) % 100) / 1000,
        speed: reducedMotion ? 0.025 : 0.14 + (i % 4) * 0.025,
        baseColor: new THREE.Color(LANE_COLORS[i % LANE_COLORS.length]),
        ackColor: new THREE.Color("#7AB826"),
      })),
    [packetCount, reducedMotion]
  );

  const tempColor = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    if (!meshRef.current) return;
    packets.forEach((p, i) => meshRef.current?.setColorAt(i, p.baseColor));
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [packets]);

  useEffect(() => {
    return () => {
      railGeo.dispose();
      packetGeo.dispose();
      brokerColumnGeo.dispose();
      brokerCoreGeo.dispose();
      nodeRingGeo.dispose();
      datumBarGeo.dispose();
      gridGeo.dispose();
    };
  }, [
    brokerColumnGeo,
    brokerCoreGeo,
    datumBarGeo,
    gridGeo,
    nodeRingGeo,
    packetGeo,
    railGeo,
  ]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const isNear = Math.abs(state.camera.position.y - STAGE_Y) < 11.5;
    groupRef.current.visible = isNear;
    if (!isNear) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const orderFactor = THREE.MathUtils.clamp(stageState.aboutProgress, 0, 1);

    if (brokerRackRef.current) {
      const targetRotY = reducedMotion
        ? 0.35
        : (1 - orderFactor) * 0.52 + Math.sin(t * 0.32) * 0.05;
      const targetRotZ = reducedMotion ? 0 : (1 - orderFactor) * 0.14;
      brokerRackRef.current.rotation.y = THREE.MathUtils.lerp(
        brokerRackRef.current.rotation.y,
        targetRotY,
        dt * 4
      );
      brokerRackRef.current.rotation.z = THREE.MathUtils.lerp(
        brokerRackRef.current.rotation.z,
        targetRotZ,
        dt * 4
      );
    }

    if (!reducedMotion) {
      ackRingsRef.current.forEach((ring, idx) => {
        if (!ring) return;
        const pulse = 1 + Math.sin(t * 2.0 + idx * 0.8) * 0.06;
        ring.scale.setScalar(pulse);
      });
    }

    const mesh = meshRef.current;
    if (!mesh) return;

    for (let i = 0; i < packets.length; i++) {
      const p = packets[i];
      const u = (t * p.speed + p.offset) % 1;
      const x = -6.8 + u * 13.6;
      const y = LANE_Y[p.lane];
      const zDrift = (1 - orderFactor) * Math.sin(u * Math.PI * 2) * 0.32;
      const z = -0.35 + zDrift;

      dummy.position.set(x, y, z);
      dummy.rotation.set(0, 0, Math.PI / 2);
      dummy.scale.set(0.026, 0.14, 0.026);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      const isAck = u > 0.78;
      tempColor.copy(isAck ? p.ackColor : p.baseColor);
      mesh.setColorAt(i, tempColor);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef} position={[0, STAGE_Y, -4.8]}>
      {/* Background architectural datum wireframe */}
      <lineSegments geometry={gridGeo}>
        <lineBasicMaterial color="#22D3EE" transparent opacity={0.05} />
      </lineSegments>

      {/* Left Producer -> Broker structural column (subtle architectural depth) */}
      <group ref={brokerRackRef} position={[-4.5, 0, -0.5]}>
        <mesh geometry={brokerColumnGeo}>
          <meshStandardMaterial
            color="#0A0E17"
            emissive="#8B5CF6"
            emissiveIntensity={0.28}
            metalness={0.85}
            roughness={0.28}
            transparent
            opacity={0.55}
            wireframe
          />
        </mesh>
        <mesh geometry={brokerCoreGeo}>
          <meshStandardMaterial
            color="#04060B"
            emissive="#22D3EE"
            emissiveIntensity={0.35}
            metalness={0.9}
            roughness={0.22}
            transparent
            opacity={0.65}
            wireframe
          />
        </mesh>
      </group>

      {/* 4 Ordered Partition Rails + Right ACK Consumer Sink Rings */}
      {LANE_Y.map((y, idx) => (
        <group key={y}>
          <mesh
            position={[0, y, -0.35]}
            rotation={[0, 0, Math.PI / 2]}
            geometry={railGeo}
          >
            <meshBasicMaterial
              color={LANE_COLORS[idx]}
              transparent
              opacity={0.12}
            />
          </mesh>

          <mesh position={[0, y - 0.5, -1.8]} geometry={datumBarGeo}>
            <meshBasicMaterial color="#8B5CF6" transparent opacity={0.05} />
          </mesh>

          <mesh
            ref={(el) => {
              ackRingsRef.current[idx] = el;
            }}
            position={[4.8, y, -0.35]}
            rotation={[0, Math.PI / 2, 0]}
            geometry={nodeRingGeo}
          >
            <meshBasicMaterial color="#A3E635" transparent opacity={0.22} />
          </mesh>
        </group>
      ))}

      {/* Subdued instanced event packets behind editorial text */}
      <instancedMesh ref={meshRef} args={[packetGeo, undefined, packetCount]}>
        <meshBasicMaterial transparent opacity={0.44} />
      </instancedMesh>
    </group>
  );
}
