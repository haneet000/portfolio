"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

interface PacketStreamProps {
  count?: number;
  spread?: number;
  speed?: number;
}

const COLORS = ["#22D3EE", "#8B5CF6", "#A3E635", "#F59E0B"];

export function PacketStream({
  count = 84,
  spread = 1,
  speed = 0.22,
}: PacketStreamProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const curves = useMemo(() => {
    const paths = [
      [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(2.2 * spread, 1.3 * spread, -1.5),
        new THREE.Vector3(5.2 * spread, 0.6 * spread, -4.5),
        new THREE.Vector3(8.8 * spread, -1.1 * spread, -9),
      ],
      [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(-2.4 * spread, 1.1 * spread, -1.2),
        new THREE.Vector3(-5.0 * spread, -0.7 * spread, -4.8),
        new THREE.Vector3(-8.5 * spread, -1.8 * spread, -9.5),
      ],
      [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(1.6 * spread, -1.5 * spread, -1.8),
        new THREE.Vector3(3.8 * spread, -2.1 * spread, -5.2),
        new THREE.Vector3(7.4 * spread, -0.5 * spread, -10),
      ],
      [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(-1.5 * spread, -1.3 * spread, -2.0),
        new THREE.Vector3(-3.9 * spread, 1.5 * spread, -5.5),
        new THREE.Vector3(-7.6 * spread, 2.2 * spread, -9.5),
      ],
    ];
    return paths.map((pts) => new THREE.CatmullRomCurve3(pts));
  }, [spread]);

  const tubeGeometries = useMemo(
    () => curves.map((curve) => new THREE.TubeGeometry(curve, 48, 0.016, 6, false)),
    [curves]
  );

  const packetData = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      curveIndex: i % curves.length,
      offset: (i / count) + ((i * 37) % 100) / 1000,
      velocity: speed * (0.75 + ((i * 19) % 10) * 0.05),
      scale: 0.7 + ((i * 13) % 6) * 0.1,
      color: new THREE.Color(COLORS[i % COLORS.length]),
    }));
  }, [count, curves.length, speed]);

  useEffect(() => {
    if (!meshRef.current) return;
    packetData.forEach((p, idx) => {
      meshRef.current?.setColorAt(idx, p.color);
    });
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [packetData]);

  useEffect(() => {
    return () => {
      tubeGeometries.forEach((geo) => geo.dispose());
    };
  }, [tubeGeometries]);

  const tempPos = useMemo(() => new THREE.Vector3(), []);
  const tempTangent = useMemo(() => new THREE.Vector3(), []);
  const upVec = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;

    for (let i = 0; i < packetData.length; i++) {
      const p = packetData[i];
      const u = (t * p.velocity + p.offset) % 1;
      const curve = curves[p.curveIndex];
      curve.getPointAt(u, tempPos);
      curve.getTangentAt(u, tempTangent);

      dummy.position.copy(tempPos);
      dummy.quaternion.setFromUnitVectors(upVec, tempTangent.normalize());
      const pulse = 1 - Math.abs(u - 0.5) * 0.45;
      dummy.scale.set(
        0.045 * p.scale,
        0.16 * p.scale * pulse,
        0.045 * p.scale
      );
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {/* Translucent guide pipes */}
      {tubeGeometries.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshBasicMaterial
            color={i % 2 === 0 ? "#22D3EE" : "#8B5CF6"}
            transparent
            opacity={0.16}
          />
        </mesh>
      ))}

      {/* Instanced glowing message packets (1 draw call) */}
      <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
        <capsuleGeometry args={[1, 1.4, 4, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}
