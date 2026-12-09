"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GitBranch, RotateCcw } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { LazySceneMount } from "@/components/three/LazySceneMount";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SkillCategory, SkillNodeItem, SKILLS_CONTENT } from "@/content/data";
import { USE_UNIFIED_STAGE } from "@/lib/featureFlags";
import { soundEngine } from "@/lib/sound";
import {
  HoveredSkillInfo,
  publishSelectedCategory,
  publishSelectedSkill,
  stageState,
  subscribeHoveredSkill,
  subscribeSelectedCategory,
  subscribeSelectedSkill,
} from "@/lib/stageState";
import { useDeviceProfile } from "@/lib/useDeviceProfile";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

const SkillsConstellationCanvas = dynamic(
  () =>
    import("@/components/three/SkillsConstellationCanvas").then(
      (mod) => mod.SkillsConstellationCanvas
    ),
  { ssr: false }
);

export function SkillsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { isMobile, reducedMotion } = useDeviceProfile();

  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [selectedSkillName, setSelectedSkillName] = useState<string>("Python");
  const [hoveredSkill, setHoveredSkill] = useState<HoveredSkillInfo | null>(
    null
  );

  // Sync scroll progress for subtle 3D constellation tilt without scroll-jacking
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!sectionRef.current) return;
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 85%",
        end: "bottom 20%",
        scrub: true,
        onUpdate: (self) => {
          stageState.skillsProgress = self.progress;
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Sync bidirectional 3D <-> DOM selections
  useEffect(() => {
    publishSelectedSkill("Python");
    const unsubHover = subscribeHoveredSkill(setHoveredSkill);
    const unsubCat = subscribeSelectedCategory(setActiveCategoryId);
    const unsubSkill = subscribeSelectedSkill((name) => {
      if (name) setSelectedSkillName(name);
    });
    return () => {
      unsubHover();
      unsubCat();
      unsubSkill();
    };
  }, []);

  // Build quick lookup from technology name -> { category, item }
  const techLookup = useMemo(() => {
    const map = new Map<
      string,
      { category: SkillCategory; item: SkillNodeItem }
    >();
    SKILLS_CONTENT.categories.forEach((cat) => {
      cat.items.forEach((item) => {
        map.set(item.name, { category: cat, item });
      });
    });
    return map;
  }, []);

  const visibleCategories = useMemo(() => {
    if (!activeCategoryId) return SKILLS_CONTENT.categories;
    return SKILLS_CONTENT.categories.filter((c) => c.id === activeCategoryId);
  }, [activeCategoryId]);

  const activeLookup =
    techLookup.get(selectedSkillName) ??
    ({
      category: SKILLS_CONTENT.categories[0],
      item: SKILLS_CONTENT.categories[0].items[0],
    } as const);

  const selectDomain = (id: string | null) => {
    soundEngine.click();
    setActiveCategoryId(id);
    publishSelectedCategory(id);
    if (id) {
      const cat = SKILLS_CONTENT.categories.find((c) => c.id === id);
      if (cat && !cat.items.some((i) => i.name === selectedSkillName)) {
        const first = cat.items[0].name;
        setSelectedSkillName(first);
        publishSelectedSkill(first);
      }
    }
  };

  const selectTechnology = (techName: string, focusDomain = true) => {
    soundEngine.click();
    const entry = techLookup.get(techName);
    if (!entry) return;
    setSelectedSkillName(techName);
    publishSelectedSkill(techName);
    if (focusDomain) {
      setActiveCategoryId(entry.category.id);
      publishSelectedCategory(entry.category.id);
    }
  };

  const show3DViewport = !reducedMotion;

  return (
    <section
      id="skills"
      ref={sectionRef}
      className={`relative overflow-x-clip border-t border-hairline pt-24 pb-16 sm:pt-28 sm:pb-24 lg:pt-28 lg:pb-24 ${
        USE_UNIFIED_STAGE ? "bg-transparent" : "bg-obsidian"
      }`}
    >
      {/* Subtle vertical scrim so foreground typography stays crisp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/55 via-obsidian/35 to-obsidian/65"
      />

      <div className="relative z-content mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          stageTag={SKILLS_CONTENT.stageTag}
          heading={SKILLS_CONTENT.heading}
          subheading={SKILLS_CONTENT.subheading}
          telemetryRight="5 ENGINEERING DOMAINS · CONNECTED TOPOLOGY"
          className="mb-5 pb-4 md:mb-6 md:pb-5"
        />

        {/* Domain Selector Rail (accessible HTML controls, keyboard & touch friendly) */}
        <div
          role="group"
          aria-label="Engineering domains"
          className="mb-5 flex flex-nowrap gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible sm:pb-0"
        >
          <button
            type="button"
            onClick={() => selectDomain(null)}
            aria-pressed={activeCategoryId === null}
            className={cn(
              "inline-flex min-h-[36px] shrink-0 items-center gap-2 border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition",
              activeCategoryId === null
                ? "border-cyan bg-cyan/15 text-white"
                : "border-hairline bg-obsidian/85 text-slate-300 hover:border-slate-500 hover:text-white"
            )}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-cyan" />
            <span>All Domains</span>
          </button>

          {SKILLS_CONTENT.categories.map((cat) => {
            const isSelected = activeCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => selectDomain(isSelected ? null : cat.id)}
                aria-pressed={isSelected}
                className={cn(
                  "inline-flex min-h-[36px] shrink-0 items-center gap-2 border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition",
                  isSelected
                    ? "border-cyan bg-cyan/15 text-white"
                    : "border-hairline bg-obsidian/85 text-slate-300 hover:border-slate-500 hover:text-white"
                )}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: cat.color }}
                />
                <span>{cat.name}</span>
                <span className="text-[10px] text-slate-400">
                  {String(cat.items.length).padStart(2, "0")}
                </span>
              </button>
            );
          })}
        </div>

        {/* Spatial Constellation Viewport */}
        {show3DViewport ? (
          USE_UNIFIED_STAGE ? (
            <div className="relative mb-7 h-[270px] w-full border border-hairline/80 bg-obsidian/10 sm:h-[340px] lg:h-[360px]">
              <div className="pointer-events-none absolute left-4 top-3.5 z-content flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-wider text-slate-200 sm:left-5 sm:top-4 sm:text-xs">
                <span className="h-2 w-2 rounded-full bg-cyan shadow-[0_0_8px_#22D3EE]" />
                <span>
                  {hoveredSkill
                    ? `${hoveredSkill.category} → ${hoveredSkill.name}`
                    : `${activeLookup.category.name} // ${activeLookup.item.name}`}
                </span>
              </div>

              {activeCategoryId ? (
                <button
                  type="button"
                  onClick={() => selectDomain(null)}
                  className="absolute right-4 top-3.5 z-content inline-flex items-center gap-1.5 border border-slate-700 bg-obsidian/90 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-cyan transition hover:border-cyan sm:top-4"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset Orbit</span>
                </button>
              ) : null}
            </div>
          ) : !isMobile ? (
            <div className="relative mb-8 h-[360px] w-full overflow-hidden border border-hairline bg-obsidian/70">
              <LazySceneMount className="h-full w-full">
                <SkillsConstellationCanvas
                  activeCategoryId={activeCategoryId}
                  onSelectCategory={selectDomain}
                  onHoverSkill={setHoveredSkill}
                />
              </LazySceneMount>
            </div>
          ) : null
        ) : null}

        {/* Asymmetrical Editorial Explorer: Domain Ledger + Technology Inspector */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Hairline Domain & Technology Ledger */}
          <div className="divide-y divide-hairline border-y border-hairline bg-obsidian/85 backdrop-blur-sm lg:col-span-7">
            {visibleCategories.map((cat) => {
              const isDomainFocused = activeCategoryId === cat.id;
              return (
                <div key={cat.id} className="p-5 sm:p-6">
                  <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        selectDomain(isDomainFocused ? null : cat.id)
                      }
                      className="flex items-center gap-2.5 text-left font-editorial text-lg font-bold text-white transition hover:text-cyan sm:text-xl"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor: cat.color,
                          boxShadow: `0 0 10px ${cat.color}`,
                        }}
                      />
                      <span>{`${cat.index} · ${cat.name}`}</span>
                    </button>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      {cat.topic}
                    </span>
                  </div>

                  <p className="mb-4 text-sm leading-relaxed text-slate-300">
                    {cat.summary}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {cat.items.map((tech) => {
                      const isTechSelected = selectedSkillName === tech.name;
                      const isConnected =
                        activeLookup.item.connections.includes(tech.name);

                      return (
                        <button
                          key={tech.name}
                          type="button"
                          onClick={() => selectTechnology(tech.name)}
                          aria-pressed={isTechSelected}
                          className={cn(
                            "min-h-[36px] border px-3 py-1.5 font-mono text-xs transition",
                            isTechSelected
                              ? "border-lime bg-lime/15 font-semibold text-lime"
                              : isConnected
                                ? "border-cyan/50 bg-cyan/10 text-cyan hover:border-cyan"
                                : "border-hairline bg-graphite/80 text-slate-200 hover:border-slate-500 hover:text-white"
                          )}
                        >
                          {tech.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Selected Technology Inspector */}
          <aside
            aria-live="polite"
            aria-label="Selected technology details"
            className="border border-hairline bg-obsidian/92 p-6 backdrop-blur-md lg:sticky lg:top-24 lg:col-span-5"
          >
            <div className="mb-4 flex items-center justify-between gap-3 border-b border-hairline pb-3 font-mono text-[11px] uppercase tracking-[0.14em]">
              <span className="truncate text-cyan">
                {`NODE // ${activeLookup.category.index} ${activeLookup.category.name}`}
              </span>
              <span className="shrink-0 text-lime">SELECTED</span>
            </div>

            <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-white sm:text-3xl">
              {activeLookup.item.name}
            </h3>

            <p className="mt-1.5 font-mono text-xs uppercase tracking-wider text-violet">
              {activeLookup.item.role}
            </p>

            <p className="mt-4 border-l-2 border-cyan/50 pl-4 text-sm leading-relaxed text-slate-200 sm:text-base">
              {activeLookup.item.description}
            </p>

            {/* Connected Technologies */}
            <div className="mt-6 border-t border-hairline pt-4">
              <div className="mb-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                <GitBranch className="h-3.5 w-3.5 text-cyan" aria-hidden="true" />
                <span>Connected Pathways</span>
              </div>

              <div className="flex flex-wrap gap-2">
                {activeLookup.item.connections.map((connName) => (
                  <button
                    key={connName}
                    type="button"
                    onClick={() => selectTechnology(connName)}
                    className="min-h-[34px] border border-cyan/35 bg-cyan/5 px-3 py-1 font-mono text-xs text-cyan transition hover:border-lime hover:bg-lime/10 hover:text-lime"
                  >
                    {connName}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
