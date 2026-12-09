"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { HeroParticles } from "@/components/three/hero/HeroParticles";
import { ObsidianCore } from "@/components/three/hero/ObsidianCore";
import { stageState } from "@/lib/stageState";
import { DeviceTier } from "@/lib/useDeviceProfile";

interface HeroStageProps {
  tier: DeviceTier;
  isMobile: boolean;
  reducedMotion: boolean;
  particleCount: number;
}

export function HeroStage({
  tier,
  isMobile,
  reducedMotion,
  particleCount,
}: HeroStageProps) {
  const groupRef = useRef<THREE.Group>(null);
  const spotRef = useRef<THREE.PointLight>(null);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const isNear = Math.abs(state.camera.position.y - 0) < 11.5;
    group.visible = isNear;
    if (!isNear) return;

    const dt = Math.min(delta, 0.05);
    const scrollPull = Math.min(1, stageState.scrollProgress / 0.22);

    // Subtle shift as camera pulls away toward AboutStage
    const baseX = isMobile ? 0.12 : 1.45;
    const targetX = THREE.MathUtils.lerp(baseX, 0, scrollPull);
    const baseY = isMobile ? -0.25 : 0.08;
    const targetY = baseY - scrollPull * 0.65;

    group.position.x = THREE.MathUtils.lerp(group.position.x, targetX, dt * 5);
    group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, dt * 5);

    if (spotRef.current && !reducedMotion) {
      spotRef.current.position.x = stageState.pointerX * 3.5;
      spotRef.current.position.y = 2.0 + stageState.pointerY * 2.0;
      spotRef.current.intensity = 2.2 + stageState.holdIntensity * 2.0;
    }
  });

  return (
    <group
      ref={groupRef}
      position={[isMobile ? 0.12 : 1.45, isMobile ? -0.25 : 0.08, 0]}
    >
      {/* Dynamic cursor-tracking studio accent light */}
      <pointLight
        ref={spotRef}
        position={[1.5, 2.2, 3.2]}
        intensity={2.2}
        distance={12}
        color="#22D3EE"
      />

      <ObsidianCore
        scale={isMobile ? 0.75 : 1.12}
        quality={tier}
        reducedMotion={reducedMotion}
      />

      <HeroParticles
        count={particleCount}
        spread={isMobile ? 0.85 : 1.18}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
