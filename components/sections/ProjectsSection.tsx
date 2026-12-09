"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Lock } from "lucide-react";
import { useState } from "react";
import { ArchitecturalPanel } from "@/components/ui/ArchitecturalPanel";
import { ArchitectureDiagram } from "@/components/ui/ArchitectureDiagram";
import { CaseStudyModal } from "@/components/ui/CaseStudyModal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TechChip } from "@/components/ui/TechChip";
import { ProjectItem, PROJECTS_CONTENT } from "@/content/data";
import { USE_UNIFIED_STAGE } from "@/lib/featureFlags";
import { soundEngine } from "@/lib/sound";
import { useDeviceProfile } from "@/lib/useDeviceProfile";
import { cn } from "@/lib/utils";

function ProjectMonolithCard({
  project,
  onSelect,
}: {
  project: ProjectItem;
  onSelect: (p: ProjectItem) => void;
}) {
  const { isMobile, reducedMotion } = useDeviceProfile();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isMobile || reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 5, ry: px * 5 });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45 }}
      className={cn(project.featured ? "lg:col-span-2" : "lg:col-span-3")}
    >
      <button
        type="button"
        onClick={() => {
          soundEngine.click();
          onSelect(project);
        }}
        onMouseEnter={() => {
          setHovered(true);
          soundEngine.hover();
        }}
        onMouseLeave={() => {
          setHovered(false);
          setTilt({ rx: 0, ry: 0 });
        }}
        onMouseMove={handleMouseMove}
        style={{
          transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
        className="group block h-full w-full text-left transition-transform duration-200 ease-out"
      >
        <ArchitecturalPanel
          interactive
          accent={project.featured ? "cyan" : "violet"}
          className={cn(
            "flex h-full flex-col justify-between p-6 sm:p-7",
            project.featured ? "min-h-[395px]" : "min-h-[295px]"
          )}
        >
          {/* Subtle top-right rim light on hover */}
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-cyan/12 blur-2xl opacity-0 transition-opacity duration-500",
              hovered && "opacity-100"
            )}
          />

          <div className="relative z-content">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3 font-mono text-[11px] uppercase tracking-wider">
              <span className="text-cyan">{project.partition}</span>
              <span className="inline-flex items-center gap-1 text-slate-400">
                <Lock className="h-3 w-3 text-amber" aria-hidden="true" />
                {project.visibility}
              </span>
            </div>

            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  {project.organization}
                </span>
                <h3 className="mt-1 font-editorial text-xl font-bold text-white transition-colors group-hover:text-cyan sm:text-2xl">
                  {project.title}
                </h3>
              </div>

              <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-slate-700/80 bg-obsidian text-slate-300 transition group-hover:border-cyan group-hover:bg-cyan group-hover:text-obsidian">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {project.summary}
            </p>

            <div
              className={cn(
                "mt-5 transition-opacity duration-300",
                project.featured
                  ? "opacity-95"
                  : hovered
                    ? "opacity-100"
                    : "opacity-80"
              )}
            >
              <ArchitectureDiagram diagram={project.diagram} compact />
            </div>
          </div>

          <div className="relative z-content mt-5 space-y-3 border-t border-hairline pt-4">
            <p className="font-mono text-xs text-lime">
              ACK → {project.result}
            </p>

            <div className="flex flex-wrap gap-1.5">
              {project.techStack.map((tech) => (
                <TechChip key={tech} label={tech} />
              ))}
            </div>
          </div>
        </ArchitecturalPanel>
      </button>
    </motion.div>
  );
}

export function ProjectsSection() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  const featured = PROJECTS_CONTENT.items.filter((p) => p.featured);
  const secondary = PROJECTS_CONTENT.items.filter((p) => !p.featured);

  return (
    <section
      id="projects"
      className={`relative border-t border-hairline py-section ${
        USE_UNIFIED_STAGE ? "bg-transparent" : "bg-obsidian"
      }`}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          stageTag={PROJECTS_CONTENT.stageTag}
          heading={PROJECTS_CONTENT.heading}
          subheading={PROJECTS_CONTENT.subheading}
          telemetryRight="3 featured monoliths · 2 platform services"
        />

        {/* Featured 1-3 */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-6">
          {featured.map((project) => (
            <ProjectMonolithCard
              key={project.id}
              project={project}
              onSelect={setSelectedProject}
            />
          ))}
        </div>

        {/* Secondary 4-5 */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-6">
          {secondary.map((project) => (
            <ProjectMonolithCard
              key={project.id}
              project={project}
              onSelect={setSelectedProject}
            />
          ))}
        </div>
      </div>

      <CaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
