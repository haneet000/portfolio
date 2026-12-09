"use client";

import emailjs from "@emailjs/browser";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  CheckCircle2,
  Copy,
  ExternalLink,
  GitBranch,
  Layers,
  Mail,
  MapPin,
  RotateCcw,
  Send,
  ShieldCheck,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { LazySceneMount } from "@/components/three/LazySceneMount";
import { ArchitecturalPanel } from "@/components/ui/ArchitecturalPanel";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TechChip } from "@/components/ui/TechChip";
import {
  CONTACT_CONTENT,
  DELIVERED_CONTENT,
  DeliveredOutcome,
  SITE_METADATA,
} from "@/content/data";
import { USE_UNIFIED_STAGE } from "@/lib/featureFlags";
import { soundEngine } from "@/lib/sound";
import {
  publishSelectedDelivered,
  stageState,
  subscribeSelectedDelivered,
} from "@/lib/stageState";
import { useDeviceProfile } from "@/lib/useDeviceProfile";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

const AckConvergenceCanvas = dynamic(
  () =>
    import("@/components/three/AckConvergenceCanvas").then(
      (mod) => mod.AckConvergenceCanvas
    ),
  { ssr: false }
);

function StaticDeliveryConvergence({
  outcomes,
  selectedId,
  acked,
  onSelect,
}: {
  outcomes: DeliveredOutcome[];
  selectedId: string;
  acked: boolean;
  onSelect: (id: string) => void;
}) {
  const coords: Record<string, { x: number; y: number }> = {
    "quick-commerce": { x: 145, y: 58 },
    "event-driven": { x: 400, y: 38 },
    "courier-integrations": { x: 655, y: 58 },
    "warehouse-management": { x: 645, y: 185 },
    "backend-infrastructure": { x: 400, y: 208 },
    "data-processing": { x: 155, y: 185 },
  };
  const core = { x: 400, y: 122 };

  return (
    <div className="relative h-full w-full bg-obsidian/70 p-4">
      <svg
        viewBox="0 0 800 245"
        className="h-full w-full"
        role="img"
        aria-label="Delivered outcomes convergence network connecting six architecture outcomes to the central core"
      >
        {outcomes.map((item) => {
          const p = coords[item.id] ?? { x: 400, y: 122 };
          const active = item.id === selectedId;
          return (
            <g key={item.id}>
              <line
                x1={p.x}
                y1={p.y}
                x2={core.x}
                y2={core.y}
                stroke={active || acked ? "#A3E635" : "#334155"}
                strokeWidth={active ? 2.4 : 1.15}
                strokeDasharray={active ? undefined : "4 4"}
                opacity={active ? 0.95 : 0.45}
              />
              <g
                role="button"
                tabIndex={0}
                className="cursor-pointer"
                aria-label={`Inspect ${item.category}`}
                onClick={() => onSelect(item.id)}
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
                  r={active ? 14 : 10}
                  fill="#0A0E17"
                  stroke={active ? "#A3E635" : item.color}
                  strokeWidth={active ? 2.5 : 1.5}
                />
                <text
                  x={p.x}
                  y={p.y + (p.y > core.y ? 26 : -20)}
                  textAnchor="middle"
                  fill={active ? "#F8FAFC" : "#94A3B8"}
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {item.category.toUpperCase()}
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
          stroke={acked ? "#A3E635" : "#22D3EE"}
          strokeWidth={2}
        />
        <text
          x={core.x}
          y={core.y + 4}
          textAnchor="middle"
          fill={acked ? "#A3E635" : "#22D3EE"}
          fontSize="10"
          fontFamily="monospace"
        >
          DELIVERED
        </text>
      </svg>
    </div>
  );
}

export function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { reducedMotion } = useDeviceProfile();

  const [selectedOutcomeId, setSelectedOutcomeId] =
    useState<string>("quick-commerce");
  const [activeCapabilityId, setActiveCapabilityId] = useState<string | null>(
    null
  );

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "acked" | "error">(
    "idle"
  );
  const [statusNote, setStatusNote] = useState("");
  const [copied, setCopied] = useState(false);

  // Sync Stage 06 scroll progress cleanly without pinning
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!sectionRef.current) return;
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 85%",
        end: "bottom 20%",
        scrub: true,
        onUpdate: (self) => {
          stageState.deliveredProgress = self.progress;
        },
      });
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "top+=540 top",
        scrub: true,
        onUpdate: (self) => {
          stageState.deliveredDetailProgress = self.progress;
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Bidirectional 3D <-> DOM outcome selection sync
  useEffect(() => {
    publishSelectedDelivered("quick-commerce");
    const unsub = subscribeSelectedDelivered((id) => {
      if (id) setSelectedOutcomeId(id);
    });
    return () => unsub();
  }, []);

  const selectOutcome = (id: string) => {
    soundEngine.click();
    setSelectedOutcomeId(id);
    publishSelectedDelivered(id);
  };

  const toggleCapability = (capId: string | null) => {
    soundEngine.click();
    setActiveCapabilityId(capId);
    if (capId) {
      const cap = DELIVERED_CONTENT.capabilities.find((c) => c.id === capId);
      if (cap && !cap.outcomeIds.includes(selectedOutcomeId) && cap.outcomeIds[0]) {
        setSelectedOutcomeId(cap.outcomeIds[0]);
        publishSelectedDelivered(cap.outcomeIds[0]);
      }
    }
  };

  const scrollToStage = (id: string) => {
    soundEngine.click();
    if (id === "hero" && window.__lenis) {
      window.__lenis.scrollTo(0);
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    if (window.__lenis) {
      window.__lenis.scrollTo(target, { offset: -16 });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  const activeCapability = useMemo(
    () =>
      activeCapabilityId
        ? DELIVERED_CONTENT.capabilities.find((c) => c.id === activeCapabilityId) ??
          null
        : null,
    [activeCapabilityId]
  );

  const visibleOutcomes = useMemo(() => {
    if (!activeCapability) return DELIVERED_CONTENT.outcomes;
    return DELIVERED_CONTENT.outcomes.filter((o) =>
      activeCapability.outcomeIds.includes(o.id)
    );
  }, [activeCapability]);

  const activeOutcome =
    DELIVERED_CONTENT.outcomes.find((o) => o.id === selectedOutcomeId) ??
    DELIVERED_CONTENT.outcomes[0];

  const openMailtoDraft = (name: string, email: string, message: string) => {
    const subject = encodeURIComponent(
      `Portfolio message from ${name || "Visitor"}`
    );
    const body = encodeURIComponent(
      `${message}\n\nReply to: ${email || "N/A"}`
    );
    const mailtoUrl = `mailto:${CONTACT_CONTENT.email}?subject=${subject}&body=${body}`;
    const anchor = document.createElement("a");
    anchor.href = mailtoUrl;
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    soundEngine.click();
    setStatus("sending");
    setStatusNote("");

    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

    const hasEmailJs =
      serviceId &&
      templateId &&
      publicKey &&
      !serviceId.startsWith("YOUR_") &&
      !templateId.startsWith("YOUR_") &&
      !publicKey.startsWith("YOUR_");

    try {
      if (hasEmailJs) {
        await emailjs.send(
          serviceId,
          templateId,
          {
            from_name: formData.name,
            from_email: formData.email,
            message: formData.message,
            to_email: CONTACT_CONTENT.email,
          },
          publicKey
        );
        setStatusNote("200 OK · Packet delivered directly to Haneet's inbox.");
      } else {
        await new Promise((r) => setTimeout(r, 700));
        openMailtoDraft(formData.name, formData.email, formData.message);
        setStatusNote(
          `200 OK · Packet staged and email client opened for ${CONTACT_CONTENT.email}.`
        );
      }

      soundEngine.ack();
      stageState.contactAcked = true;
      setStatus("acked");
      setFormData({ name: "", email: "", message: "" });
    } catch {
      stageState.contactAcked = false;
      setStatus("error");
      setStatusNote(
        `502 // Delivery failed. Retry or email ${CONTACT_CONTENT.email} directly.`
      );
    }
  };

  const copyEmail = async () => {
    soundEngine.click();
    try {
      await navigator.clipboard.writeText(CONTACT_CONTENT.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const showUnified3D = USE_UNIFIED_STAGE && !reducedMotion;

  return (
    <section
      id="contact"
      ref={sectionRef}
      className={`relative overflow-x-clip border-t border-hairline pt-20 pb-[calc(5.5rem_+_env(safe-area-inset-bottom))] sm:pt-22 sm:pb-24 lg:pb-28 xl:pt-24 ${
        USE_UNIFIED_STAGE ? "bg-transparent" : "bg-obsidian"
      }`}
    >
      {/* Rollback path: legacy per-section AckConvergenceCanvas when unified stage disabled */}
      {!USE_UNIFIED_STAGE && !reducedMotion ? (
        <LazySceneMount className="pointer-events-none absolute inset-0 opacity-60">
          <AckConvergenceCanvas acked={status === "acked"} />
        </LazySceneMount>
      ) : null}

      {/* Vertical contrast scrim so foreground typography remains crisp over 3D */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/55 via-obsidian/35 to-obsidian/75"
      />

      <div className="relative z-content mx-auto max-w-6xl px-5 sm:px-8">
        {/* A. Delivery Overview */}
        <SectionHeading
          stageTag={DELIVERED_CONTENT.stageTag}
          heading={DELIVERED_CONTENT.heading}
          subheading={DELIVERED_CONTENT.subheading}
          telemetryRight={
            status === "acked"
              ? "200 OK · STREAM DELIVERED"
              : "06 DELIVERED · SYSTEM OUTCOMES"
          }
          className="mb-4 pb-3 md:mb-5 md:pb-4"
        />

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border border-hairline bg-obsidian/85 px-4 py-2.5 font-mono text-[11px] text-slate-300">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-lime" aria-hidden="true" />
            <span>{DELIVERED_CONTENT.overviewNote}</span>
          </span>
          <span className="shrink-0 text-cyan">
            {`${DELIVERED_CONTENT.outcomes.length} VERIFIED OUTCOMES`}
          </span>
        </div>

        {/* Spatial Convergence 3D Viewport / Static SVG Fallback */}
        <div className="relative mb-7 h-[210px] w-full overflow-hidden border border-hairline/80 bg-obsidian/15 sm:h-[250px] lg:h-[270px] xl:h-[300px]">
          <div className="pointer-events-none absolute left-4 top-3.5 z-content flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-wider text-slate-200 sm:left-5 sm:top-4 sm:text-xs">
            <span className="h-2 w-2 rounded-full bg-lime shadow-[0_0_8px_#A3E635]" />
            <span>{`DELIVERED // ${activeOutcome.category}`}</span>
          </div>

          <div className="pointer-events-none absolute right-4 top-3.5 z-content hidden font-mono text-[11px] uppercase tracking-wider text-cyan sm:block sm:right-5 sm:top-4">
            {activeOutcome.organization}
          </div>

          {!showUnified3D ? (
            <StaticDeliveryConvergence
              outcomes={DELIVERED_CONTENT.outcomes}
              selectedId={activeOutcome.id}
              acked={status === "acked"}
              onSelect={selectOutcome}
            />
          ) : null}
        </div>

        {/* D. Architecture & Engineering Capabilities Filter */}
        <div id="delivered-capabilities" className="mb-7 scroll-mt-24">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
              <Layers className="h-3.5 w-3.5 text-cyan" aria-hidden="true" />
              <span>{`Architecture & Engineering Capabilities · ${DELIVERED_CONTENT.capabilities.length} Patterns`}</span>
            </div>
            {activeCapability ? (
              <button
                type="button"
                onClick={() => toggleCapability(null)}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-cyan transition hover:text-lime"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Show All Outcomes</span>
              </button>
            ) : null}
          </div>

          <div className="relative min-w-0 max-w-full">
            <div
              role="group"
              aria-label="Filter outcomes by architectural capability"
              className="flex min-w-0 max-w-full flex-nowrap gap-2 overflow-x-auto pb-1 pr-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible sm:pb-0 sm:pr-0"
            >
              <button
                type="button"
                onClick={() => toggleCapability(null)}
                aria-pressed={activeCapabilityId === null}
                className={cn(
                  "inline-flex min-h-[38px] shrink-0 items-center border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan",
                  activeCapabilityId === null
                    ? "border-cyan bg-cyan/15 text-white"
                    : "border-hairline bg-obsidian/85 text-slate-300 hover:border-slate-500 hover:text-white"
                )}
              >
                {`All Capabilities (${DELIVERED_CONTENT.capabilities.length})`}
              </button>
              {DELIVERED_CONTENT.capabilities.map((cap) => {
                const isSelected = activeCapabilityId === cap.id;
                return (
                  <button
                    key={cap.id}
                    type="button"
                    onClick={() => toggleCapability(isSelected ? null : cap.id)}
                    aria-pressed={isSelected}
                    className={cn(
                      "inline-flex min-h-[38px] shrink-0 items-center border px-3 py-1.5 font-mono text-[11px] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan",
                      isSelected
                        ? "border-lime bg-lime/15 text-lime"
                        : "border-hairline bg-obsidian/85 text-slate-300 hover:border-slate-500 hover:text-white"
                    )}
                  >
                    {cap.label}
                  </button>
                );
              })}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-obsidian to-transparent sm:hidden"
            />
          </div>

          {activeCapability ? (
            <p className="mt-2.5 border-l-2 border-lime/60 pl-3 font-mono text-xs text-slate-300">
              {activeCapability.description}
            </p>
          ) : null}
        </div>

        {/* B. Engineering Outcomes */}
        <div id="delivered-outcomes" className="mb-10 scroll-mt-24">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-editorial text-xl font-bold text-white sm:text-2xl">
              Delivered Engineering Outcomes
            </h3>
            <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              {`Showing ${visibleOutcomes.length} of ${DELIVERED_CONTENT.outcomes.length}`}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {visibleOutcomes.map((item) => {
              const isSelected = item.id === activeOutcome.id;
              return (
                <ArchitecturalPanel
                  key={item.id}
                  accent={isSelected ? "lime" : "cyan"}
                  interactive
                  className={cn(
                    "flex flex-col justify-between p-5 backdrop-blur-md transition",
                    isSelected
                      ? "border-lime/50 bg-obsidian/95"
                      : "bg-obsidian/88"
                  )}
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2 border-b border-hairline pb-2.5 font-mono text-[11px] uppercase tracking-wider">
                      <span
                        className={
                          isSelected ? "text-lime" : "text-cyan"
                        }
                      >
                        {item.category}
                      </span>
                      <span className="text-slate-400">{item.organization}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => selectOutcome(item.id)}
                      aria-pressed={isSelected}
                      className="w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                    >
                      <h4 className="font-editorial text-lg font-bold text-white transition-colors hover:text-cyan">
                        {item.projectTitle}
                      </h4>
                    </button>

                    <div className="mt-3 space-y-2 text-xs leading-relaxed text-slate-300">
                      <p>
                        <span className="font-mono uppercase tracking-wider text-slate-400">
                          Problem:{" "}
                        </span>
                        {item.problem}
                      </p>
                      <p>
                        <span className="font-mono uppercase tracking-wider text-cyan">
                          Solution:{" "}
                        </span>
                        {item.solution}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3 border-t border-hairline pt-3">
                    <p className="border-l-2 border-lime/65 pl-2.5 text-xs leading-relaxed text-slate-100">
                      {item.result}
                    </p>

                    <div className="flex flex-wrap gap-1">
                      {item.stack.map((tech) => (
                        <TechChip key={tech} label={tech} />
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => selectOutcome(item.id)}
                        className={cn(
                          "font-mono text-[11px] uppercase tracking-wider transition",
                          isSelected
                            ? "text-lime"
                            : "text-slate-400 hover:text-cyan"
                        )}
                      >
                        {isSelected ? "● Active in 3D" : "Focus Node"}
                      </button>

                      <button
                        type="button"
                        onClick={() => scrollToStage("projects")}
                        className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-cyan transition hover:text-lime"
                      >
                        <span>Stage 05</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </ArchitecturalPanel>
              );
            })}
          </div>
        </div>

        {/* C. Quantified Impact */}
        <div id="delivered-impact" className="mb-10 scroll-mt-24">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-editorial text-xl font-bold text-white sm:text-2xl">
              Quantified Impact
            </h3>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-lime" aria-hidden="true" />
              {"Documented Benchmarks & Resume Records"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DELIVERED_CONTENT.quantifiedImpact.map((metric, idx) => (
              <ArchitecturalPanel
                key={metric.id}
                accent={idx === 0 ? "lime" : "cyan"}
                corners={false}
                className="flex flex-col justify-between p-5"
              >
                <div>
                  <div className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    {metric.value}
                  </div>
                  <div className="mt-1 font-editorial text-sm font-semibold text-slate-100">
                    {metric.label}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {metric.context}
                  </p>
                </div>

                <div className="mt-4 border-t border-hairline pt-2.5 font-mono text-[10px] uppercase tracking-wider text-cyan">
                  {metric.provenance}
                </div>
              </ArchitecturalPanel>
            ))}
          </div>
        </div>

        {/* E. Project Connections */}
        <div id="delivered-connections" className="mb-12 scroll-mt-24">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-cyan" aria-hidden="true" />
              <h3 className="font-editorial text-xl font-bold text-white sm:text-2xl">
                Connected System Topology
              </h3>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              {"Quick Commerce ↔ Shippigo ↔ Atlas ↔ SureReach"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {DELIVERED_CONTENT.connections.map((conn) => (
              <button
                key={conn.id}
                type="button"
                onClick={() => scrollToStage("projects")}
                className="group border border-hairline bg-obsidian/90 p-5 text-left transition hover:border-cyan focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                <div className="mb-2 flex items-center justify-between gap-2 font-mono text-xs">
                  <span className="inline-flex items-center gap-2 font-semibold text-white">
                    <span className="text-lime">{conn.from}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-cyan" aria-hidden="true" />
                    <span className="text-cyan">{conn.to}</span>
                  </span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-slate-400 transition group-hover:text-cyan"
                    aria-hidden="true"
                  />
                </div>
                <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-violet">
                  {conn.protocol}
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  {conn.summary}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* F. Final Engineering Statement & Navigation Actions */}
        <div id="delivered-closing" className="mb-12 scroll-mt-24">
          <ArchitecturalPanel
            accent="lime"
            className="p-6 backdrop-blur-md sm:p-8"
          >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.18em] text-lime">
                {"STAGE 06 // FINAL CONVERGENCE"}
              </div>
              <p className="font-editorial text-xl font-bold leading-snug text-white sm:text-2xl">
                {DELIVERED_CONTENT.closingStatement}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => scrollToStage("projects")}
                className="inline-flex min-h-[44px] items-center gap-2 border border-cyan/60 bg-cyan/10 px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-cyan transition hover:border-lime hover:bg-lime/15 hover:text-lime focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                <span>Explore Services</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => scrollToStage("hero")}
                className="inline-flex min-h-[44px] items-center gap-2 border border-hairline bg-graphite/85 px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-slate-200 transition hover:border-cyan hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                <ArrowUp className="h-3.5 w-3.5 text-lime" aria-hidden="true" />
                <span>Return to Origin</span>
              </button>
            </div>
          </div>
          </ArchitecturalPanel>
        </div>

        {/* Preserved Interactive Dispatch Packet Contact Form & Endpoints */}
        <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-12">
          <ArchitecturalPanel
            className="p-6 sm:p-8 lg:col-span-7"
            accent="cyan"
          >
            <div className="mb-5 flex items-center justify-between border-b border-hairline pb-3 font-mono text-xs text-slate-400">
              <span>{"producer://dispatch-packet"}</span>
              <span
                className={
                  status === "error"
                    ? "text-amber"
                    : status === "acked"
                      ? "text-lime"
                      : "text-cyan"
                }
              >
                {status === "sending"
                  ? "transmitting..."
                  : status === "acked"
                    ? "200 OK"
                    : status === "error"
                      ? "502 ERROR"
                      : "ready"}
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 font-mono text-sm">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block text-xs text-cyan"
                >
                  &gt; name:
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Your name"
                  className="w-full rounded-lg border border-hairline bg-obsidian/90 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-cyan focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1.5 block text-xs text-cyan"
                >
                  &gt; email:
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="you@company.com"
                  className="w-full rounded-lg border border-hairline bg-obsidian/90 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-cyan focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-xs text-cyan"
                >
                  &gt; message:
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={formData.message}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      message: e.target.value,
                    }))
                  }
                  placeholder="Tell me about the system, role, or architecture challenge..."
                  className="w-full resize-none rounded-lg border border-hairline bg-obsidian/90 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-cyan focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <button
                  type="submit"
                  disabled={status === "sending"}
                  data-magnetic="true"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-cyan to-lime px-6 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-obsidian shadow-cyan-glow transition hover:scale-[1.02] disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {status === "sending"
                      ? "Publishing to broker..."
                      : "Emit Event Packet"}
                  </span>
                </button>

                {status === "acked" ? (
                  <span className="text-xs text-lime">{statusNote}</span>
                ) : null}

                {status === "error" ? (
                  <div
                    role="alert"
                    className="flex flex-wrap items-center gap-3 text-xs text-amber"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      {statusNote}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        openMailtoDraft(
                          formData.name,
                          formData.email,
                          formData.message
                        )
                      }
                      className="underline hover:text-cyan"
                    >
                      Open mailto fallback
                    </button>
                  </div>
                ) : null}
              </div>
            </form>
          </ArchitecturalPanel>

          {/* Direct endpoints */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            <ArchitecturalPanel className="p-6" accent="cyan" corners={false}>
              <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                {"ENDPOINT // EMAIL"}
              </div>
              <div className="flex items-center justify-between gap-3">
                <a
                  href={`mailto:${CONTACT_CONTENT.email}`}
                  className="inline-flex items-center gap-2.5 text-base font-medium text-white hover:text-cyan"
                >
                  <Mail className="h-4 w-4 text-cyan" aria-hidden="true" />
                  {CONTACT_CONTENT.email}
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  aria-label="Copy email address"
                  className="min-h-[38px] min-w-[38px] border border-hairline bg-obsidian p-2 text-slate-300 transition hover:border-cyan hover:text-cyan"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
              {copied ? (
                <p className="mt-2 font-mono text-xs text-lime">
                  Copied to clipboard · ACK
                </p>
              ) : null}
            </ArchitecturalPanel>

            <ArchitecturalPanel className="p-6" accent="violet" corners={false}>
              <div className="mb-3 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                {"ENDPOINT // SOCIALS"}
              </div>
              <div className="space-y-3">
                <a
                  href={CONTACT_CONTENT.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between text-sm font-medium text-slate-100 hover:text-cyan"
                >
                  <span>{CONTACT_CONTENT.linkedinDisplay}</span>
                  <ExternalLink className="h-4 w-4 text-slate-400" />
                </a>
                <a
                  href={CONTACT_CONTENT.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between text-sm font-medium text-slate-100 hover:text-cyan"
                >
                  <span>{CONTACT_CONTENT.githubDisplay}</span>
                  <ExternalLink className="h-4 w-4 text-slate-400" />
                </a>
                <a
                  href={SITE_METADATA.resumePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between text-sm font-medium text-slate-100 hover:text-lime"
                >
                  <span>Download Resume (PDF)</span>
                  <ExternalLink className="h-4 w-4 text-slate-400" />
                </a>
              </div>
            </ArchitecturalPanel>

            <ArchitecturalPanel className="p-6" accent="lime" corners={false}>
              <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                {"NODE // LOCATION"}
              </div>
              <div className="flex items-center gap-2 text-base font-medium text-white">
                <MapPin className="h-4 w-4 text-lime" aria-hidden="true" />
                <span>{CONTACT_CONTENT.location}</span>
              </div>
            </ArchitecturalPanel>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-16 border-t border-hairline pt-8">
          <div className="flex flex-col items-center justify-between gap-4 text-center font-mono text-xs text-slate-400 sm:flex-row sm:text-left">
            <span className="inline-flex items-center gap-2 text-slate-200">
              <span className="h-2 w-2 rounded-full bg-lime shadow-[0_0_8px_#A3E635]" />
              {CONTACT_CONTENT.footerAvailability}
            </span>
            <span>
              Press{" "}
              <kbd className="border border-slate-700 px-1.5 py-0.5 text-cyan">
                ~
              </kbd>{" "}
              for CLI · {SITE_METADATA.author}
            </span>
          </div>
        </footer>
      </div>
    </section>
  );
}
