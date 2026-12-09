"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { stageState } from "@/lib/stageState";
import {
  OBSIDIAN_FRAGMENT_SHADER,
  OBSIDIAN_VERTEX_SHADER,
} from "./ObsidianCoreShaders";

interface ObsidianCoreMaterialProps {
  quality: "desktop" | "tablet" | "mobile";
  reducedMotion: boolean;
}

export function ObsidianCoreMaterial({
  quality,
  reducedMotion,
}: ObsidianCoreMaterialProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uHold: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uQuality: { value: 1.0 },
    }),
    []
  );

  useEffect(() => {
    if (matRef.current) {
      matRef.current.uniforms.uQuality.value =
        quality === "desktop" ? 1.0 : quality === "tablet" ? 0.6 : 0.0;
    }
  }, [quality]);

  useEffect(() => {
    const mat = matRef.current;
    return () => {
      mat?.dispose();
    };
  }, []);

  useFrame((state, delta) => {
    const mat = matRef.current;
    if (!mat) return;

    const dt = Math.min(delta, 0.05);
    if (!reducedMotion) {
      mat.uniforms.uTime.value = state.clock.elapsedTime;
    }

    mat.uniforms.uHold.value = THREE.MathUtils.lerp(
      mat.uniforms.uHold.value,
      stageState.holdIntensity,
      reducedMotion ? 1 : Math.min(1, dt * 8)
    );

    const targetPx = reducedMotion ? 0 : stageState.pointerX;
    const targetPy = reducedMotion ? 0 : stageState.pointerY;
    mat.uniforms.uPointer.value.x = THREE.MathUtils.lerp(
      mat.uniforms.uPointer.value.x,
      targetPx,
      Math.min(1, dt * 6)
    );
    mat.uniforms.uPointer.value.y = THREE.MathUtils.lerp(
      mat.uniforms.uPointer.value.y,
      targetPy,
      Math.min(1, dt * 6)
    );
  });

  return (
    <shaderMaterial
      ref={matRef}
      vertexShader={OBSIDIAN_VERTEX_SHADER}
      fragmentShader={OBSIDIAN_FRAGMENT_SHADER}
      uniforms={uniforms}
    />
  );
}
