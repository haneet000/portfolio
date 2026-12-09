"use client";

import { AdaptiveDpr, Html } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { SkillCategory, SKILLS_CONTENT } from "@/content/data";
import { soundEngine } from "@/lib/sound";
import { useDeviceProfile } from "@/lib/useDeviceProfile";

interface SkillsConstellationCanvasProps {
  activeCategoryId: string | null;
  onSelectCategory: (id: string | null) => void;
  onHoverSkill: (skill: { name: string; category: string } | null) => void;
}

interface SkillNodeProps {
  label: string;
  category: SkillCategory;
  angle: number;
  isCategoryActive: boolean;
  dimmed: boolean;
  onHover: (hovered: boolean) => void;
  onSelect: () => void;
}

function SkillNode({
  label,
  category,
  angle,
  isCategoryActive,
  dimmed,
  onHover,
  onSelect,
}: SkillNodeProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const pos = useMemo(() => {
    const r = category.orbitRadius;
    return new THREE.Vector3(
      Math.cos(angle) * r,
      Math.sin(angle * 2) * 0.25,
      Math.sin(angle) * r
    );
  }, [angle, category.orbitRadius]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const targetScale = hovered ? 1.75 : isCategoryActive ? 1.25 : 1;
    const s = THREE.MathUtils.lerp(
      meshRef.current.scale.x,
      targetScale,
      Math.min(delta * 10, 1)
    );
    meshRef.current.scale.setScalar(s);
  });

  return (
    <group position={pos}>
      <mesh
        ref={meshRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          onHover(true);
          soundEngine.hover();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          onHover(false);
          document.body.style.cursor = "";
        }}
        onClick={(e) => {
          e.stopPropagation();
          soundEngine.click();
          onSelect();
        }}
      >
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshStandardMaterial
          color={category.color}
          emissive={category.color}
          emissiveIntensity={hovered ? 2.2 : isCategoryActive ? 1.4 : 0.9}
          transparent
          opacity={dimmed ? 0.28 : 0.95}
          toneMapped={false}
        />
      </mesh>

      {hovered ? (
        <Html
          center
          distanceFactor={9}
          position={[0, 0.34, 0]}
          style={{ pointerEvents: "none" }}
        >
          <div className="whitespace-nowrap rounded-lg border border-cyan/50 bg-[#070B14]/95 px-2.5 py-1 font-mono text-[11px] font-medium text-white shadow-lg">
            {label}
          </div>
        </Html>
      ) : null}
    </group>
  );
}

function ConstellationRig({
  activeCategoryId,
  onSelectCategory,
  onHoverSkill,
  reducedMotion,
}: SkillsConstellationCanvasProps & { reducedMotion: boolean }) {
  const rigRef = useRef<THREE.Group>(null);
  const categories = SKILLS_CONTENT.categories;

  const activeCategory = useMemo(
    () => categories.find((c) => c.id === activeCategoryId) ?? null,
    [activeCategoryId, categories]
  );

  const desiredCameraPos = useMemo(() => {
    if (!activeCategory) {
      return new THREE.Vector3(0, 5.8, 10.6);
    }
    const r = activeCategory.orbitRadius;
    return new THREE.Vector3(r * 0.45, 2.9 + r * 0.35, r + 4.8);
  }, [activeCategory]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (rigRef.current && !reducedMotion) {
      rigRef.current.rotation.y += dt * (activeCategoryId ? 0.05 : 0.1);
    }

    state.camera.position.lerp(desiredCameraPos, dt * 3.2);
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <group ref={rigRef}>
      {/* Central topic hub */}
      <mesh
        onClick={() => {
          soundEngine.click();
          onSelectCategory(null);
        }}
      >
        <icosahedronGeometry args={[0.7, 1]} />
        <meshStandardMaterial
          color="#0B101D"
          emissive="#22D3EE"
          emissiveIntensity={1.1}
          wireframe
        />
      </mesh>

      {categories.map((cat, catIdx) => {
        const isSelected = activeCategoryId === cat.id;
        const dimmed = activeCategoryId !== null && !isSelected;

        return (
          <group
            key={cat.id}
            rotation={[
              (catIdx % 2 === 0 ? 1 : -1) * 0.08,
              0,
              (catIdx % 3) * 0.04,
            ]}
          >
            {/* Orbital ring */}
            <mesh
              rotation={[Math.PI / 2, 0, 0]}
              onClick={(e) => {
                e.stopPropagation();
                soundEngine.click();
                onSelectCategory(isSelected ? null : cat.id);
              }}
            >
              <torusGeometry args={[cat.orbitRadius, isSelected ? 0.028 : 0.012, 8, 96]} />
              <meshBasicMaterial
                color={cat.color}
                transparent
                opacity={dimmed ? 0.14 : isSelected ? 0.78 : 0.34}
              />
            </mesh>

            {/* Skill nodes distributed on the orbit */}
            {cat.items.map((item, idx) => {
              const angle =
                (idx / cat.items.length) * Math.PI * 2 + catIdx * 0.45;
              return (
                <SkillNode
                  key={item.name}
                  label={item.name}
                  category={cat}
                  angle={angle}
                  isCategoryActive={isSelected}
                  dimmed={dimmed}
                  onHover={(hovered) =>
                    onHoverSkill(
                      hovered ? { name: item.name, category: cat.name } : null
                    )
                  }
                  onSelect={() => onSelectCategory(isSelected ? null : cat.id)}
                />
              );
            })}
          </group>
        );
      })}
    </group>
  );
}

export function SkillsConstellationCanvas(
  props: SkillsConstellationCanvasProps
) {
  const profile = useDeviceProfile();

  return (
    <Canvas
      dpr={profile.dpr}
      camera={{ position: [0, 5.8, 10.6], fov: 44 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <fog attach="fog" args={["#04060B", 10, 24]} />
      <ambientLight intensity={0.6} />
      <pointLight position={[0, 3, 4]} intensity={2.2} color="#22D3EE" />

      <Suspense fallback={null}>
        <ConstellationRig {...props} reducedMotion={profile.reducedMotion} />
      </Suspense>

      <AdaptiveDpr pixelated />
    </Canvas>
  );
}
