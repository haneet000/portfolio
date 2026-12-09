"use client";

import { useEffect, useState } from "react";

export type DeviceTier = "desktop" | "tablet" | "mobile";

export interface DeviceProfile {
  tier: DeviceTier;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isTouch: boolean;
  isLowPower: boolean;
  reducedMotion: boolean;
  dpr: [number, number];
  particleCount: number;
  enablePostProcessing: boolean;
  ready: boolean;
}

const DEFAULT_PROFILE: DeviceProfile = {
  tier: "desktop",
  isMobile: false,
  isTablet: false,
  isDesktop: true,
  isTouch: false,
  isLowPower: false,
  reducedMotion: false,
  dpr: [1, 1.75],
  particleCount: 90,
  enablePostProcessing: true,
  ready: false,
};

export function useDeviceProfile(): DeviceProfile {
  const [profile, setProfile] = useState<DeviceProfile>(DEFAULT_PROFILE);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const tabletQuery = window.matchMedia(
      "(min-width: 768px) and (max-width: 1023px)"
    );
    const coarseQuery = window.matchMedia("(pointer: coarse)");

    const update = () => {
      const reducedMotion = motionQuery.matches;
      const isMobile = mobileQuery.matches;
      const isTablet = tabletQuery.matches;
      const isDesktop = !isMobile && !isTablet;
      const isTouch = coarseQuery.matches;

      const cores = navigator.hardwareConcurrency ?? 8;
      const mem =
        (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
      const isLowPower = cores <= 4 || mem <= 4;

      const tier: DeviceTier = isMobile
        ? "mobile"
        : isTablet || isLowPower
          ? "tablet"
          : "desktop";

      const dpr: [number, number] =
        tier === "mobile"
          ? [1, 1.15]
          : tier === "tablet"
            ? [1, 1.25]
            : [1, 1.5];

      const particleCount = reducedMotion
        ? 16
        : tier === "mobile"
          ? 28
          : tier === "tablet"
            ? 48
            : 84;

      setProfile({
        tier,
        isMobile,
        isTablet,
        isDesktop,
        isTouch,
        isLowPower,
        reducedMotion,
        dpr,
        particleCount,
        enablePostProcessing: tier === "desktop" && !reducedMotion,
        ready: true,
      });
    };

    update();
    motionQuery.addEventListener("change", update);
    mobileQuery.addEventListener("change", update);
    tabletQuery.addEventListener("change", update);
    coarseQuery.addEventListener("change", update);
    window.addEventListener("resize", update, { passive: true });

    return () => {
      motionQuery.removeEventListener("change", update);
      mobileQuery.removeEventListener("change", update);
      tabletQuery.removeEventListener("change", update);
      coarseQuery.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return profile;
}
