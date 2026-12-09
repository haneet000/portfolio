"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownRight, FileDown, Sparkles } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { HeroInteraction } from "@/components/three/hero/HeroInteraction";
import { HERO_CONTENT, SITE_METADATA } from "@/content/data";
import { USE_UNIFIED_STAGE } from "@/lib/featureFlags";
import { soundEngine } from "@/lib/sound";
import { stageState } from "@/lib/stageState";
import { useDeviceProfile } from "@/lib/useDeviceProfile";

const HeroCanvas = dynamic(
  () => import("@/components/three/HeroCanvas").then((mod) => mod.HeroCanvas),
  { ssr: false }
);

export function HeroSection({ booted }: { booted: boolean }) {
  const { reducedMotion } = useDeviceProfile();
  const [tickerIndex, setTickerIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % HERO_CONTENT.tickerRoles.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const onMove = (e: MouseEvent) => {
      stageState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      stageState.pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [reducedMotion]);

  const handleScrollToWork = () => {
    soundEngine.click();
    const target = document.getElementById("projects");
    if (!target) return;
    if (window.__lenis) {
      window.__lenis.scrollTo(target, { offset: -20 });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  const nameWords = HERO_CONTENT.name.split(" ");
  const firstWord = nameWords[0] ?? "HANEET";
  const secondWord = nameWords.slice(1).join(" ") || "SINGH";

  return (
    <section
      id="hero"
      className={`relative flex min-h-[100dvh] items-center overflow-hidden pb-24 pt-24 sm:pt-28 ${
        USE_UNIFIED_STAGE ? "bg-transparent" : "bg-obsidian"
      }`}
    >
      {/* Architectural vertical guide lines (desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 z-[1] hidden w-full max-w-[1440px] -translate-x-1/2 border-x border-hairline/60 lg:block"
      />

      {/* Perspective grid floor & restrained atmospheric depth (behind StageCanvas z-[5]) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[46vh] overflow-hidden opacity-50"
      >
        <div className="perspective-grid-floor h-full w-full" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-24 z-[1] h-80 w-80 rounded-full bg-cyan/8 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-16 right-0 z-[1] h-[26rem] w-[26rem] rounded-full bg-violet/12 blur-[150px]"
      />

      {/* Rollback path: legacy per-section HeroCanvas when USE_UNIFIED_STAGE is false */}
      {!USE_UNIFIED_STAGE ? <HeroCanvas /> : null}

      {/* Editorial Depth-Sandwich Foreground (no z-index on container or h1 so words interleave with z-[5] StageCanvas) */}
      <div className="relative mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="max-w-5xl">
          {/* Telemetry eyebrow (foreground z-[12]) */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={booted ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.45 }}
            className="relative z-[12] mb-6 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em]"
          >
            <span className="inline-flex items-center gap-2 border border-lime/35 bg-lime/10 px-3 py-1 text-lime backdrop-blur-sm">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime shadow-[0_0_8px_#A3E635]" />
              {HERO_CONTENT.statusText}
            </span>

            <span className="hidden items-center gap-2 border border-hairline bg-graphite/80 px-3 py-1 text-slate-400 sm:inline-flex">
              <span>{HERO_CONTENT.telemetry.topic}</span>
              <span className="text-slate-600">/</span>
              <span className="text-cyan">{HERO_CONTENT.telemetry.partition}</span>
              <span className="text-slate-600">/</span>
              <span className="text-lime">{HERO_CONTENT.telemetry.status}</span>
            </span>
          </motion.div>

          {/* Monumental Depth-Sandwich Display Headline:
              HANEET (z-[2] behind 3D Obsidian Core at z-[5])
              SINGH  (z-[12] in front of 3D Obsidian Core at z-[5]) */}
          <h1
            aria-label={HERO_CONTENT.name}
            className="font-display text-[2.65rem] font-extrabold uppercase leading-[0.88] tracking-[-0.045em] min-[400px]:text-[3rem] sm:text-[5.25rem] md:text-[6.5rem] lg:text-[7.5rem]"
          >
            <span className="relative z-[2] block whitespace-nowrap overflow-hidden text-slate-200/95">
              {firstWord.split("").map((char, idx) => (
                <motion.span
                  key={`first-${char}-${idx}`}
                  aria-hidden="true"
                  initial={
                    reducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: "100%" }
                  }
                  animate={booted ? { opacity: 1, y: "0%" } : {}}
                  transition={{
                    duration: 0.58,
                    delay: reducedMotion ? 0 : 0.035 * idx,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="inline-block"
                >
                  {char}
                </motion.span>
              ))}
            </span>

            <span className="relative z-[12] block whitespace-nowrap overflow-hidden text-white drop-shadow-[0_14px_38px_rgba(4,6,11,0.92)]">
              {secondWord.split("").map((char, idx) => (
                <motion.span
                  key={`second-${char}-${idx}`}
                  aria-hidden="true"
                  initial={
                    reducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: "100%" }
                  }
                  animate={booted ? { opacity: 1, y: "0%" } : {}}
                  transition={{
                    duration: 0.58,
                    delay: reducedMotion ? 0 : 0.035 * (6 + idx),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="inline-block"
                >
                  {char === " " ? "\u00A0" : char}
                </motion.span>
              ))}
            </span>
          </h1>

          {/* Editorial Subheadline + Stream Ticker Split (foreground z-[12]) */}
          <div className="relative z-[12] mt-8 grid gap-6 border border-hairline/70 bg-obsidian/80 p-4 backdrop-blur-md sm:p-5 md:grid-cols-12 md:items-center">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={booted ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: reducedMotion ? 0 : 0.32 }}
              className="font-editorial text-lg font-medium leading-relaxed text-slate-200 sm:text-xl md:col-span-7"
            >
              {HERO_CONTENT.subheadline}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={booted ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: reducedMotion ? 0 : 0.44 }}
              className="flex items-center gap-3 font-mono text-xs sm:text-sm md:col-span-5 md:justify-end"
            >
              <span className="border border-cyan/35 bg-cyan/10 px-2 py-0.5 text-[10px] tracking-widest text-cyan">
                STREAM
              </span>
              <div className="relative h-6 min-w-[215px] overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={HERO_CONTENT.tickerRoles[tickerIndex]}
                    initial={
                      reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }
                    }
                    transition={{ duration: 0.28 }}
                    className="inline-flex items-center gap-2 text-cyan"
                  >
                    <Sparkles
                      className="h-3.5 w-3.5 text-amber"
                      aria-hidden="true"
                    />
                    {HERO_CONTENT.tickerRoles[tickerIndex]}
                  </motion.span>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>

          {/* Architectural CTAs + Overclock Interactive Trigger (foreground z-[12]) */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={booted ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: reducedMotion ? 0 : 0.56 }}
            className="relative z-[12] mt-8 flex flex-wrap items-center gap-4"
          >
            <button
              type="button"
              onClick={handleScrollToWork}
              data-magnetic="true"
              className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-cyan to-lime px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-wider text-obsidian shadow-cyan-glow transition hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>{HERO_CONTENT.primaryCta}</span>
              <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </button>

            <a
              href={SITE_METADATA.resumePath}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => soundEngine.click()}
              data-magnetic="true"
              className="inline-flex items-center gap-2.5 rounded-full border border-hairline bg-graphite/90 px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-wider text-slate-100 transition hover:border-cyan/60 hover:text-cyan"
            >
              <FileDown className="h-4 w-4 text-cyan" aria-hidden="true" />
              <span>{HERO_CONTENT.secondaryCta}</span>
            </a>

            <HeroInteraction />
          </motion.div>
        </div>
      </div>

      {/* Scroll hint (foreground z-[12]) */}
      <button
        type="button"
        onClick={() => {
          soundEngine.click();
          const about = document.getElementById("about");
          if (window.__lenis && about) {
            window.__lenis.scrollTo(about, { offset: -20 });
          } else {
            about?.scrollIntoView({ behavior: "smooth" });
          }
        }}
        aria-label="Scroll to About section"
        className="absolute bottom-6 left-1/2 z-[12] flex -translate-x-1/2 flex-col items-center gap-2 text-slate-400 transition hover:text-cyan"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.22em]">
          {HERO_CONTENT.scrollHint}
        </span>
        <span
          aria-hidden="true"
          className="relative h-9 w-px overflow-hidden bg-slate-800"
        >
          <span className="animate-packet-drop absolute left-1/2 top-0 h-2.5 w-1.5 -translate-x-1/2 rounded-full bg-cyan shadow-[0_0_10px_#22D3EE]" />
        </span>
      </button>
    </section>
  );
}
