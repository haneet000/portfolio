# Final Portfolio Audit & Production Readiness Report

**Portfolio:** Haneet Singh (`hs // stream`)  
**Architecture:** Next.js 15.3.8 · React 19 · TypeScript · Three.js / React Three Fiber · GSAP + Lenis · Tailwind CSS  
**Audit Date:** 2026-12-09  
**Production Readiness Status:** **READY FOR REVIEW / APPROVAL** (no commits or pushes performed)

---

## 1. Six-Stage Portfolio Audit

| Stage | Section ID | Unified 3D Component | Camera Alignment & Culling | Status |
| :--- | :--- | :--- | :--- | :--- |
| **01 — Producer** | `#hero` | `HeroStage` (`STAGE_Y = 0`) | Depth-sandwich `HANEET SINGH`, interactive Hold-to-Overclock `HeroInteraction`, ambient shader orbital streams | **PASS** |
| **02 — Broker** | `#about` | `AboutStage` (`STAGE_Y = -12`) | Verified metrics (`3.5+` years, `-50%` latency, `10K+` records/day, `Outbox + ACK`), background contrast preservation, interactive `Producer → Broker → Consumer → ACK` sample event emission | **PASS** |
| **03 — Topics** | `#skills` | `SkillsStage` (`STAGE_Y = -24`) | 5 engineering domains (`Backend Engineering`, `Data & Storage`, `Distributed Systems & Infra`, `Frontend Engineering`, `AI & Data Engineering`), interactive orbital camera focus | **PASS** |
| **04 — Consumers** | `#experience` | `ExperienceStage` (`STAGE_Y = -36`) | Spatial consumer network (`Emiza`, `NeuVior`, `Surepass`), Prev/Next + direct node selection, scroll-synced `experienceDetailProgress` camera framing | **PASS** |
| **05 — Services** | `#projects` | `ProjectsStage` (`STAGE_Y = -48`) | 3 featured monoliths + 2 secondary platform services, architecture diagrams, `CaseStudyModal` inspection (`projectsActiveBlend` fix applied) | **PASS** |
| **06 — Delivered** | `#contact` | `ContactStage` (`STAGE_Y = -60`) | 6 delivered engineering outcomes, 11 capability filters (`All Capabilities (11)`), quantified impact cards with provenance, connected topology, Closing panel & dispatch packet form | **PASS** |

---

## 2. Issues Identified & Fixed During Final Audit

All changes were narrowly scoped bug fixes with zero redesigns to approved sections:

1. **Adjacent WebGL Stage Culling Bleed (`ExperienceStage`, `ProjectsStage`, `ContactStage`)**
   - **Finding:** Stage centers are spaced `12` world units apart (`-36`, `-48`, `-60`), while prior culling thresholds (`< 12` and `< 11.5`) allowed neighboring stages to remain visible inside Stage 05 and Stage 06.
   - **Fix:** Tightened culling radii to `< 9.2` (`ExperienceStage.tsx`, `ProjectsStage.tsx`) and `< 9.5` (`ContactStage.tsx`).

2. **Stage 05 (`#projects`) Missing `CameraRig` Framing Override (`CameraRig.tsx`)**
   - **Finding:** Because Sections 02–04 occupy >60% of document height, entering `#projects` landed around `scrollProgress ≈ 0.60`, causing the `CatmullRomCurve3` baseline to linger near `ExperienceStage` (`-35.4`) instead of centering `ProjectsStage` (`-48`). Additionally, linear `Math.min(delta, 0.05)` camera damping fell behind wall-clock time under slow frame rates or direct nav jumps.
   - **Fix:** Added `projectsActiveBlend` targeting `(0, -47.4, isMobile ? 2.4 : 0.8)` looking at `(0, -48, -9)` when `activeStage === "projects"`, and converted camera/blend lerps to frame-rate-independent exponential smoothing (`1 - Math.exp(-speed * Math.min(delta, 0.12))`).

3. **`CaseStudyModal` Exit Lock (`CaseStudyModal.tsx`, `ProjectsSection.tsx`)**
   - **Finding:** Sharing `layoutId="project-card-${project.id}"` between `ProjectMonolithCard` inside `#projects` and `CaseStudyModal` inside `AnimatePresence` caused exit unmount races when dismissed cleanly off-card.
   - **Fix:** Removed shared `layoutId` projection on the modal dialog while retaining crisp opacity/scale spring exit animation (`duration: 0.22`). Verified modal opens (`"Quick Commerce Vehicle Trip Booking System"`) and unmounts completely (`modalClosed: true`) on `Escape` and `X` close.

4. **`768×1024` Tablet Portrait Top Nav Right-Edge Clipping (`FloatingNav.tsx`)**
   - **Finding:** At `768px` width (`md:` breakpoint), displaying `"HS // STREAM | Mumbai, India"` alongside the full 6-stage rail and CLI/Audio icons caused the right icon controls to clip near the viewport edge.
   - **Fix:** Compacted `md:` padding/gaps and hid the `| Mumbai, India` suffix below `lg:` (`hidden lg:inline`), preserving exact layout at `1024px+` while keeping all buttons visible with generous margin at `768×1024`.

5. **Safe Fallback Mailto Dispatch (`ContactSection.tsx`)**
   - **Finding:** `openMailtoDraft` used direct `window.location.href = mailto:...` navigation when EmailJS environment keys are unconfigured.
   - **Fix:** Replaced with an ephemeral `<a href="mailto:...">` DOM element click + cleanup so the SPA document context is never navigated or interrupted.

---

## 3. End-to-End Functionality Verification

Tested against a live production build (`npx next start -p 3011`) in headless Chromium:

| Feature / Flow | Result | Observed Evidence |
| :--- | :--- | :--- |
| **HTTP Routes** | **PASS** | `/` (`200`), `/haneet_fullstack_dev.pdf` (`200`, `application/pdf`), `/opengraph-image` (`200`, `image/png`), `/robots.txt` (`200`), `/sitemap.xml` (`200`) |
| **Hero Interactions** | **PASS** | `HOLD TO OVERCLOCK` trigger present, resume link `/haneet_fullstack_dev.pdf` (`target="_blank"`) |
| **Global Audio Toggle** | **PASS** | Top-nav toggle transitions cleanly `aria-pressed="false"` → `"true"` → `"false"` |
| **CLI Easter Egg (`~`)** | **PASS** | Opens dialog, executes `whoami`, `skills`, `projects`, `contact`, and unmounts cleanly on `exit` (`cliClosed: true`) |
| **About Event Emission** | **PASS** | `"Emit Sample Event"` transitions through Broker/Consumer to `"200 OK · ACK CONFIRMED"` |
| **Projects `CaseStudyModal`** | **PASS** | Opens `"Quick Commerce Vehicle Trip Booking System"` and unmounts cleanly on `Escape` / Close button |
| **Stage 06 Capabilities & Endpoints** | **PASS** | `All Capabilities (11)` accurate count; GitHub (`github.com/haneet000`), LinkedIn (`linkedin.com/in/haneet-singh0`), Resume PDF (`rel="noopener noreferrer"`), and `"Copy email address"` (`Copied to clipboard · ACK`) verified |
| **Contact Form Dispatch** | **PASS** | Form submission transitions status to `200 OK`, triggers packet ACK, and stages valid `mailto:haneets18@gmail.com?...` fallback when EmailJS env keys are unset |
| **Return to Origin** | **PASS** | Smoothly scrolls via Lenis from Stage 06 back to `scrollY = 0` |
| **Reduced-Motion Fallback** | **PASS** | `prefers-reduced-motion: reduce` renders accessible SVG diagrams for Experience (`experienceSvg: true`) & Delivered (`deliveredSvg: true`) with headings at `opacity: "1"` |
| **Console Errors** | **PASS** | `consoleErrors: []` (0 runtime errors, 0 hydration errors) |

---

## 4. Content & Resume Accuracy Cross-Check

Cross-checked `content/data.ts` against `public/haneet_fullstack_dev.pdf` and project records:

- **Core Stack & Roles:** `Python (FastAPI)`, `Java (Spring Boot 3)`, `Kafka`, `RabbitMQ`, `PostgreSQL`, `MongoDB`, `Redis`, `Celery`, `React`, `Next.js`, `TypeScript`, `Docker` align with resume & project documentation.
- **Documented Projects:** Quick Commerce Vehicle Trip Booking (`13` APIs, Redis locks, MongoDB overlap checks + partial unique indexes, RabbitMQ outbox), Atlas ↔ Shippigo (`7`-endpoint Delhivery LTL + RabbitMQ-to-Kafka bridge), Atlas Warehouse (`10` Spring Boot 3 microservices, PostgreSQL `SKIP LOCKED`, `~85s → 1.8s` scan benchmark for `5,000`-line order), SureReach (`50%` API latency reduction, `10K+` records/day, `80%` accuracy/manual effort improvement), Dual-Mode Agentic RAG (`RAG / SQL / BOTH / FALLBACK` router).
- **Provenance Distinction:** Quantified Impact cards in Stage 06 explicitly separate **`Documented System Benchmark`** (`~85s → 1.8s`) from **`Self-Reported · Resume Record`** (`-50%`, `10K+ / day`, `80%`).
- **Known Document Version Note:** `public/haneet_fullstack_dev.pdf` reflects the resume prior to Emiza (`NEUVIOR — Nov 2025 – Present`), whereas the portfolio includes the latest Emiza employment (`Sep 2026 – Present`) and project records (`Quick Commerce`, `Shippigo`, `Atlas`). Keeping the resume PDF as provided avoids fabricating document updates.

---

## 5. Responsive QA Across All 7 Viewports

| Viewport | `scrollWidth` / `clientWidth` | Horizontal Overflow | WebGL `<canvas>` Count | Visual / Layout Result |
| :--- | :--- | :--- | :--- | :--- |
| `1920 × 1080` | `1915 / 1915` | `false` | `1` | Clean wide composition |
| `1440 × 900` | `1435 / 1435` | `false` | `1` | Verified across all 6 stages |
| `1280 × 800` | `1275 / 1275` | `false` | `1` | Clean laptop layout |
| `1024 × 768` | `1019 / 1019` | `false` | `1` | Balanced tablet landscape |
| `768 × 1024` | `763 / 763` | `false` | `1` | Fixed nav clipping; all controls fit cleanly |
| `390 × 844` | `390 / 390` | `false` | `1` | Touch-friendly controls, mobile nav drawer |
| `375 × 812` | `375 / 375` | `false` | `1` | Compact mobile clean; zero overflow |

---

## 6. Performance, Cleanup & Accessibility

- **WebGL Context:** Exactly **1 persistent `<Canvas>`** maintained across all viewports and stage switches (`NEXT_PUBLIC_UNIFIED_STAGE` rollback toggle preserved intact).
- **JS Heap Memory:** Started at `21.16 MB` and finished at `19.64 MB` after full 6-stage sweep, modal/CLI interactions, and 7-viewport resize pass (no retained heap growth).
- **Headless Software WebGL Telemetry (CPU SwiftShader — not native GPU):**
  - About (`34.3 fps` / `29.16 ms`), Skills (`19.2 fps` / `52.08 ms`), Experience (`33.1 fps` / `30.24 ms`), Projects (`42.9 fps` / `23.33 ms`), Delivered (`27.1 fps` / `36.95 ms`); initial Hero shader warmup (`4.5 fps` over first `900 ms`). Native Metal/hardware GPU performance is substantially faster than software SwiftShader rasterization.
- **Cleanup:** Verified cleanup of GSAP `ScrollTrigger` contexts, `Lenis` ticker + `destroy()`, `StageCanvas` resize observers, `HeroInteraction` listeners/rAF, `CaseStudyModal` `keydown`/Lenis lock, and `Three.js` geometry/material `.dispose()` hooks.
- **Accessibility & SEO:**
  - `html[lang="en"]`, single `<h1>`, skip link (`#main-content`), semantic `<header>`, `<nav>`, `<main>`, `<footer>`, keyboard focus rings, accessible `aria-label` / `aria-pressed` controls, and `role="dialog"` modals.
  - `app/layout.tsx` includes `Metadata`, `Viewport` (`#04060B`), canonical URL, `Person` JSON-LD schema, `1200×630` Open Graph image (`app/opengraph-image.tsx`), `robots.txt`, and `sitemap.xml`.

---

## 7. Build Verification & Remaining Considerations

### Build & Static Checks (Post-Final-Edit)
- `npx tsc --noEmit`: **PASS** (`0` errors)
- `npm run lint`: **PASS** (`No ESLint warnings or errors`)
- `npx next build`: **PASS** (`Compiled successfully in 18.0s`, Route `/` `84.3 kB`, First Load JS `231 kB`)

### Remaining Non-Blocking Considerations
1. **EmailJS Runtime Configuration:** `.env.local` EmailJS credentials (`NEXT_PUBLIC_EMAILJS_SERVICE_ID`, `TEMPLATE_ID`, `PUBLIC_KEY`) must be configured in deployment settings to enable direct EmailJS delivery; without them, the form cleanly falls back to a pre-filled `mailto:` draft with `200 OK` status UI feedback.
2. **Resume PDF Sync:** `public/haneet_fullstack_dev.pdf` still predates Emiza (`NEUVIOR Nov 2025 – Present`); replace the PDF whenever an updated resume export is ready.

---

## 8. Final Screenshot Inventory

- `docs/screenshots/final-stage01-producer-1440x900.png`
- `docs/screenshots/final-stage02-broker-1440x900.png`
- `docs/screenshots/final-stage03-topics-1440x900.png`
- `docs/screenshots/final-stage04-consumers-1440x900.png`
- `docs/screenshots/final-stage05-services-1440x900.png`
- `docs/screenshots/final-stage06-delivered-1440x900.png`
- `docs/screenshots/final-stage06-768x1024.png`
- `docs/screenshots/final-stage06-375x812.png`
