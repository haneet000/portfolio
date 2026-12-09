"use client";

import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { useDeviceProfile } from "@/lib/useDeviceProfile";
import { CameraRig } from "./CameraRig";
import { PostEffects } from "./PostEffects";
import { AboutStage } from "./stages/AboutStage";
import { ContactStage } from "./stages/ContactStage";
import { ExperienceStage } from "./stages/ExperienceStage";
import { HeroStage } from "./stages/HeroStage";
import { ProjectsStage } from "./stages/ProjectsStage";
import { SkillsStage } from "./stages/SkillsStage";

export function StageCanvas() {
  const profile = useDeviceProfile();
  const [degraded, setDegraded] = useState(false);
  const [eventSource, setEventSource] = useState<HTMLElement | undefined>(
    undefined
  );

  useEffect(() => {
    setEventSource(document.body);
  }, []);

  const lowPower =
    profile.isMobile || profile.isTablet || profile.isLowPower || degraded;

  const effectiveTier = degraded && profile.tier === "desktop" ? "tablet" : profile.tier;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5]"
    >
      <Canvas
        dpr={profile.dpr}
        frameloop={profile.reducedMotion ? "demand" : "always"}
        eventSource={eventSource}
        eventPrefix="client"
        camera={{
          position: [
            0,
            profile.isMobile ? -0.25 : 0.15,
            profile.isMobile ? 6.8 : 6.2,
          ],
          fov: 46,
        }}
        gl={{
          antialias: !lowPower,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >
        {/* Transparent alpha allows Hero depth-sandwich HTML behind z-[5] */}
        <fog attach="fog" args={["#04060B", 11, 29]} />

        {/* Cinematic studio lighting */}
        <ambientLight intensity={0.42} />
        <directionalLight
          position={[4, 6, 5]}
          intensity={1.35}
          color="#E2E8F0"
        />
        <directionalLight
          position={[6, 1, -4]}
          intensity={1.85}
          color="#22D3EE"
        />
        <directionalLight
          position={[-6, -3, 3]}
          intensity={1.35}
          color="#8B5CF6"
        />

        <Suspense fallback={null}>
          <CameraRig
            isMobile={profile.isMobile}
            reducedMotion={profile.reducedMotion}
          />

          <HeroStage
            tier={effectiveTier}
            isMobile={profile.isMobile}
            reducedMotion={profile.reducedMotion}
            particleCount={profile.particleCount}
          />
          <AboutStage
            packetCount={Math.max(12, Math.round(profile.particleCount * 0.5))}
            reducedMotion={profile.reducedMotion}
          />
          <SkillsStage
            isMobile={profile.isMobile}
            reducedMotion={profile.reducedMotion}
          />
          <ExperienceStage
            packetCount={Math.max(10, Math.round(profile.particleCount * 0.35))}
            isMobile={profile.isMobile}
            reducedMotion={profile.reducedMotion}
          />
          <ProjectsStage reducedMotion={profile.reducedMotion} />
          <ContactStage
            count={Math.max(16, Math.round(profile.particleCount * 0.65))}
            isMobile={profile.isMobile}
            reducedMotion={profile.reducedMotion}
          />

          <PostEffects enabled={profile.enablePostProcessing && !degraded} />
        </Suspense>

        <AdaptiveDpr pixelated />
        <PerformanceMonitor
          onDecline={() => setDegraded(true)}
          onIncline={() => setDegraded(false)}
        />
      </Canvas>
    </div>
  );
}
