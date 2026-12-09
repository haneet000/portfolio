"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Play } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { LazySceneMount } from "@/components/three/LazySceneMount";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StatCounter } from "@/components/ui/StatCounter";
import { ABOUT_CONTENT, ArchitectureStageNode } from "@/content/data";
import { USE_UNIFIED_STAGE } from "@/lib/featureFlags";
import { soundEngine } from "@/lib/sound";
import { stageState } from "@/lib/stageState";
import { useDeviceProfile } from "@/lib/useDeviceProfile";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

const BrokerPartitionsCanvas = dynamic(
  () =>
    import("@/components/three/BrokerPartitionsCanvas").then(
      (mod) => mod.BrokerPartitionsCanvas
    ),
  { ssr: false }
);

const STAGE_ACCENT_STYLES: Record<
  ArchitectureStageNode["accent"],
  { border: string; text: string; bg: string; dot: string }
> = {
  cyan: {
    border: "border-cyan/65",
    text: "text-cyan",
    bg: "bg-cyan/10",
    dot: "bg-cyan shadow-[0_0_10px_#22D3EE]",
  },
  violet: {
    border: "border-violet/65",
    text: "text-violet",
    bg: "bg-violet/10",
    dot: "bg-violet shadow-[0_0_10px_#8B5CF6]",
  },
  amber: {
    border: "border-amber/65",
    text: "text-amber",
    bg: "bg-amber/10",
    dot: "bg-amber shadow-[0_0_10px_#F59E0B]",
  },
  lime: {
    border: "border-lime/75",
    text: "text-lime",
    bg: "bg-lime/15",
    dot: "bg-lime shadow-[0_0_12px_#A3E635]",
  },
};

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const bioTriggerRef = useRef<HTMLDivElement>(null);
  const wordsRef = useRef<HTMLSpanElement[]>([]);
  const { isMobile, reducedMotion } = useDeviceProfile();

  const [selectedNodeId, setSelectedNodeId] =
    useState<ArchitectureStageNode["id"]>("producer");
  const [emitting, setEmitting] = useState(false);
  const emitTimersRef = useRef<number[]>([]);

  const bioWords = ABOUT_CONTENT.bio.split(" ");

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!sectionRef.current) return;

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 80%",
        end: "bottom 30%",
        scrub: true,
        onUpdate: (self) => {
          stageState.aboutProgress = self.progress;
        },
      });

      if (
        !reducedMotion &&
        !isMobile &&
        bioTriggerRef.current &&
        wordsRef.current.length > 0
      ) {
        gsap.fromTo(
          wordsRef.current,
          { opacity: 0.52, color: "#94A3B8" },
          {
            opacity: 1,
            color: "#F1F5F9",
            stagger: 0.025,
            ease: "none",
            scrollTrigger: {
              trigger: bioTriggerRef.current,
              start: "top 85%",
              end: "top 32%",
              scrub: 0.35,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [isMobile, reducedMotion]);

  useEffect(() => {
    return () => {
      emitTimersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const triggerEventFlow = () => {
    soundEngine.click();
    emitTimersRef.current.forEach((t) => window.clearTimeout(t));
    emitTimersRef.current = [];

    if (reducedMotion) {
      setSelectedNodeId("ack");
      soundEngine.ack();
      return;
    }

    setEmitting(true);
    const sequence: ArchitectureStageNode["id"][] = [
      "producer",
      "broker",
      "consumer",
      "ack",
    ];

    sequence.forEach((id, idx) => {
      const timer = window.setTimeout(() => {
        setSelectedNodeId(id);
        if (id === "ack") {
          setEmitting(false);
          soundEngine.ack();
        }
      }, idx * 420);
      emitTimersRef.current.push(timer);
    });
  };

  const activeStageNode =
    ABOUT_CONTENT.architectureModel.stages.find(
      (s) => s.id === selectedNodeId
    ) ?? ABOUT_CONTENT.architectureModel.stages[0];

  const activeIdx = ABOUT_CONTENT.architectureModel.stages.findIndex(
    (s) => s.id === selectedNodeId
  );

  const isAckActive = activeStageNode.id === "ack";

  return (
    <section
      id="about"
      ref={sectionRef}
      className={`relative overflow-hidden border-t border-hairline py-16 sm:py-24 lg:py-section ${
        USE_UNIFIED_STAGE ? "bg-transparent" : "bg-obsidian"
      }`}
    >
      {/* Subtle scrim so background architectural streams never overpower text */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/55 via-obsidian/45 to-obsidian/65"
      />

      {/* Rollback path: legacy per-section BrokerPartitionsCanvas */}
      {!USE_UNIFIED_STAGE ? (
        <LazySceneMount className="pointer-events-none absolute inset-0 opacity-60">
          <BrokerPartitionsCanvas />
        </LazySceneMount>
      ) : null}

      <div className="relative z-content mx-auto max-w-6xl px-5 sm:px-8">
        {/* Opening: From Chaos to Order */}
        <SectionHeading
          stageTag={ABOUT_CONTENT.stageTag}
          heading={ABOUT_CONTENT.heading}
          subheading={ABOUT_CONTENT.subheading}
          telemetryRight="CHAOS → STRUCTURE · ARCHITECTURAL CORE"
          className="mb-8 pb-6 md:mb-12 md:pb-8"
        />

        {/* Chapter 01 — Who I Am */}
        <div
          ref={bioTriggerRef}
          className="grid gap-7 border-b border-hairline pb-10 sm:gap-8 sm:pb-14 lg:grid-cols-12 lg:gap-12"
        >
          <div className="lg:col-span-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-cyan">
              {"CHAPTER 01 // WHO I AM"}
            </div>
            <h3 className="mt-2.5 font-display text-xl font-bold uppercase tracking-tight text-white sm:text-2xl lg:text-3xl">
              Backend &amp; Distributed Systems
            </h3>

            <ul className="mt-5 grid grid-cols-1 gap-2 border-l border-hairline pl-4 font-mono text-xs text-slate-300 sm:grid-cols-2 lg:grid-cols-1">
              {ABOUT_CONTENT.coreStack.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="h-1 w-1 shrink-0 rounded-full bg-cyan" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-8">
            <div className="border-l-2 border-cyan/55 bg-obsidian/85 p-4 backdrop-blur-sm sm:p-6">
              <p className="text-base font-normal leading-relaxed text-slate-100 sm:text-xl md:text-[1.35rem] md:leading-[1.65]">
                {isMobile || reducedMotion
                  ? ABOUT_CONTENT.bio
                  : bioWords.map((word, idx) => (
                      <span
                        key={`${word}-${idx}`}
                        ref={(el) => {
                          if (el) wordsRef.current[idx] = el;
                        }}
                        className="mr-[0.28em] inline-block"
                      >
                        {word}
                      </span>
                    ))}
              </p>
            </div>

            {/* Verified Telemetry & Architectural Focus Strip */}
            <div className="mt-6 grid grid-cols-1 gap-x-8 bg-obsidian/75 px-4 sm:mt-8 sm:grid-cols-2 sm:px-5">
              {ABOUT_CONTENT.stats.map((stat, idx) => (
                <StatCounter key={stat.id} stat={stat} index={idx} />
              ))}
            </div>
          </div>
        </div>

        {/* Chapter 02 — How I Think */}
        <div className="grid gap-7 border-b border-hairline py-10 sm:gap-8 sm:py-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet">
              {"CHAPTER 02 // HOW I THINK"}
            </div>
            <h3 className="mt-2.5 font-display text-xl font-bold uppercase tracking-tight text-white sm:text-2xl lg:text-3xl">
              Engineering Principles
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Distributed systems fail at boundaries, retries, and concurrency edges. Every service starts with explicit invariants.
            </p>
          </div>

          <div className="lg:col-span-8">
            <div className="divide-y divide-hairline border-y border-hairline bg-obsidian/85 backdrop-blur-sm">
              {ABOUT_CONTENT.principles.map((p) => (
                <div
                  key={p.index}
                  className="group grid gap-2 px-4 py-4 transition-colors hover:bg-graphite/80 sm:grid-cols-12 sm:items-baseline sm:gap-4 sm:px-5"
                >
                  <div className="flex items-center gap-3 sm:col-span-4">
                    <span className="font-mono text-xs text-cyan">
                      {p.index}
                    </span>
                    <span className="font-editorial text-lg font-semibold text-white transition-colors group-hover:text-cyan">
                      {p.title}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-300 sm:col-span-6">
                    {p.description}
                  </p>

                  <div className="font-mono text-[10px] uppercase tracking-widest text-slate-400 sm:col-span-2 sm:text-right">
                    {p.tag}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chapter 03 — What I Build (Illustrative Conceptual Event-Driven Flow) */}
        <div className="pt-10 sm:pt-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
            <div>
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em]">
                <span className="text-lime">{"CHAPTER 03 // WHAT I BUILD"}</span>
                <span className="border border-hairline bg-obsidian/85 px-2 py-0.5 text-[10px] text-slate-400">
                  {ABOUT_CONTENT.architectureModel.badge}
                </span>
              </div>
              <h3 className="mt-2.5 font-display text-xl font-bold uppercase tracking-tight text-white sm:text-2xl lg:text-3xl">
                {ABOUT_CONTENT.architectureModel.caption}
              </h3>
            </div>

            <button
              type="button"
              onClick={triggerEventFlow}
              data-magnetic="true"
              className="inline-flex min-h-[42px] items-center gap-2 border border-cyan/55 bg-obsidian/95 px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-cyan transition hover:border-lime hover:bg-lime/10 hover:text-lime"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{emitting ? "Routing Event..." : "Emit Sample Event"}</span>
            </button>
          </div>

          <div className="relative border border-hairline bg-obsidian/92 p-5 backdrop-blur-md sm:p-7">
            {/* Signal trace rail */}
            <div
              aria-hidden="true"
              className="mb-6 hidden items-center gap-3 md:flex"
            >
              <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                CONCEPTUAL_TRACE
              </span>
              <div className="relative h-[2px] flex-1 bg-slate-800">
                <motion.div
                  className="h-full bg-gradient-to-r from-cyan via-violet to-lime"
                  animate={{
                    width: `${((activeIdx + 1) / ABOUT_CONTENT.architectureModel.stages.length) * 100}%`,
                  }}
                  transition={{ duration: reducedMotion ? 0 : 0.35 }}
                />
              </div>
              <span
                className={cn(
                  "px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest",
                  isAckActive
                    ? "border border-lime/60 bg-lime/15 text-lime"
                    : "text-cyan"
                )}
              >
                {isAckActive ? "200 OK · ACK CONFIRMED" : `STEP ${activeStageNode.step}`}
              </span>
            </div>

            {/* 4-Stage Hierarchy */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {ABOUT_CONTENT.architectureModel.stages.map((node, idx) => {
                const isSelected = node.id === selectedNodeId;
                const isPast = idx < activeIdx;
                const styles = STAGE_ACCENT_STYLES[node.accent];

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => {
                      soundEngine.click();
                      setSelectedNodeId(node.id);
                    }}
                    aria-pressed={isSelected}
                    className={cn(
                      "group relative flex min-h-[112px] flex-col justify-between border p-4 text-left transition-all",
                      isSelected
                        ? `${styles.border} ${styles.bg} shadow-[0_0_24px_rgba(0,0,0,0.65)]`
                        : isPast
                          ? "border-slate-700/80 bg-graphite/80 text-slate-200"
                          : "border-hairline bg-obsidian/70 opacity-80 hover:border-slate-600 hover:opacity-100"
                    )}
                  >
                    <div className="mb-3 flex items-center justify-between font-mono text-[11px]">
                      <span className={styles.text}>NODE {node.step}</span>
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full transition-all",
                          isSelected
                            ? styles.dot
                            : isPast
                              ? "bg-cyan/50"
                              : "bg-slate-700"
                        )}
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-editorial text-lg font-bold text-white">
                          {node.title}
                        </span>
                        {idx <
                        ABOUT_CONTENT.architectureModel.stages.length - 1 ? (
                          <ArrowRight
                            className={cn(
                              "hidden h-3.5 w-3.5 lg:block",
                              isSelected ? styles.text : "text-slate-600"
                            )}
                            aria-hidden="true"
                          />
                        ) : (
                          <CheckCircle2
                            className={cn(
                              "h-4 w-4 transition-colors",
                              isSelected ? "text-lime" : "text-slate-600"
                            )}
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <p className="mt-1 font-mono text-xs text-slate-300">
                        {node.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Focal Explanatory Panel */}
            <div
              className={cn(
                "mt-5 flex flex-col justify-between gap-3 border p-4 transition-colors sm:flex-row sm:items-center sm:px-5",
                isAckActive
                  ? "border-lime/55 bg-lime/10"
                  : "border-hairline bg-graphite/85"
              )}
            >
              <div className="flex shrink-0 items-center gap-2 font-mono text-xs uppercase tracking-wider">
                {isAckActive ? (
                  <CheckCircle2 className="h-4 w-4 text-lime" aria-hidden="true" />
                ) : null}
                <span className={STAGE_ACCENT_STYLES[activeStageNode.accent].text}>
                  {`${activeStageNode.step} // ${activeStageNode.title}`}
                </span>
              </div>
              <p className="max-w-3xl text-sm leading-relaxed text-slate-100">
                {activeStageNode.detail}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
