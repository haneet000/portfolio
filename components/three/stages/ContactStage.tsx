"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { DELIVERED_CONTENT, DeliveredOutcome } from "@/content/data";
import { soundEngine } from "@/lib/sound";
import {
  publishSelectedDelivered,
  stageState,
  subscribeSelectedDelivered,
} from "@/lib/stageState";

const STAGE_Y = -60;

interface OutcomeNodeMeshProps {
  outcome: DeliveredOutcome;
  isSelected: boolean;
  interactive: boolean;
  reducedMotion: boolean;
  nodeGeo: THREE.OctahedronGeometry;
  ringGeo: THREE.TorusGeometry;
  hitGeo: THREE.SphereGeometry;
  onSelect: () => void;
}

function OutcomeNodeMesh({
  outcome,
  isSelected,
  interactive,
  reducedMotion,
  nodeGeo,
  ringGeo,
  hitGeo,
  onSelect,
}: OutcomeNodeMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const polyRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const targetScale = isSelected ? 1.28 : hovered ? 1.15 : 0.92;
    const next = THREE.MathUtils.lerp(
      groupRef.current.scale.x,
      targetScale,
      reducedMotion ? 1 : dt * 7
    );
    groupRef.current.scale.setScalar(next);

    if (!reducedMotion && polyRef.current) {
      polyRef.current.rotation.y += dt * (isSelected ? 0.75 : 0.25);
      groupRef.current.position.y =
        outcome.nodePosition[1] +
        Math.sin(state.clock.elapsedTime * 1.15 + outcome.nodePosition[0]) * 0.05;
    }
  });

  const activeColor = isSelected ? "#A3E635" : outcome.color;

  return (
    <group ref={groupRef} position={outcome.nodePosition}>
      {interactive ? (
        <mesh
          geometry={hitGeo}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            soundEngine.hover();
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = "";
          }}
          onClick={(e) => {
            e.stopPropagation();
            soundEngine.click();
            onSelect();
          }}
        >
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      ) : null}

      <mesh ref={polyRef} geometry={nodeGeo}>
        <meshStandardMaterial
          color="#0A0E17"
          emissive={activeColor}
          emissiveIntensity={isSelected ? 1.7 : hovered ? 1.3 : 0.7}
          wireframe={!isSelected}
          roughness={0.35}
          metalness={0.5}
          toneMapped={false}
        />
      </mesh>

      <mesh geometry={ringGeo} rotation={[Math.PI / 2.5, 0.2, 0]}>
        <meshBasicMaterial
          color={activeColor}
          transparent
          opacity={isSelected ? 0.85 : hovered ? 0.55 : 0.26}
        />
      </mesh>
    </group>
  );
}

interface ContactStageProps {
  count: number;
  isMobile: boolean;
  reducedMotion: boolean;
}

export function ContactStage({
  count,
  isMobile,
  reducedMotion,
}: ContactStageProps) {
  const groupRef = useRef<THREE.Group>(null);
  const rigRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const { size } = useThree();
  const isCompactLandscape =
    !isMobile && (size.width <= 1120 || size.height <= 800);

  const [selectedId, setSelectedId] = useState<string>(
    stageState.selectedDeliveredId || "quick-commerce"
  );
  const [isActiveStage, setIsActiveStage] = useState(false);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tempPos = useMemo(() => new THREE.Vector3(), []);
  const burstProgress = useRef(0);
  const prevAcked = useRef(false);

  const coreGeo = useMemo(() => new THREE.IcosahedronGeometry(0.62, 1), []);
  const innerCoreGeo = useMemo(() => new THREE.OctahedronGeometry(0.34, 0), []);
  const ringGeo = useMemo(
    () => new THREE.TorusGeometry(1.18, 0.016, 10, 68),
    []
  );
  const nodeGeo = useMemo(() => new THREE.OctahedronGeometry(0.24, 0), []);
  const nodeRingGeo = useMemo(
    () => new THREE.TorusGeometry(0.42, 0.012, 8, isMobile ? 28 : 40),
    [isMobile]
  );
  const hitGeo = useMemo(() => new THREE.SphereGeometry(0.62, 10, 10), []);
  const sphereGeo = useMemo(() => new THREE.SphereGeometry(1, 8, 8), []);

  // Build baseline cyan topology + curved delivery conduits from each outcome -> central core
  const { conduits, baseTopologyGeo } = useMemo(() => {
    const map = new Map<
      string,
      { curve: THREE.CatmullRomCurve3; tubeGeo: THREE.TubeGeometry }
    >();
    const pts: number[] = [];
    const core = new THREE.Vector3(0, 0, 0);
    const outcomes = DELIVERED_CONTENT.outcomes;

    outcomes.forEach((o, idx) => {
      const origin = new THREE.Vector3(...o.nodePosition);
      const mid = origin.clone().lerp(core, 0.5);
      mid.z += 0.35;

      const curve = new THREE.CatmullRomCurve3([origin, mid, core.clone()]);
      const sampled = curve.getPoints(18);
      for (let i = 0; i < sampled.length - 1; i++) {
        pts.push(
          sampled[i].x,
          sampled[i].y,
          sampled[i].z,
          sampled[i + 1].x,
          sampled[i + 1].y,
          sampled[i + 1].z
        );
      }

      // Connect outer crown neighbors cleanly
      const next = outcomes[(idx + 1) % outcomes.length];
      pts.push(...o.nodePosition, ...next.nodePosition);

      const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.016, 6, false);
      map.set(o.id, { curve, tubeGeo });
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));

    return { conduits: map, baseTopologyGeo: geo };
  }, []);

  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const theta = (i / count) * Math.PI * 2;
        const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
        const radius = 3.1 + (i % 4) * 0.4;
        return {
          dir: new THREE.Vector3(
            Math.sin(phi) * Math.cos(theta),
            Math.sin(phi) * Math.sin(theta),
            Math.cos(phi)
          ),
          radius,
          speed: reducedMotion ? 0.04 : 0.22 + (i % 4) * 0.05,
          offset: ((i * 19) % 100) / 100,
          isConduitRider: i % 3 === 0,
          color: new THREE.Color(
            i % 3 === 0 ? "#A3E635" : i % 2 === 0 ? "#22D3EE" : "#8B5CF6"
          ),
        };
      }),
    [count, reducedMotion]
  );

  useEffect(() => {
    const unsub = subscribeSelectedDelivered(setSelectedId);
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!meshRef.current) return;
    particles.forEach((p, idx) => meshRef.current?.setColorAt(idx, p.color));
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [particles]);

  useEffect(() => {
    return () => {
      coreGeo.dispose();
      innerCoreGeo.dispose();
      ringGeo.dispose();
      nodeGeo.dispose();
      nodeRingGeo.dispose();
      hitGeo.dispose();
      sphereGeo.dispose();
      baseTopologyGeo.dispose();
      conduits.forEach((c) => c.tubeGeo.dispose());
    };
  }, [
    baseTopologyGeo,
    conduits,
    coreGeo,
    hitGeo,
    innerCoreGeo,
    nodeGeo,
    nodeRingGeo,
    ringGeo,
    sphereGeo,
  ]);

  const activeOutcome =
    DELIVERED_CONTENT.outcomes.find((o) => o.id === selectedId) ??
    DELIVERED_CONTENT.outcomes[0];
  const activeConduit = conduits.get(activeOutcome.id);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const isNear = Math.abs(state.camera.position.y - STAGE_Y) < 9.5;
    groupRef.current.visible = isNear;
    if (!isNear) return;

    const currentlyContact = stageState.activeStage === "contact";
    if (currentlyContact !== isActiveStage) {
      setIsActiveStage(currentlyContact);
    }

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const acked = stageState.contactAcked;

    if (acked && !prevAcked.current) {
      burstProgress.current = 1;
    }
    prevAcked.current = acked;

    if (burstProgress.current > 0) {
      burstProgress.current = Math.max(0, burstProgress.current - dt * 0.85);
    }

    if (rigRef.current && !reducedMotion) {
      const targetScale = THREE.MathUtils.lerp(
        1,
        0.86,
        THREE.MathUtils.clamp(stageState.deliveredDetailProgress, 0, 1)
      );
      rigRef.current.scale.setScalar(
        THREE.MathUtils.lerp(rigRef.current.scale.x, targetScale, dt * 4)
      );

      const targetRotY = isMobile
        ? Math.sin(t * 0.18) * 0.08
        : stageState.pointerX * 0.14 + Math.sin(t * 0.2) * 0.06;
      const targetRotX =
        (isMobile ? 0 : -stageState.pointerY * 0.07) +
        (stageState.deliveredProgress - 0.5) * 0.1;

      rigRef.current.rotation.y = THREE.MathUtils.lerp(
        rigRef.current.rotation.y,
        targetRotY,
        dt * 3
      );
      rigRef.current.rotation.x = THREE.MathUtils.lerp(
        rigRef.current.rotation.x,
        targetRotX,
        dt * 3
      );
    }

    if (coreRef.current) {
      const pulse = 1 + Math.sin(t * 2.8) * 0.07 + burstProgress.current * 0.42;
      coreRef.current.scale.setScalar(pulse);
      if (!reducedMotion) {
        coreRef.current.rotation.y += dt * 0.42;
      }
      const mat = coreRef.current.material as THREE.MeshStandardMaterial;
      mat.emissive.set(acked ? "#A3E635" : "#22D3EE");
      mat.emissiveIntensity = acked ? 2.0 : 1.05;
    }

    if (innerCoreRef.current && !reducedMotion) {
      innerCoreRef.current.rotation.y -= dt * 0.55;
      innerCoreRef.current.rotation.x += dt * 0.25;
    }

    if (ringRef.current) {
      const ringScale = 1 + (1 - burstProgress.current) * (acked ? 1.65 : 0.15);
      ringRef.current.scale.setScalar(
        acked ? ringScale : 1 + Math.sin(t * 1.9) * 0.04
      );
      const mat = ringRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = acked ? 0.72 : 0.34;
    }

    const mesh = meshRef.current;
    if (!mesh) return;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const progress = reducedMotion
        ? p.offset
        : (t * p.speed + p.offset) % 1;

      if (p.isConduitRider && activeConduit && !acked) {
        activeConduit.curve.getPointAt(progress, tempPos);
        dummy.position.copy(tempPos);
        dummy.scale.setScalar(0.048);
      } else {
        const dist = acked
          ? 0.3 + burstProgress.current * p.radius * 1.15
          : p.radius * (1 - progress);
        dummy.position.copy(p.dir).multiplyScalar(dist);
        const s = 0.04 * (acked ? 1.2 : 0.65 + progress * 0.45);
        dummy.scale.setScalar(s);
      }

      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group
      ref={groupRef}
      position={[0, STAGE_Y, -10]}
      scale={isMobile ? 0.43 : isCompactLandscape ? 0.72 : 0.88}
    >
      <group ref={rigRef}>
        {/* Central Convergence Core */}
        <mesh ref={coreRef} geometry={coreGeo}>
          <meshStandardMaterial
            color="#0A0E17"
            emissive="#22D3EE"
            emissiveIntensity={1.05}
            wireframe
          />
        </mesh>

        <mesh ref={innerCoreRef} geometry={innerCoreGeo}>
          <meshStandardMaterial
            color="#04060B"
            emissive="#8B5CF6"
            emissiveIntensity={0.85}
          />
        </mesh>

        <mesh
          ref={ringRef}
          rotation={[Math.PI / 2.2, 0.2, 0]}
          geometry={ringGeo}
        >
          <meshBasicMaterial color="#A3E635" transparent opacity={0.34} />
        </mesh>

        {/* Baseline Cyan Event Connections + Outer Crown Perimeter */}
        <lineSegments geometry={baseTopologyGeo}>
          <lineBasicMaterial color="#22D3EE" transparent opacity={0.2} />
        </lineSegments>

        {/* Active Lime Completed Delivery Path */}
        {activeConduit ? (
          <mesh geometry={activeConduit.tubeGeo}>
            <meshBasicMaterial
              color="#A3E635"
              transparent
              opacity={0.78}
              toneMapped={false}
            />
          </mesh>
        ) : null}

        {/* Outcome Nodes */}
        {DELIVERED_CONTENT.outcomes.map((outcome) => (
          <OutcomeNodeMesh
            key={outcome.id}
            outcome={outcome}
            isSelected={activeOutcome.id === outcome.id}
            interactive={isActiveStage && !isMobile && !reducedMotion}
            reducedMotion={reducedMotion}
            nodeGeo={nodeGeo}
            ringGeo={nodeRingGeo}
            hitGeo={hitGeo}
            onSelect={() => publishSelectedDelivered(outcome.id)}
          />
        ))}

        {/* Convergence & ACK Signal Particles */}
        <instancedMesh ref={meshRef} args={[sphereGeo, undefined, count]}>
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>
      </group>
    </group>
  );
}
