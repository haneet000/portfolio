"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { EXPERIENCE_CONTENT, ExperienceItem } from "@/content/data";
import { soundEngine } from "@/lib/sound";
import {
  publishSelectedExperience,
  stageState,
  subscribeSelectedExperience,
} from "@/lib/stageState";

const STAGE_Y = -36;

interface CompanyNodeProps {
  item: ExperienceItem;
  isSelected: boolean;
  interactive: boolean;
  reducedMotion: boolean;
  nodeGeo: THREE.OctahedronGeometry;
  collarGeo: THREE.TorusGeometry;
  hitGeo: THREE.SphereGeometry;
  pillarGeo: THREE.BoxGeometry;
  onSelect: () => void;
}

function CompanyNode({
  item,
  isSelected,
  interactive,
  reducedMotion,
  nodeGeo,
  collarGeo,
  hitGeo,
  pillarGeo,
  onSelect,
}: CompanyNodeProps) {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const collarRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const outputOffset = useMemo<[number, number, number]>(() => {
    if (item.nodePosition[0] === 0) return [0.9, -0.16, 0.25];
    return [Math.sign(item.nodePosition[0]) * 0.72, -0.52, 0.25];
  }, [item.nodePosition]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);

    const targetScale = isSelected ? 1.24 : hovered ? 1.12 : 0.94;
    const nextScale = THREE.MathUtils.lerp(
      groupRef.current.scale.x,
      targetScale,
      reducedMotion ? 1 : dt * 8
    );
    groupRef.current.scale.setScalar(nextScale);

    if (!reducedMotion) {
      if (coreRef.current) {
        coreRef.current.rotation.y += dt * (isSelected ? 0.7 : 0.25);
      }
      if (collarRef.current) {
        collarRef.current.rotation.z += dt * (isSelected ? -0.45 : -0.15);
      }
      groupRef.current.position.y =
        item.nodePosition[1] +
        Math.sin(state.clock.elapsedTime * 1.1 + item.seq * 1.4) * 0.06;
    }
  });

  const emissiveIntensity = isSelected ? 1.75 : hovered ? 1.35 : 0.72;
  const ringOpacity = isSelected ? 0.88 : hovered ? 0.6 : 0.28;

  return (
    <group ref={groupRef} position={item.nodePosition}>
      {/* Invisible pointer hit target for comfortable node selection */}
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

      {/* Organization node polyhedron */}
      <mesh ref={coreRef} geometry={nodeGeo}>
        <meshStandardMaterial
          color="#0A0E17"
          emissive={item.color}
          emissiveIntensity={emissiveIntensity}
          wireframe={!isSelected}
          roughness={0.35}
          metalness={0.5}
          toneMapped={false}
        />
      </mesh>

      {/* Enclosing telemetry halo */}
      <mesh
        ref={collarRef}
        geometry={collarGeo}
        rotation={[Math.PI / 2.6, 0.25, 0]}
      >
        <meshBasicMaterial
          color={item.color}
          transparent
          opacity={ringOpacity}
        />
      </mesh>

      {/* Output Layer architectural bars anchored beside environment node */}
      <group position={outputOffset}>
        <mesh position={[0, 0.08, 0]} scale={[0.14, isSelected ? 0.42 : 0.24, 0.14]} geometry={pillarGeo}>
          <meshStandardMaterial
            color="#0A0E17"
            emissive={item.color}
            emissiveIntensity={isSelected ? 1.25 : 0.45}
            transparent
            opacity={isSelected ? 0.92 : 0.55}
          />
        </mesh>
        <mesh position={[0.2, 0.02, 0.08]} scale={[0.12, isSelected ? 0.28 : 0.16, 0.12]} geometry={pillarGeo}>
          <meshStandardMaterial
            color="#0A0E17"
            emissive="#22D3EE"
            emissiveIntensity={isSelected ? 1.0 : 0.35}
            transparent
            opacity={isSelected ? 0.85 : 0.45}
          />
        </mesh>
      </group>
    </group>
  );
}

interface ExperienceStageProps {
  packetCount: number;
  isMobile: boolean;
  reducedMotion: boolean;
}

export function ExperienceStage({
  packetCount,
  isMobile,
  reducedMotion,
}: ExperienceStageProps) {
  const groupRef = useRef<THREE.Group>(null);
  const rigRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.InstancedMesh>(null);
  const { size } = useThree();
  const isCompactLandscape = !isMobile && (size.width <= 1120 || size.height <= 800);
  const [selectedId, setSelectedId] = useState<string>(
    stageState.selectedExperienceId || "emiza"
  );
  const [isActiveStage, setIsActiveStage] = useState(false);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tempPos = useMemo(() => new THREE.Vector3(), []);

  // Shared geometries disposed cleanly on unmount
  const hubOuterGeo = useMemo(() => new THREE.IcosahedronGeometry(0.68, 1), []);
  const hubInnerGeo = useMemo(() => new THREE.OctahedronGeometry(0.38, 0), []);
  const hubRingGeo = useMemo(
    () => new THREE.TorusGeometry(1.12, 0.012, 8, 64),
    []
  );
  const spineGeo = useMemo(
    () => new THREE.CylinderGeometry(0.012, 0.012, 3.4, 8),
    []
  );
  const nodeGeo = useMemo(() => new THREE.OctahedronGeometry(0.32, 0), []);
  const collarGeo = useMemo(
    () => new THREE.TorusGeometry(0.56, 0.015, 8, isMobile ? 32 : 48),
    [isMobile]
  );
  const hitGeo = useMemo(() => new THREE.SphereGeometry(0.75, 10, 10), []);
  const pillarGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const pulseGeo = useMemo(() => new THREE.SphereGeometry(1, 8, 8), []);

  // Precompute curved CatmullRom conduits from Core -> Each Company + Career Progression edges
  const { conduits, baseEdgesGeo } = useMemo(() => {
    const map = new Map<
      string,
      { curve: THREE.CatmullRomCurve3; tubeGeo: THREE.TubeGeometry }
    >();
    const basePts: number[] = [];
    const core = new THREE.Vector3(0, 0, 0);

    EXPERIENCE_CONTENT.items.forEach((item) => {
      const target = new THREE.Vector3(...item.nodePosition);
      const mid = core.clone().lerp(target, 0.5);
      mid.y += item.nodePosition[1] < 0 ? -0.35 : 0.45;
      mid.z += 0.45;

      const curve = new THREE.CatmullRomCurve3([core.clone(), mid, target]);
      const sampled = curve.getPoints(24);
      for (let i = 0; i < sampled.length - 1; i++) {
        basePts.push(
          sampled[i].x,
          sampled[i].y,
          sampled[i].z,
          sampled[i + 1].x,
          sampled[i + 1].y,
          sampled[i + 1].z
        );
      }

      const tubeGeo = new THREE.TubeGeometry(curve, 28, 0.018, 6, false);
      map.set(item.id, { curve, tubeGeo });
    });

    // Subtle career progression links: Surepass -> NeuVior -> Emiza
    const order = ["surepass", "neuvior", "emiza"];
    for (let i = 0; i < order.length - 1; i++) {
      const from = EXPERIENCE_CONTENT.items.find((x) => x.id === order[i]);
      const to = EXPERIENCE_CONTENT.items.find((x) => x.id === order[i + 1]);
      if (from && to) {
        basePts.push(
          ...from.nodePosition,
          ...to.nodePosition
        );
      }
    }

    const linesGeo = new THREE.BufferGeometry();
    linesGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(basePts, 3)
    );

    return { conduits: map, baseEdgesGeo: linesGeo };
  }, []);

  const selectedItem =
    EXPERIENCE_CONTENT.items.find((i) => i.id === selectedId) ??
    EXPERIENCE_CONTENT.items[0];
  const activeConduit = conduits.get(selectedItem.id);

  const pulseSeeds = useMemo(
    () =>
      Array.from({ length: packetCount }, (_, i) => ({
        offset: i / Math.max(1, packetCount),
        speed: reducedMotion ? 0 : 0.22 + (i % 3) * 0.05,
        scale: 0.042 + (i % 2) * 0.012,
      })),
    [packetCount, reducedMotion]
  );

  useEffect(() => {
    const unsub = subscribeSelectedExperience(setSelectedId);
    return () => {
      unsub();
    };
  }, []);

  // Cleanup GPU buffers
  useEffect(() => {
    return () => {
      hubOuterGeo.dispose();
      hubInnerGeo.dispose();
      hubRingGeo.dispose();
      spineGeo.dispose();
      nodeGeo.dispose();
      collarGeo.dispose();
      hitGeo.dispose();
      pillarGeo.dispose();
      pulseGeo.dispose();
      baseEdgesGeo.dispose();
      conduits.forEach((c) => c.tubeGeo.dispose());
    };
  }, [
    baseEdgesGeo,
    collarGeo,
    conduits,
    hitGeo,
    hubInnerGeo,
    hubOuterGeo,
    hubRingGeo,
    nodeGeo,
    pillarGeo,
    pulseGeo,
    spineGeo,
  ]);

  // Recolor pulse instances to match selected company color without allocations
  useEffect(() => {
    if (!pulseRef.current) return;
    const c = new THREE.Color(selectedItem.color);
    for (let i = 0; i < packetCount; i++) {
      pulseRef.current.setColorAt(i, c);
    }
    if (pulseRef.current.instanceColor) {
      pulseRef.current.instanceColor.needsUpdate = true;
    }
  }, [packetCount, selectedItem.color]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const isNear = Math.abs(state.camera.position.y - STAGE_Y) < 9.2;
    groupRef.current.visible = isNear;
    if (!isNear) return;

    const currentlyExperience = stageState.activeStage === "experience";
    if (currentlyExperience !== isActiveStage) {
      setIsActiveStage(currentlyExperience);
    }

    const dt = Math.min(delta, 0.05);

    if (rigRef.current && !reducedMotion) {
      const detail = THREE.MathUtils.clamp(
        stageState.experienceDetailProgress,
        0,
        1
      );
      const compactScale = THREE.MathUtils.lerp(1, 0.86, detail);
      rigRef.current.scale.setScalar(
        THREE.MathUtils.lerp(rigRef.current.scale.x, compactScale, dt * 4)
      );

      const targetRotY = isMobile
        ? Math.sin(state.clock.elapsedTime * 0.2) * 0.08
        : stageState.pointerX * 0.14 + Math.sin(state.clock.elapsedTime * 0.22) * 0.06;
      const targetRotX =
        (isMobile ? 0 : -stageState.pointerY * 0.07) +
        (stageState.experienceProgress - 0.5) * 0.12;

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

    const mesh = pulseRef.current;
    if (mesh && activeConduit) {
      const t = state.clock.elapsedTime;
      for (let i = 0; i < pulseSeeds.length; i++) {
        const seed = pulseSeeds[i];
        const u = reducedMotion ? seed.offset : (t * seed.speed + seed.offset) % 1;
        activeConduit.curve.getPointAt(u, tempPos);
        dummy.position.copy(tempPos);
        dummy.scale.setScalar(seed.scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group
      ref={groupRef}
      position={[0, STAGE_Y, -7]}
      scale={isMobile ? 0.54 : isCompactLandscape ? 0.78 : 1}
    >
      <group ref={rigRef}>
        {/* Central Network Core */}
        <group>
          <mesh geometry={hubOuterGeo}>
            <meshStandardMaterial
              color="#0A0E17"
              emissive="#22D3EE"
              emissiveIntensity={0.8}
              wireframe
            />
          </mesh>
          <mesh geometry={hubInnerGeo}>
            <meshStandardMaterial
              color="#04060B"
              emissive="#8B5CF6"
              emissiveIntensity={0.85}
            />
          </mesh>
          <mesh geometry={hubRingGeo} rotation={[Math.PI / 2.2, 0.15, 0]}>
            <meshBasicMaterial color="#22D3EE" transparent opacity={0.28} />
          </mesh>
          <mesh geometry={spineGeo}>
            <meshBasicMaterial color="#8B5CF6" transparent opacity={0.14} />
          </mesh>
        </group>

        {/* Baseline network pathways & career progression edges */}
        <lineSegments geometry={baseEdgesGeo}>
          <lineBasicMaterial color="#22D3EE" transparent opacity={0.2} />
        </lineSegments>

        {/* Active highlighted consumer connection conduit */}
        {activeConduit ? (
          <mesh geometry={activeConduit.tubeGeo}>
            <meshBasicMaterial
              color={selectedItem.color}
              transparent
              opacity={0.78}
              toneMapped={false}
            />
          </mesh>
        ) : null}

        {/* Animated execution signal packets along selected pathway */}
        <instancedMesh ref={pulseRef} args={[pulseGeo, undefined, packetCount]}>
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>

        {/* Company Environment Nodes */}
        {EXPERIENCE_CONTENT.items.map((item) => (
          <CompanyNode
            key={item.id}
            item={item}
            isSelected={selectedItem.id === item.id}
            interactive={isActiveStage && !isMobile && !reducedMotion}
            reducedMotion={reducedMotion}
            nodeGeo={nodeGeo}
            collarGeo={collarGeo}
            hitGeo={hitGeo}
            pillarGeo={pillarGeo}
            onSelect={() => publishSelectedExperience(item.id)}
          />
        ))}
      </group>
    </group>
  );
}
