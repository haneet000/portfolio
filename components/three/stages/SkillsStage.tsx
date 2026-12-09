"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { SkillCategory, SKILLS_CONTENT, SkillNodeItem } from "@/content/data";
import { soundEngine } from "@/lib/sound";
import {
  publishHoveredSkill,
  publishSelectedCategory,
  publishSelectedSkill,
  stageState,
  subscribeSelectedCategory,
  subscribeSelectedSkill,
} from "@/lib/stageState";

const STAGE_Y = -24;

const DOMAIN_TILTS: [number, number, number][] = [
  [0.12, 0, -0.05],
  [-0.1, 0, 0.08],
  [0.06, 0, 0.11],
  [-0.09, 0, -0.08],
  [0.14, 0, 0.03],
];

interface SkillNodeProps {
  item: SkillNodeItem;
  category: SkillCategory;
  localPos: THREE.Vector3;
  geometry: THREE.SphereGeometry;
  isCategoryActive: boolean;
  isSelectedNode: boolean;
  isConnectedNode: boolean;
  dimmed: boolean;
  interactive: boolean;
  onSelectNode: () => void;
}

function SkillNode({
  item,
  category,
  localPos,
  geometry,
  isCategoryActive,
  isSelectedNode,
  isConnectedNode,
  dimmed,
  interactive,
  onSelectNode,
}: SkillNodeProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const targetScale = isSelectedNode
      ? 1.9
      : hovered
        ? 1.65
        : isConnectedNode
          ? 1.38
          : isCategoryActive
            ? 1.22
            : 1.0;

    const s = THREE.MathUtils.lerp(
      meshRef.current.scale.x,
      targetScale,
      Math.min(delta * 10, 1)
    );
    meshRef.current.scale.setScalar(s);
  });

  const highlightColor = isSelectedNode ? "#A3E635" : category.color;

  return (
    <mesh
      ref={meshRef}
      position={localPos}
      geometry={geometry}
      onPointerOver={
        interactive
          ? (e) => {
              e.stopPropagation();
              setHovered(true);
              publishHoveredSkill({ name: item.name, category: category.name });
              soundEngine.hover();
              document.body.style.cursor = "pointer";
            }
          : undefined
      }
      onPointerOut={
        interactive
          ? () => {
              setHovered(false);
              publishHoveredSkill(null);
              document.body.style.cursor = "";
            }
          : undefined
      }
      onClick={
        interactive
          ? (e) => {
              e.stopPropagation();
              soundEngine.click();
              onSelectNode();
            }
          : undefined
      }
    >
      <meshStandardMaterial
        color={highlightColor}
        emissive={highlightColor}
        emissiveIntensity={
          isSelectedNode
            ? 2.2
            : hovered
              ? 1.85
              : isConnectedNode
                ? 1.4
                : isCategoryActive
                  ? 1.2
                  : 0.85
        }
        transparent
        opacity={dimmed && !isConnectedNode ? 0.22 : 0.96}
        toneMapped={false}
      />
    </mesh>
  );
}

interface SkillsStageProps {
  isMobile: boolean;
  reducedMotion: boolean;
}

export function SkillsStage({ isMobile, reducedMotion }: SkillsStageProps) {
  const groupRef = useRef<THREE.Group>(null);
  const rigRef = useRef<THREE.Group>(null);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(
    stageState.focusedSkillCategory
  );
  const [selectedSkillName, setSelectedSkillName] = useState<string | null>(
    stageState.selectedSkillName ?? "Python"
  );
  const [isSkillsActive, setIsSkillsActive] = useState(false);

  const sharedSphereGeo = useMemo(
    () => new THREE.SphereGeometry(0.145, isMobile ? 10 : 14, isMobile ? 10 : 14),
    [isMobile]
  );

  const hubOuterGeo = useMemo(() => new THREE.IcosahedronGeometry(0.76, 1), []);
  const hubInnerGeo = useMemo(() => new THREE.OctahedronGeometry(0.42, 0), []);
  const hubRingGeo = useMemo(
    () => new THREE.TorusGeometry(1.15, 0.01, 8, 64),
    []
  );

  // Precompute all node positions in constellation coordinates for pathway edges
  const { nodeLayout, pathwaysGeo, selectedNodeConnections } = useMemo(() => {
    const posMap = new Map<string, THREE.Vector3>();
    const layout = SKILLS_CONTENT.categories.map((cat, catIdx) => {
      const tilt = DOMAIN_TILTS[catIdx % DOMAIN_TILTS.length];
      const euler = new THREE.Euler(tilt[0], tilt[1], tilt[2]);

      const nodes = cat.items.map((item, idx) => {
        const angle = (idx / cat.items.length) * Math.PI * 2 + catIdx * 0.52;
        const localPos = new THREE.Vector3(
          Math.cos(angle) * cat.orbitRadius,
          Math.sin(angle * 2) * 0.22,
          Math.sin(angle) * cat.orbitRadius
        );
        const worldConstellationPos = localPos.clone().applyEuler(euler);
        posMap.set(item.name, worldConstellationPos);
        return { item, localPos, worldConstellationPos };
      });

      return { cat, tilt, nodes };
    });

    // Build single LineSegments BufferGeometry for cross-domain technology pathways
    const linePts: number[] = [];
    const seenPairs = new Set<string>();

    layout.forEach(({ nodes }) => {
      nodes.forEach(({ item, worldConstellationPos }) => {
        item.connections.forEach((targetName) => {
          const targetPos = posMap.get(targetName);
          if (!targetPos) return;
          const key = [item.name, targetName].sort().join("::");
          if (seenPairs.has(key)) return;
          seenPairs.add(key);
          linePts.push(
            worldConstellationPos.x,
            worldConstellationPos.y,
            worldConstellationPos.z,
            targetPos.x,
            targetPos.y,
            targetPos.z
          );
        });
      });
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(linePts, 3));

    const connMap = new Map<string, Set<string>>();
    layout.forEach(({ nodes }) => {
      nodes.forEach(({ item }) => {
        connMap.set(item.name, new Set(item.connections));
      });
    });

    return {
      nodeLayout: layout,
      pathwaysGeo: geo,
      selectedNodeConnections: connMap,
    };
  }, []);

  // Highlighted pathway lines for the currently selected technology
  const activePathwayGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    if (!selectedSkillName) {
      geo.setAttribute("position", new THREE.Float32BufferAttribute([], 3));
      return geo;
    }

    const posMap = new Map<string, THREE.Vector3>();
    let selectedItem: SkillNodeItem | null = null;
    let selectedPos: THREE.Vector3 | null = null;

    nodeLayout.forEach(({ nodes }) => {
      nodes.forEach(({ item, worldConstellationPos }) => {
        posMap.set(item.name, worldConstellationPos);
        if (item.name === selectedSkillName) {
          selectedItem = item;
          selectedPos = worldConstellationPos;
        }
      });
    });

    const pts: number[] = [];
    if (selectedItem && selectedPos) {
      const origin = selectedPos as THREE.Vector3;
      (selectedItem as SkillNodeItem).connections.forEach((target) => {
        const dest = posMap.get(target);
        if (!dest) return;
        pts.push(origin.x, origin.y, origin.z, dest.x, dest.y, dest.z);
      });
    }

    geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return geo;
  }, [nodeLayout, selectedSkillName]);

  useEffect(() => {
    const unsubCat = subscribeSelectedCategory(setActiveCategoryId);
    const unsubSkill = subscribeSelectedSkill(setSelectedSkillName);
    return () => {
      unsubCat();
      unsubSkill();
    };
  }, []);

  useEffect(() => {
    return () => {
      sharedSphereGeo.dispose();
      hubOuterGeo.dispose();
      hubInnerGeo.dispose();
      hubRingGeo.dispose();
      pathwaysGeo.dispose();
    };
  }, [hubInnerGeo, hubOuterGeo, hubRingGeo, pathwaysGeo, sharedSphereGeo]);

  useEffect(() => {
    return () => {
      activePathwayGeo.dispose();
    };
  }, [activePathwayGeo]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const isNear = Math.abs(state.camera.position.y - STAGE_Y) < 11.5;
    groupRef.current.visible = isNear;
    if (!isNear) return;

    const currentlySkills = stageState.activeStage === "skills";
    if (currentlySkills !== isSkillsActive) {
      setIsSkillsActive(currentlySkills);
    }

    if (rigRef.current && !reducedMotion) {
      const dt = Math.min(delta, 0.05);
      rigRef.current.rotation.y += dt * (activeCategoryId ? 0.045 : 0.085);
      rigRef.current.rotation.x = THREE.MathUtils.lerp(
        rigRef.current.rotation.x,
        (stageState.skillsProgress - 0.5) * 0.16,
        dt * 3
      );
    }
  });

  const connectedSet = selectedSkillName
    ? selectedNodeConnections.get(selectedSkillName) ?? new Set<string>()
    : new Set<string>();

  return (
    <group
      ref={groupRef}
      position={[0, STAGE_Y, -5]}
      scale={isMobile ? 0.62 : 1}
    >
      <group ref={rigRef}>
        {/* Central architectural core */}
        <group
          onClick={
            isSkillsActive
              ? () => {
                  soundEngine.click();
                  publishSelectedCategory(null);
                }
              : undefined
          }
        >
          <mesh geometry={hubOuterGeo}>
            <meshStandardMaterial
              color="#0A0E17"
              emissive="#22D3EE"
              emissiveIntensity={0.85}
              wireframe
            />
          </mesh>
          <mesh geometry={hubInnerGeo}>
            <meshStandardMaterial
              color="#04060B"
              emissive="#8B5CF6"
              emissiveIntensity={0.7}
            />
          </mesh>
          <mesh geometry={hubRingGeo} rotation={[Math.PI / 2, 0, 0]}>
            <meshBasicMaterial color="#22D3EE" transparent opacity={0.22} />
          </mesh>
        </group>

        {/* Cross-domain technology data pathways */}
        <lineSegments geometry={pathwaysGeo}>
          <lineBasicMaterial color="#22D3EE" transparent opacity={0.16} />
        </lineSegments>

        {/* Active highlighted connections for selected technology */}
        <lineSegments geometry={activePathwayGeo}>
          <lineBasicMaterial color="#A3E635" transparent opacity={0.75} />
        </lineSegments>

        {/* 5 Domain Orbits & Nodes */}
        {nodeLayout.map(({ cat, tilt, nodes }) => {
          const isSelected = activeCategoryId === cat.id;
          const dimmed = activeCategoryId !== null && !isSelected;

          return (
            <group key={cat.id} rotation={tilt}>
              <mesh
                rotation={[Math.PI / 2, 0, 0]}
                onClick={
                  isSkillsActive
                    ? (e) => {
                        e.stopPropagation();
                        soundEngine.click();
                        publishSelectedCategory(isSelected ? null : cat.id);
                      }
                    : undefined
                }
              >
                <torusGeometry
                  args={[
                    cat.orbitRadius,
                    isSelected ? 0.024 : 0.01,
                    8,
                    isMobile ? 52 : 84,
                  ]}
                />
                <meshBasicMaterial
                  color={cat.color}
                  transparent
                  opacity={dimmed ? 0.14 : isSelected ? 0.8 : 0.36}
                />
              </mesh>

              {nodes.map(({ item, localPos }) => (
                <SkillNode
                  key={item.name}
                  item={item}
                  category={cat}
                  localPos={localPos}
                  geometry={sharedSphereGeo}
                  isCategoryActive={isSelected}
                  isSelectedNode={selectedSkillName === item.name}
                  isConnectedNode={connectedSet.has(item.name)}
                  dimmed={dimmed}
                  interactive={isSkillsActive}
                  onSelectNode={() => {
                    publishSelectedCategory(cat.id);
                    publishSelectedSkill(item.name);
                  }}
                />
              ))}
            </group>
          );
        })}
      </group>
    </group>
  );
}
