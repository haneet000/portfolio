"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Menu, Terminal, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { NAV_SECTIONS, SITE_METADATA } from "@/content/data";
import { soundEngine } from "@/lib/sound";
import { stageState } from "@/lib/stageState";
import { cn } from "@/lib/utils";

interface FloatingNavProps {
  onOpenTerminal: () => void;
}

export function FloatingNav({ onOpenTerminal }: FloatingNavProps) {
  const [activeId, setActiveId] = useState("hero");
  const [soundOn, setSoundOn] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const lockRef = useRef<{ targetId: string | null; until: number }>({
    targetId: null,
    until: 0,
  });

  useEffect(() => {
    const applyStage = (id: string, index: number) => {
      setActiveId((prev) => (prev === id ? prev : id));
      stageState.activeStage = id as typeof stageState.activeStage;
      stageState.activeStageIndex = index;
    };

    const resolveActiveStage = () => {
      const now = performance.now();
      if (lockRef.current.targetId && now < lockRef.current.until) {
        const idx = NAV_SECTIONS.findIndex(
          (s) => s.id === lockRef.current.targetId
        );
        if (idx !== -1 && lockRef.current.targetId) {
          applyStage(lockRef.current.targetId, idx);
        }
        return;
      }
      lockRef.current.targetId = null;

      const docEl = document.documentElement;
      if (window.scrollY <= 36) {
        applyStage(NAV_SECTIONS[0].id, 0);
        return;
      }
      if (
        window.scrollY + window.innerHeight >=
        docEl.scrollHeight - 40
      ) {
        const lastIdx = NAV_SECTIONS.length - 1;
        applyStage(NAV_SECTIONS[lastIdx].id, lastIdx);
        return;
      }

      const focusY = window.innerHeight * 0.42;
      let matchedIndex = -1;
      for (let i = 0; i < NAV_SECTIONS.length; i++) {
        const el = document.getElementById(NAV_SECTIONS[i].id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= focusY && rect.bottom > focusY) {
          matchedIndex = i;
          break;
        }
      }

      if (matchedIndex !== -1) {
        applyStage(NAV_SECTIONS[matchedIndex].id, matchedIndex);
      }
    };

    const releaseLockOnManualInput = () => {
      lockRef.current.targetId = null;
      lockRef.current.until = 0;
    };

    resolveActiveStage();
    window.addEventListener("scroll", resolveActiveStage, { passive: true });
    window.addEventListener("resize", resolveActiveStage, { passive: true });
    window.addEventListener("wheel", releaseLockOnManualInput, { passive: true });
    window.addEventListener("touchstart", releaseLockOnManualInput, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", resolveActiveStage);
      window.removeEventListener("resize", resolveActiveStage);
      window.removeEventListener("wheel", releaseLockOnManualInput);
      window.removeEventListener("touchstart", releaseLockOnManualInput);
    };
  }, []);

  const scrollToSection = (id: string) => {
    soundEngine.click();
    setMobileMenuOpen(false);
    const idx = NAV_SECTIONS.findIndex((s) => s.id === id);
    if (idx !== -1) {
      lockRef.current = { targetId: id, until: performance.now() + 1350 };
      setActiveId(id);
      stageState.activeStage = id as typeof stageState.activeStage;
      stageState.activeStageIndex = idx;
    }

    const target = document.getElementById(id);
    if (!target) return;
    if (window.__lenis) {
      window.__lenis.scrollTo(target, { offset: -20 });
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const toggleSound = () => {
    const next = !soundOn;
    soundEngine.setEnabled(next);
    setSoundOn(next);
    if (next) soundEngine.ack();
  };

  const activeSection =
    NAV_SECTIONS.find((s) => s.id === activeId) ?? NAV_SECTIONS[0];

  return (
    <>
      {/* Subtle top-edge backdrop veil prevents scrolled text bleeding above/behind nav (keeps Hero unaltered) */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none fixed inset-x-0 top-0 z-hud h-24 bg-gradient-to-b from-obsidian/95 via-obsidian/70 to-transparent transition-opacity duration-300",
          activeId === "hero" ? "opacity-0" : "opacity-100"
        )}
      />

      {/* Top Architectural HUD */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-hud px-4 pt-3 lg:px-8 sm:pt-4">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 lg:gap-4">
          {/* Top-Left Corner Anchor (Desktop/Tablet) */}
          <button
            type="button"
            onClick={() => scrollToSection("hero")}
            data-magnetic="true"
            className="pointer-events-auto hidden shrink-0 items-center gap-2.5 border border-hairline bg-obsidian/92 px-3 py-2 backdrop-blur-md transition hover:border-cyan/45 md:inline-flex lg:gap-3 lg:px-3.5"
          >
            <span className="h-2 w-2 rounded-full bg-lime shadow-[0_0_8px_#A3E635]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-200">
              {"HS // STREAM"}
            </span>
            <span className="hidden text-slate-600 lg:inline">|</span>
            <span className="hidden font-mono text-[11px] text-slate-400 lg:inline">
              {SITE_METADATA.location}
            </span>
          </button>

          {/* Desktop & Tablet Stage Rail */}
          <nav
            aria-label="Primary stage navigation"
            className="pointer-events-auto hidden items-center justify-end gap-2 border border-hairline bg-obsidian/94 px-2.5 py-1.5 backdrop-blur-md md:flex lg:gap-3 lg:px-3.5"
          >
            <div className="flex items-center gap-0.5 lg:gap-1">
              {NAV_SECTIONS.map((sec) => {
                const isActive = activeId === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToSection(sec.id)}
                    data-magnetic="true"
                    className={cn(
                      "relative whitespace-nowrap px-2 py-1.5 font-mono text-[10px] uppercase tracking-wider transition-colors lg:px-3 lg:text-[11px]",
                      isActive
                        ? "font-semibold text-white"
                        : "text-slate-400 hover:text-slate-100"
                    )}
                  >
                    <span className="relative z-10 flex items-center gap-1.5">
                      <span
                        className={cn(
                          "hidden text-[10px] lg:inline",
                          isActive ? "text-cyan" : "text-slate-600"
                        )}
                      >
                        {sec.stage}
                      </span>
                      <span>{sec.label}</span>
                    </span>
                    {isActive ? (
                      <motion.span
                        layoutId="active-nav-hairline"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                        }}
                        className="absolute inset-x-2 bottom-0 h-[2px] bg-gradient-to-r from-cyan to-lime"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="h-4 w-px shrink-0 bg-slate-800" aria-hidden="true" />

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.click();
                  onOpenTerminal();
                }}
                data-magnetic="true"
                title="Open interactive terminal (~)"
                aria-label="Open interactive terminal (~)"
                className="flex h-7 w-7 items-center justify-center border border-slate-800 bg-graphite/90 text-slate-300 transition hover:border-cyan hover:text-cyan"
              >
                <Terminal className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={soundOn}
                data-magnetic="true"
                title={soundOn ? "Mute subtle UI audio" : "Enable subtle UI audio"}
                aria-label={soundOn ? "Mute UI audio" : "Enable UI audio"}
                className={cn(
                  "flex h-7 w-7 items-center justify-center border transition",
                  soundOn
                    ? "border-lime/50 bg-lime/15 text-lime"
                    : "border-slate-800 bg-graphite/90 text-slate-400 hover:border-cyan hover:text-cyan"
                )}
              >
                {soundOn ? (
                  <Volume2 className="h-3.5 w-3.5" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </nav>

          {/* Mobile Compact HUD (zero horizontal clipping at 375px & 390px) */}
          <div className="pointer-events-auto relative w-full md:hidden">
            <div className="flex items-center justify-between gap-2 border border-hairline bg-obsidian/95 px-3 py-1.5 backdrop-blur-md">
              <button
                type="button"
                onClick={() => {
                  soundEngine.click();
                  setMobileMenuOpen((prev) => !prev);
                }}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-stage-menu"
                className="flex min-h-[38px] items-center gap-2 text-left font-mono text-[11px] uppercase tracking-wider text-slate-100"
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-lime shadow-[0_0_8px_#A3E635]" />
                <span className="text-cyan">{activeSection.stage}</span>
                <span className="font-semibold text-white">
                  {activeSection.label}
                </span>
              </button>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.click();
                    setMobileMenuOpen(false);
                    onOpenTerminal();
                  }}
                  aria-label="Open interactive terminal (~)"
                  className="flex h-9 w-9 items-center justify-center border border-slate-800 bg-graphite/90 text-slate-300 transition hover:border-cyan hover:text-cyan"
                >
                  <Terminal className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={toggleSound}
                  aria-pressed={soundOn}
                  aria-label={soundOn ? "Mute UI audio" : "Enable UI audio"}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center border transition",
                    soundOn
                      ? "border-lime/50 bg-lime/15 text-lime"
                      : "border-slate-800 bg-graphite/90 text-slate-400 hover:border-cyan hover:text-cyan"
                  )}
                >
                  {soundOn ? (
                    <Volume2 className="h-4 w-4" />
                  ) : (
                    <VolumeX className="h-4 w-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.click();
                    setMobileMenuOpen((prev) => !prev);
                  }}
                  aria-expanded={mobileMenuOpen}
                  aria-controls="mobile-stage-menu"
                  aria-label={
                    mobileMenuOpen ? "Close stage menu" : "Open stage menu"
                  }
                  className={cn(
                    "flex h-9 items-center gap-1.5 border px-2.5 font-mono text-[11px] uppercase tracking-wider transition",
                    mobileMenuOpen
                      ? "border-cyan/60 bg-cyan/15 text-cyan"
                      : "border-slate-800 bg-graphite/90 text-slate-200 hover:border-cyan"
                  )}
                >
                  {mobileMenuOpen ? (
                    <X className="h-3.5 w-3.5" />
                  ) : (
                    <Menu className="h-3.5 w-3.5" />
                  )}
                  <span>Stages</span>
                </button>
              </div>
            </div>

            <AnimatePresence>
              {mobileMenuOpen ? (
                <motion.nav
                  id="mobile-stage-menu"
                  aria-label="Mobile stage navigation"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="mt-2 grid grid-cols-2 gap-2 border border-hairline bg-obsidian/95 p-3 backdrop-blur-lg"
                >
                  {NAV_SECTIONS.map((sec) => {
                    const isActive = activeId === sec.id;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => scrollToSection(sec.id)}
                        className={cn(
                          "flex min-h-[44px] items-center justify-between border px-3 py-2 font-mono text-xs uppercase tracking-wider transition",
                          isActive
                            ? "border-cyan/60 bg-cyan/10 text-white"
                            : "border-hairline bg-graphite/75 text-slate-300 hover:border-cyan/40 hover:text-white"
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={cn(
                              "text-[11px]",
                              isActive ? "text-cyan" : "text-slate-500"
                            )}
                          >
                            {sec.stage}
                          </span>
                          <span>{sec.label}</span>
                        </span>
                        {isActive ? (
                          <span className="h-1.5 w-1.5 rounded-full bg-lime" />
                        ) : null}
                      </button>
                    );
                  })}
                </motion.nav>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Bottom Corner Micro-HUD (Wide Desktop 1440px+ Margins Only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-3.5 z-hud hidden px-3 min-[1440px]:block"
      >
        <div className="mx-auto flex max-w-[1600px] items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.12em] text-slate-400">
          <div className="flex items-center gap-2 border border-hairline/75 bg-obsidian/92 px-2.5 py-1 backdrop-blur-md">
            <span className="text-cyan">
              {`STAGE ${activeSection.stage} // ${activeSection.label}`}
            </span>
          </div>
          <div className="flex items-center gap-2 border border-hairline/75 bg-obsidian/92 px-2.5 py-1 backdrop-blur-md">
            <span>[~] CLI</span>
            <span className="text-slate-700">·</span>
            <span className="text-lime">ACK=ALL</span>
          </div>
        </div>
      </div>
    </>
  );
}
