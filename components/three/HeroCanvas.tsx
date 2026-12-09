"use client";

import {
  AdaptiveDpr,
  Environment,
  Lightformer,
  PerformanceMonitor,
} from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useState } from "react";
import { useDeviceProfile } from "@/lib/useDeviceProfile";
import { BrokerCore } from "./BrokerCore";
import { PacketStream } from "./PacketStream";
import { PostEffects } from "./PostEffects";

export function HeroCanvas() {
  const profile = useDeviceProfile();
  const [degraded, setDegraded] = useState(false);

  const lowPower = profile.isMobile || profile.isLowPower || degraded;

  return (
    <div className="pointer-events-none absolute inset-0 z-0">
      <Canvas
        dpr={profile.dpr}
        camera={{
          position: [0, profile.isMobile ? -0.25 : 0.2, profile.isMobile ? 6.8 : 6.2],
          fov: 46,
        }}
        gl={{
          antialias: !lowPower,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >
        <fog attach="fog" args={["#04060B", 6, 17]} />
        <ambientLight intensity={0.45} />
        <directionalLight position={[5, 6, 5]} intensity={1.8} color="#22D3EE" />
        <directionalLight position={[-6, -3, 3]} intensity={1.3} color="#8B5CF6" />

        <Suspense fallback={null}>
          <Environment resolution={128}>
            <Lightformer
              form="rect"
              intensity={2.4}
              color="#22D3EE"
              position={[4, 3, 4]}
              scale={[5, 2, 1]}
            />
            <Lightformer
              form="rect"
              intensity={2.0}
              color="#8B5CF6"
              position={[-4, -2, 3]}
              scale={[5, 2, 1]}
            />
            <Lightformer
              form="ring"
              intensity={1.5}
              color="#A3E635"
              position={[0, 5, -2]}
              scale={4}
            />
          </Environment>

          <group
            position={[
              profile.isMobile ? 0 : 1.75,
              profile.isMobile ? -1.15 : 0.1,
              0,
            ]}
          >
            <BrokerCore
              scale={profile.isMobile ? 0.72 : 1.08}
              lowPower={lowPower}
              interactive={!profile.reducedMotion && !profile.isMobile}
            />
            <PacketStream
              count={profile.particleCount}
              spread={profile.isMobile ? 0.8 : 1.1}
              speed={profile.reducedMotion ? 0.05 : 0.22}
            />
          </group>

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
