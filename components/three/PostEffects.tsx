"use client";

import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Vignette,
} from "@react-three/postprocessing";
import { useMemo } from "react";
import * as THREE from "three";

interface PostEffectsProps {
  enabled: boolean;
}

export function PostEffects({ enabled }: PostEffectsProps) {
  const chromaticOffset = useMemo(() => new THREE.Vector2(0.00042, 0.00042), []);

  if (!enabled) return null;

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        mipmapBlur
        levels={4}
        luminanceThreshold={0.84}
        luminanceSmoothing={0.22}
        intensity={0.46}
      />
      <ChromaticAberration
        offset={chromaticOffset}
        radialModulation={false}
        modulationOffset={0.15}
      />
      <Vignette eskil={false} offset={0.24} darkness={0.54} />
    </EffectComposer>
  );
}
