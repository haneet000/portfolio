# StageCanvas Architecture & Migration Plan (Phase 2A → Phase 3)

## 1. Current Canvas Lifecycle Map

Currently, four independent React Three Fiber `<Canvas>` instances mount and unmount independently:

| Component | Section | Mount Strategy | Postprocessing |
|---|---|---|---|
| `components/three/HeroCanvas.tsx` | `#hero` | Always mounted on client via `next/dynamic(..., { ssr: false })` | `EffectComposer` (`Bloom`, `ChromaticAberration`, `Noise`, `Vignette`) when desktop high-tier |
| `components/three/BrokerPartitionsCanvas.tsx` | `#about` | `LazySceneMount` (`IntersectionObserver`, `rootMargin: "350px 0px"`) | None |
| `components/three/SkillsConstellationCanvas.tsx` | `#skills` | `LazySceneMount` (`IntersectionObserver`, `rootMargin: "350px 0px"`, hidden on mobile/reduced-motion) | None |
| `components/three/AckConvergenceCanvas.tsx` | `#contact` | `LazySceneMount` (`IntersectionObserver`, `rootMargin: "350px 0px"`) | None |

### Observed Lifecycle Issues
- Rapid scrolling across `#about` → `#skills` → `#contact` allocates and destroys multiple WebGL contexts (`LazySceneMount` unmounts `<Canvas>` once out of `rootMargin`), causing GC/shader recompile hitches.
- `HeroCanvas` stays mounted even when scrolled to the bottom of the page, keeping its `MeshTransmissionMaterial` FBO pass active unless scrolled completely out of a viewport check.
- Camera transitions cannot cross section boundaries because each `<Canvas>` owns an isolated `THREE.Scene` and `THREE.PerspectiveCamera`.

---

## 2. Current Scroll & Motion Synchronization

- **`components/SmoothScrollProvider.tsx`:**
  - Initializes `Lenis` (`duration: 1.15`, `smoothWheel: true`) unless `prefers-reduced-motion: reduce` is active.
  - Pipes `lenis.on("scroll", ScrollTrigger.update)` and drives `lenis.raf(time * 1000)` inside `gsap.ticker`.
- **`components/sections/AboutSection.tsx`:**
  - Registers a pinned `ScrollTrigger` (`start: "top 18%"`, `end: "+=520"`, `pin: true`, `scrub: 0.6`) on desktop (`!isMobile && !reducedMotion`) to scrub word opacity.
- **`components/sections/ExperienceSection.tsx`:**
  - Registers a pinned horizontal `ScrollTrigger` (`start: "top 10%"`, `pin: true`, `scrub: 0.75`, `invalidateOnRefresh: true`) translating the job cards horizontally.
- **Observer Sync (`FloatingNav.tsx`):**
  - Uses per-section `IntersectionObserver` (`rootMargin: "-35% 0px -45% 0px"`) to highlight the active stage.

---

## 3. Shared State Requirements for Unified `StageCanvas`

In Phase 3, `lib/stageState.ts` acts as the zero-re-render mutable bridge between DOM scroll choreography and R3F `useFrame`:

- `scrollProgress` (`0.0` → `1.0`): Updated by a global `ScrollTrigger` on `<main id="main-content">` to drive camera spline position and look-at target.
- `activeStage` & `activeStageIndex`: Mirrors current section (`hero` → `contact`) for stage-specific shader uniforms and particle dispersion.
- `holdIntensity` (`0.0` → `1.0`): Ramped while pointer is held on Hero (`CLICK & HOLD` overclock) and damped back to `0` on release.
- `pointerX` / `pointerY`: Normalized pointer coordinates (`-1..1`) so fixed DOM overlays don't block R3F pointer parallax.
- `focusedSkillCategory`: Bridges `#skills` category filter pills with the 3D constellation camera focus.
- `contactAcked`: Triggers the lime-green `ACK ✓` convergence burst when the `#contact` form emits an event packet.

---

## 4. Dependent Components Inventory

- **Direct dependents of existing Canvases:**
  - `HeroSection.tsx` → `HeroCanvas` (`BrokerCore`, `PacketStream`, `PostEffects`)
  - `AboutSection.tsx` → `BrokerPartitionsCanvas`, `LazySceneMount`
  - `SkillsSection.tsx` → `SkillsConstellationCanvas`, `LazySceneMount`
  - `ContactSection.tsx` → `AckConvergenceCanvas`, `LazySceneMount`
- **No external routes or UI modals depend on WebGL state directly**, meaning DOM sections remain 100% functional if WebGL is disabled or simplified.

---

## 5. Safe Migration & Rollback Strategy (Phase 3)

1. **Additive Stage Introduction:** Build `components/three/StageCanvas.tsx` alongside the existing 4 canvases without deleting them first.
2. **Feature Flag Switch:** Gate the unified canvas via a single constant/env flag (`USE_UNIFIED_STAGE`) in `app/page.tsx` and section wrappers so toggling back restores the multi-canvas setup immediately.
3. **Sub-scene Composition:** Port `BrokerCore`, `PacketStream`, `BrokerPartitions`, `SkillsConstellation`, and `AckConvergence` as spatial `<group>` zones positioned along a vertical/depth spline inside `StageCanvas`, using `visible` / distance culling so only active + adjacent stage groups render draw calls.
4. **Skills Interaction Fallback:** Keep `SkillsConstellationCanvas` interactive either via raycasted pointer pass-through on `#skills` or an isolated interactive focus rig so hover/click precision is preserved.
5. **Cleanup Only After QA:** Remove legacy per-section `<Canvas>` wrappers only after desktop + mobile 60 FPS and Lighthouse checks pass.
