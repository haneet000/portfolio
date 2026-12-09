"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowDownRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Layers,
  MapPin,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ArchitecturalPanel } from "@/components/ui/ArchitecturalPanel";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TechChip } from "@/components/ui/TechChip";
import { EXPERIENCE_CONTENT, ExperienceItem } from "@/content/data";
import { USE_UNIFIED_STAGE } from "@/lib/featureFlags";
import { soundEngine } from "@/lib/sound";
import {
  publishSelectedExperience,
  stageState,
  subscribeSelectedExperience,
} from "@/lib/stageState";
import { useDeviceProfile } from "@/lib/useDeviceProfile";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

function getAccentBadgeClass(id: string) {
  if (id === "emiza") return "border-lime/60 bg-lime/15 text-lime";
  if (id === "neuvior") return "border-cyan/60 bg-cyan/15 text-cyan";
  return "border-violet/60 bg-violet/15 text-violet";
}

function getPanelAccent(id: string): "lime" | "cyan" | "violet" {
  if (id === "emiza") return "lime";
  if (id === "neuvior") return "cyan";
  return "violet";
}

interface FallbackNetworkProps {
  items: ExperienceItem[];
  selectedId: string;
  onSelect: (id: string) => void;
}

function StaticConsumerTopology({
  items,
  selectedId,
  onSelect,
}: FallbackNetworkProps) {
  const coords: Record<string, { x: number; y: number }> = {
    emiza: { x: 140, y: 74 },
    neuvior: { x: 660, y: 74 },
    surepass: { x: 400, y: 214 },
  };
  const core = { x: 400, y: 112 };

  return (
    <div className="relative h-full w-full bg-obsidian/70 p-4">
      <svg
        viewBox="0 0 800 250"
        className="h-full w-full"
        role="img"
        aria-label="Consumer network topology connecting central core to Emiza, NeuVior, and Surepass"
      >
        {items.map((item) => {
          const p = coords[item.id] ?? { x: 400, y: 120 };
          const active = item.id === selectedId;
          return (
            <g key={item.id}>
              <line
                x1={core.x}
                y1={core.y}
                x2={p.x}
                y2={p.y}
                stroke={active ? item.color : "#334155"}
                strokeWidth={active ? 2.5 : 1.2}
                strokeDasharray={active ? undefined : "5 5"}
                opacity={active ? 0.95 : 0.45}
              />
              <g
                onClick={() => onSelect(item.id)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Select ${item.company}`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(item.id);
                  }
                }}
              >
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={active ? 16 : 11}
                  fill="#0A0E17"
                  stroke={item.color}
                  strokeWidth={active ? 2.5 : 1.5}
                />
                <text
                  x={p.x}
                  y={p.y + (item.id === "surepass" ? -24 : 30)}
                  textAnchor="middle"
                  fill={active ? "#F8FAFC" : "#94A3B8"}
                  fontSize="12"
                  fontFamily="monospace"
                >
                  {item.shortName.toUpperCase()} · {item.period}
                </text>
              </g>
            </g>
          );
        })}

        <circle
          cx={core.x}
          cy={core.y}
          r={22}
          fill="#04060B"
          stroke="#22D3EE"
          strokeWidth={2}
        />
        <text
          x={core.x}
          y={core.y + 4}
          textAnchor="middle"
          fill="#22D3EE"
          fontSize="11"
          fontFamily="monospace"
        >
          CORE
        </text>
      </svg>
    </div>
  );
}

export function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { reducedMotion } = useDeviceProfile();

  const [selectedId, setSelectedId] = useState<string>("emiza");

  const items = EXPERIENCE_CONTENT.items;
  const activeIndex = Math.max(
    0,
    items.findIndex((i) => i.id === selectedId)
  );
  const selectedItem = items[activeIndex] ?? items[0];

  // Sync scroll progress and detail-reading focal depth without pinning
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!sectionRef.current) return;
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 85%",
        end: "bottom 20%",
        scrub: true,
        onUpdate: (self) => {
          stageState.experienceProgress = self.progress;
        },
      });
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "top+=520 top",
        scrub: true,
        onUpdate: (self) => {
          stageState.experienceDetailProgress = self.progress;
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Sync bidirectional 3D <-> DOM selection
  useEffect(() => {
    publishSelectedExperience("emiza");
    const unsub = subscribeSelectedExperience((id) => {
      if (id) setSelectedId(id);
    });
    return () => unsub();
  }, []);

  const selectCompany = (id: string) => {
    soundEngine.click();
    setSelectedId(id);
    publishSelectedExperience(id);
  };

  const handleStep = (delta: -1 | 1) => {
    const nextIdx = (activeIndex + delta + items.length) % items.length;
    selectCompany(items[nextIdx].id);
  };

  const scrollToProjects = () => {
    soundEngine.click();
    const target = document.getElementById("projects");
    if (!target) return;
    if (window.__lenis) {
      window.__lenis.scrollTo(target, { offset: -20 });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  const show3DNetwork = USE_UNIFIED_STAGE && !reducedMotion;

  return (
    <section
      id="experience"
      ref={sectionRef}
      className={`relative overflow-x-clip border-t border-hairline pt-20 pb-[calc(5.5rem_+_env(safe-area-inset-bottom))] sm:pt-22 sm:pb-24 lg:pb-20 xl:pt-24 ${
        USE_UNIFIED_STAGE ? "bg-transparent" : "bg-obsidian"
      }`}
    >
      {/* Subtle scrim keeps typography crisp over the 3D WebGL stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/55 via-obsidian/35 to-obsidian/65"
      />

      <div className="relative z-content mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          stageTag={EXPERIENCE_CONTENT.stageTag}
          heading={EXPERIENCE_CONTENT.heading}
          subheading={EXPERIENCE_CONTENT.subheading}
          telemetryRight={`consumer_group: 0${activeIndex + 1} / 0${items.length} · ${selectedItem.shortName.toUpperCase()}`}
          className="mb-4 pb-3 md:mb-5 md:pb-4"
        />

        {/* Consumer Environment Selector Rail & Prev/Next Controls */}
        <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400 sm:hidden">
          <span>3 Environments · Swipe or tap</span>
          <span className="text-cyan">Scroll →</span>
        </div>

        <div className="mb-4 flex min-w-0 flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between lg:mb-5">
          <div className="relative min-w-0 max-w-full">
            <div
              role="group"
              aria-label="Organizations and engineering environments"
              className="flex min-w-0 max-w-full flex-nowrap gap-2 overflow-x-auto pb-1 pr-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible sm:pb-0 sm:pr-0"
            >
              {items.map((item) => {
                const isSelected = item.id === selectedItem.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectCompany(item.id)}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowRight") {
                        e.preventDefault();
                        handleStep(1);
                      } else if (e.key === "ArrowLeft") {
                        e.preventDefault();
                        handleStep(-1);
                      }
                    }}
                    aria-pressed={isSelected}
                    className={cn(
                      "inline-flex min-h-[44px] shrink-0 items-center gap-2.5 border px-3.5 py-2 font-mono text-xs uppercase tracking-wider transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan",
                      isSelected
                        ? `${getAccentBadgeClass(item.id)} ring-1 ring-inset ring-white/25`
                        : "border-hairline bg-obsidian/85 text-slate-300 hover:border-slate-500 hover:text-white"
                    )}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: item.color,
                        boxShadow: isSelected
                          ? `0 0 10px ${item.color}`
                          : undefined,
                      }}
                    />
                    <span>{item.shortName}</span>
                    <span className="text-[10px] text-slate-400">
                      {item.period}
                    </span>
                  </button>
                );
              })}
            </div>
            {/* Subtle fade edge indicating horizontal scroll on mobile */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-obsidian to-transparent sm:hidden"
            />
          </div>

          {/* Previous / Next Company Navigation */}
          <div className="flex shrink-0 items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous company environment"
              className="inline-flex min-h-[40px] items-center gap-1.5 border border-hairline bg-obsidian/85 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-300 transition hover:border-cyan hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Prev</span>
            </button>
            <span className="min-w-[56px] text-center font-mono text-[11px] uppercase tracking-wider text-slate-400">
              {`0${activeIndex + 1} / 0${items.length}`}
            </span>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next company environment"
              className="inline-flex min-h-[40px] items-center gap-1.5 border border-hairline bg-obsidian/85 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-300 transition hover:border-cyan hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Spatial Consumer Network Viewport */}
        <div className="relative mb-5 h-[210px] w-full overflow-hidden border border-hairline/80 bg-obsidian/10 sm:h-[250px] lg:mb-6 lg:h-[270px] xl:mb-7 xl:h-[310px]">
          <div className="pointer-events-none absolute left-4 top-3.5 z-content flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-wider text-slate-200 sm:left-5 sm:top-4 sm:text-xs">
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: selectedItem.color,
                boxShadow: `0 0 8px ${selectedItem.color}`,
              }}
            />
            <span>{`${selectedItem.shortName} // ${selectedItem.role}`}</span>
          </div>

          <div className="pointer-events-none absolute right-4 top-3.5 z-content hidden font-mono text-[11px] uppercase tracking-wider text-slate-400 sm:block sm:right-5 sm:top-4">
            {selectedItem.environmentTag}
          </div>

          {!show3DNetwork ? (
            <StaticConsumerTopology
              items={items}
              selectedId={selectedItem.id}
              onSelect={selectCompany}
            />
          ) : null}
        </div>

        {/* Environment Execution & Output Layer Details */}
        <div
          id="experience-details"
          aria-live="polite"
          className="grid min-w-0 scroll-mt-24 gap-4 lg:grid-cols-12 lg:items-start lg:gap-5"
        >
          {/* Left: Organization Consumer Profile & Responsibilities */}
          <ArchitecturalPanel
            accent={getPanelAccent(selectedItem.id)}
            className="min-w-0 w-full p-4 backdrop-blur-md sm:p-5 lg:col-span-7"
          >
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-2 font-mono text-[11px] uppercase tracking-wider">
              <span className="text-cyan">{selectedItem.partition}</span>
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <MapPin className="h-3 w-3 text-amber" aria-hidden="true" />
                {selectedItem.location}
              </span>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-editorial text-xl font-bold text-white sm:text-2xl">
                {selectedItem.company}
              </h3>
              <span className="font-mono text-xs uppercase tracking-wider text-lime">
                {selectedItem.period}
              </span>
            </div>

            <p className="mt-0.5 font-mono text-xs uppercase tracking-wider text-cyan">
              {selectedItem.role}
            </p>

            <p className="mt-2.5 border-l-2 border-cyan/50 pl-3.5 text-[13px] leading-relaxed text-slate-200 sm:text-sm">
              {selectedItem.summary}
            </p>

            {/* Role Progression (notably captures multi-role growth inside Surepass) */}
            <div className="mt-3.5 border-t border-hairline pt-3">
              <div className="mb-2 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                <Cpu className="h-3.5 w-3.5 text-cyan" aria-hidden="true" />
                <span>Role Progression</span>
              </div>
              <div className="space-y-1.5">
                {selectedItem.rolesHistory.map((r) => (
                  <div
                    key={`${r.role}-${r.period}`}
                    className="border border-hairline bg-graphite/70 px-3 py-1.5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-editorial text-sm font-semibold text-white">
                        {r.role}
                      </span>
                      <span className="font-mono text-[11px] text-cyan">
                        {r.period}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-snug text-slate-300">
                      {r.focus}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Key Engineering Responsibilities */}
            <div className="mt-3.5 border-t border-hairline pt-3">
              <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                Engineering Responsibilities
              </div>
              <ul className="space-y-1.5 text-[13px] leading-snug text-slate-200 sm:text-sm sm:leading-relaxed">
                {selectedItem.responsibilities.map((bullet) => (
                  <li key={bullet} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          </ArchitecturalPanel>

          {/* Right: Output Layer — Domains, Verified Contributions, Stack, Systems */}
          <aside
            aria-label="Organization engineering outputs"
            className="min-w-0 w-full space-y-3 border border-hairline bg-obsidian/90 p-4 backdrop-blur-md sm:p-5 lg:col-span-5"
          >
            {/* Engineering Domains */}
            <div>
              <div className="mb-2 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                <Layers className="h-3.5 w-3.5 text-lime" aria-hidden="true" />
                <span>Engineering Domains</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedItem.domains.map((domain) => (
                  <span
                    key={domain}
                    className="border border-cyan/35 bg-cyan/10 px-2 py-0.5 font-mono text-[11px] text-cyan"
                  >
                    {domain}
                  </span>
                ))}
              </div>
            </div>

            {/* Verified Outputs & Contributions */}
            <div className="border-t border-hairline pt-2.5">
              <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                Delivered Outputs & Contributions
              </div>
              <ul className="space-y-1.5 text-[13px] leading-snug text-slate-200 sm:text-sm sm:leading-relaxed">
                {selectedItem.contributions.map((output) => (
                  <li
                    key={output}
                    className="border-l-2 border-lime/60 pl-3 text-slate-200"
                  >
                    {output}
                  </li>
                ))}
              </ul>
            </div>

            {/* Verified Technology Stack */}
            <div className="border-t border-hairline pt-2.5">
              <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                Technologies Used
              </div>
              <div className="flex flex-wrap gap-1">
                {selectedItem.stack.map((tech) => (
                  <TechChip key={tech} label={tech} />
                ))}
              </div>
            </div>

            {/* Related System Architecture References */}
            <div className="border-t border-hairline pt-2.5">
              <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                Related Architecture Systems
              </div>
              {selectedItem.projectRefs.length > 0 ? (
                <div className="space-y-1.5">
                  {selectedItem.projectRefs.map((ref) => (
                    <button
                      key={ref.slug}
                      type="button"
                      onClick={scrollToProjects}
                      className="flex w-full items-center justify-between border border-hairline bg-graphite/75 px-3 py-1.5 text-left font-mono text-xs text-slate-200 transition hover:border-cyan hover:text-cyan focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                    >
                      <span className="truncate">{ref.title}</span>
                      <ArrowDownRight
                        className="h-3.5 w-3.5 shrink-0 text-cyan"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              ) : (
                <p className="font-mono text-xs text-slate-400">
                  Client backend and full stack systems; detailed architecture case studies in Services focus on Emiza and Surepass.
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
