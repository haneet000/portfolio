"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  DELIVERED_CONTENT,
  EXPERIENCE_CONTENT,
  SKILLS_CONTENT,
} from "@/content/data";
import { stageState } from "@/lib/stageState";

interface CameraRigProps {
  isMobile: boolean;
  reducedMotion: boolean;
}

export function CameraRig({ isMobile, reducedMotion }: CameraRigProps) {
  const { camera, invalidate, size } = useThree();
  const isCompactLandscape =
    !isMobile && (size.width <= 1120 || size.height <= 800);

  const currentPos = useRef(
    new THREE.Vector3(0, isMobile ? -0.3 : 0.15, isMobile ? 6.8 : 6.2)
  );
  const currentLookAt = useRef(
    new THREE.Vector3(0, isMobile ? -0.45 : 0, 0)
  );
  const skillsActiveBlend = useRef(0);
  const skillsFocusBlend = useRef(0);
  const experienceActiveBlend = useRef(0);
  const projectsActiveBlend = useRef(0);
  const deliveredActiveBlend = useRef(0);

  const { cameraCurve, lookAtCurve } = useMemo(() => {
    const camPoints = [
      new THREE.Vector3(0, isMobile ? -0.25 : 0.15, isMobile ? 6.8 : 6.2),
      new THREE.Vector3(isMobile ? 0 : 0.25, -12, isMobile ? 6.8 : 5.4),
      new THREE.Vector3(0, -18.2, isMobile ? 7.2 : 5.2),
      new THREE.Vector3(0, -35.4, isMobile ? 3.8 : 2.2),
      new THREE.Vector3(0, -47.4, isMobile ? 2.4 : 0.8),
      new THREE.Vector3(0, -60, isMobile ? -2.8 : -3.8),
    ];

    const lookPoints = [
      new THREE.Vector3(0, isMobile ? -0.45 : 0, 0),
      new THREE.Vector3(0, -12, -3),
      new THREE.Vector3(0, -24, -5),
      new THREE.Vector3(0, -36, -7),
      new THREE.Vector3(0, -48, -9),
      new THREE.Vector3(0, -60, -10),
    ];

    return {
      cameraCurve: new THREE.CatmullRomCurve3(camPoints, false, "catmullrom", 0.4),
      lookAtCurve: new THREE.CatmullRomCurve3(lookPoints, false, "catmullrom", 0.4),
    };
  }, [isMobile]);

  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLookAt = useMemo(() => new THREE.Vector3(), []);
  const skillsStageCam = useMemo(() => new THREE.Vector3(), []);
  const skillsStageLookAt = useMemo(() => new THREE.Vector3(), []);
  const focusedSkillCam = useMemo(() => new THREE.Vector3(), []);
  const focusedSkillLookAt = useMemo(() => new THREE.Vector3(), []);
  const expStageCam = useMemo(() => new THREE.Vector3(), []);
  const expStageLookAt = useMemo(() => new THREE.Vector3(), []);
  const projStageCam = useMemo(() => new THREE.Vector3(), []);
  const projStageLookAt = useMemo(() => new THREE.Vector3(), []);
  const delStageCam = useMemo(() => new THREE.Vector3(), []);
  const delStageLookAt = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    if (!reducedMotion) return;
    let lastProgress = stageState.scrollProgress;
    const onScroll = () => {
      if (Math.abs(stageState.scrollProgress - lastProgress) > 0.001) {
        lastProgress = stageState.scrollProgress;
        invalidate();
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [invalidate, reducedMotion]);

  useFrame((_, delta) => {
    const rawDt = Math.min(delta, 0.12);
    const t = THREE.MathUtils.clamp(stageState.scrollProgress, 0, 1);

    cameraCurve.getPointAt(t, targetPos);
    lookAtCurve.getPointAt(t, targetLookAt);

    // Smoothly frame Stage 03 constellation on entry regardless of scroll ratio
    const inSkills = stageState.activeStage === "skills";
    skillsActiveBlend.current = THREE.MathUtils.lerp(
      skillsActiveBlend.current,
      inSkills ? 1 : 0,
      reducedMotion ? 1 : 1 - Math.exp(-6.0 * rawDt)
    );
    if (skillsActiveBlend.current > 0.005) {
      skillsStageCam.set(0, -17.8, isMobile ? 9.6 : 8.2);
      skillsStageLookAt.set(0, -22.2, -5);
      targetPos.lerp(skillsStageCam, skillsActiveBlend.current);
      targetLookAt.lerp(skillsStageLookAt, skillsActiveBlend.current);
    }

    // Smoothly blend into focused Skills orbit without snapping
    const focusedCat = inSkills
      ? SKILLS_CONTENT.categories.find(
          (c) => c.id === stageState.focusedSkillCategory
        )
      : null;

    skillsFocusBlend.current = THREE.MathUtils.lerp(
      skillsFocusBlend.current,
      focusedCat ? 1 : 0,
      reducedMotion ? 1 : 1 - Math.exp(-6.0 * rawDt)
    );

    if (focusedCat && skillsFocusBlend.current > 0.01) {
      const r = focusedCat.orbitRadius;
      focusedSkillCam.set(
        r * 0.45,
        -24 + 2.4 + r * 0.45,
        -5 + r + (isMobile ? 6.2 : 5.0)
      );
      focusedSkillLookAt.set(0, -22.9, -5);
      targetPos.lerp(focusedSkillCam, skillsFocusBlend.current);
      targetLookAt.lerp(focusedSkillLookAt, skillsFocusBlend.current);
    }

    // Smoothly frame Stage 04 Consumer Network & synchronize vertical composition with detail scroll
    const inExperience = stageState.activeStage === "experience";
    const expExitTaper =
      stageState.experienceProgress > 0.85
        ? 1 -
          THREE.MathUtils.smoothstep(stageState.experienceProgress, 0.85, 0.98)
        : 1;
    experienceActiveBlend.current = THREE.MathUtils.lerp(
      experienceActiveBlend.current,
      inExperience ? expExitTaper : 0,
      reducedMotion ? 1 : 1 - Math.exp(-8.5 * rawDt)
    );
    if (experienceActiveBlend.current > 0.005) {
      const selectedExp =
        EXPERIENCE_CONTENT.items.find(
          (item) => item.id === stageState.selectedExperienceId
        ) ?? EXPERIENCE_CONTENT.items[0];
      const detail = THREE.MathUtils.clamp(
        stageState.experienceDetailProgress,
        0,
        1
      );
      const nxFull = selectedExp.nodePosition[0] * (isMobile ? 0.06 : isCompactLandscape ? 0.1 : 0.14);
      const nxCompact = selectedExp.nodePosition[0] * (isMobile ? 0.12 : isCompactLandscape ? 0.25 : 0.42);
      const nx = THREE.MathUtils.lerp(nxFull, nxCompact, detail);
      const ny = selectedExp.nodePosition[1] * (isCompactLandscape ? 0.1 : 0.14);

      const camY = THREE.MathUtils.lerp(
        (isMobile ? -33.2 : isCompactLandscape ? -33.5 : -34.0) + ny,
        (isMobile ? -33.7 : isCompactLandscape ? -34.1 : -34.5) + ny * 0.6,
        detail
      );
      const camZ = THREE.MathUtils.lerp(
        isMobile ? 5.1 : isCompactLandscape ? 3.7 : 3.2,
        isMobile ? 4.5 : isCompactLandscape ? 3.1 : 2.35,
        detail
      );
      const lookY = THREE.MathUtils.lerp(
        isMobile ? -34.65 : isCompactLandscape ? -35.25 : -35.75,
        isMobile ? -36.5 : isCompactLandscape ? -37.2 : -37.9,
        detail
      );

      expStageCam.set(nx, camY, camZ);
      expStageLookAt.set(
        THREE.MathUtils.lerp(nxFull * 0.35, nxCompact * 0.55, detail),
        lookY,
        -7
      );
      targetPos.lerp(expStageCam, experienceActiveBlend.current);
      targetLookAt.lerp(expStageLookAt, experienceActiveBlend.current);
    }

    // Smoothly frame Stage 05 Services monoliths & cull previous stage cleanly
    const inProjects = stageState.activeStage === "projects";
    projectsActiveBlend.current = THREE.MathUtils.lerp(
      projectsActiveBlend.current,
      inProjects ? 1 : 0,
      reducedMotion ? 1 : 1 - Math.exp(-7.5 * rawDt)
    );
    if (projectsActiveBlend.current > 0.005) {
      projStageCam.set(0, -47.4, isMobile ? 2.4 : 0.8);
      projStageLookAt.set(0, -48, -9);
      targetPos.lerp(projStageCam, projectsActiveBlend.current);
      targetLookAt.lerp(projStageLookAt, projectsActiveBlend.current);
    }

    // Smoothly frame Stage 06 Delivered Convergence Network
    const inDelivered = stageState.activeStage === "contact";
    deliveredActiveBlend.current = THREE.MathUtils.lerp(
      deliveredActiveBlend.current,
      inDelivered ? 1 : 0,
      reducedMotion ? 1 : 1 - Math.exp(-8.5 * rawDt)
    );
    if (deliveredActiveBlend.current > 0.005) {
      const selectedOutcome =
        DELIVERED_CONTENT.outcomes.find(
          (o) => o.id === stageState.selectedDeliveredId
        ) ?? DELIVERED_CONTENT.outcomes[0];
      const dDetail = THREE.MathUtils.clamp(
        stageState.deliveredDetailProgress,
        0,
        1
      );
      const nx =
        selectedOutcome.nodePosition[0] *
        (isMobile ? 0.06 : isCompactLandscape ? 0.1 : 0.14);
      const ny =
        selectedOutcome.nodePosition[1] * (isCompactLandscape ? 0.08 : 0.12);

      const camY = THREE.MathUtils.lerp(
        (isMobile ? -58.2 : isCompactLandscape ? -58.4 : -58.6) + ny,
        (isMobile ? -59.0 : isCompactLandscape ? -59.2 : -59.4) + ny * 0.5,
        dDetail
      );
      const camZ = THREE.MathUtils.lerp(
        isMobile ? -0.9 : isCompactLandscape ? -2.2 : -2.6,
        isMobile ? -1.6 : isCompactLandscape ? -2.9 : -3.5,
        dDetail
      );
      const lookY = THREE.MathUtils.lerp(
        isMobile ? -59.0 : isCompactLandscape ? -58.9 : -59.05,
        isMobile ? -61.0 : isCompactLandscape ? -61.5 : -62.0,
        dDetail
      );

      delStageCam.set(nx, camY, camZ);
      delStageLookAt.set(nx * 0.25, lookY, -10);
      targetPos.lerp(delStageCam, deliveredActiveBlend.current);
      targetLookAt.lerp(delStageLookAt, deliveredActiveBlend.current);
    }

    // Subtle mouse parallax (disabled under reduced-motion or mobile)
    if (!reducedMotion && !isMobile) {
      targetPos.x += stageState.pointerX * 0.32;
      targetPos.y += stageState.pointerY * 0.18;
    }

    const damping = reducedMotion
      ? 1
      : 1 - Math.exp(-(inExperience || inDelivered ? 9.5 : 7.0) * rawDt);
    currentPos.current.lerp(targetPos, damping);
    currentLookAt.current.lerp(targetLookAt, damping);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentLookAt.current);
  });

  return null;
}
