"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Lock, X } from "lucide-react";
import { useEffect } from "react";
import { ProjectItem } from "@/content/data";
import { soundEngine } from "@/lib/sound";
import { ArchitectureDiagram } from "./ArchitectureDiagram";
import { TechChip } from "./TechChip";

interface CaseStudyModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function CaseStudyModal({ project, onClose }: CaseStudyModalProps) {
  useEffect(() => {
    if (!project) return;
    window.__lenis?.stop();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        soundEngine.click();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("keydown", handleKey);
      window.__lenis?.start();
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project ? (
        <motion.div
          key="case-study-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={() => {
            soundEngine.click();
            onClose();
          }}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-abyss/80 p-4 backdrop-blur-md sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
        >
          <motion.article
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel relative max-h-[88vh] w-full max-w-4xl overflow-y-auto rounded-3xl p-6 sm:p-8 md:p-10"
          >
            <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="mb-2 flex flex-wrap items-center gap-2 font-mono text-xs text-cyan">
                  <span>{project.partition}</span>
                  <span className="text-slate-600">•</span>
                  <span className="text-lime">{project.statusLabel}</span>
                </div>
                <h3
                  id="case-study-title"
                  className="font-display text-2xl font-bold text-white sm:text-3xl"
                >
                  {project.title}
                </h3>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-300">
                  <span>{project.organization}</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900/80 px-2.5 py-0.5 font-mono text-xs text-slate-300">
                    <Lock className="h-3 w-3 text-amber" aria-hidden="true" />
                    {project.visibility}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.click();
                  onClose();
                }}
                aria-label="Close case study"
                className="rounded-full border border-slate-700 bg-slate-900/90 p-2.5 text-slate-300 transition hover:border-cyan hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-800 bg-slate-950/65 p-5">
                  <div className="mb-2 font-mono text-xs uppercase tracking-wider text-amber">
                    01 // Problem
                  </div>
                  <p className="text-sm leading-relaxed text-slate-200">
                    {project.problem}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-950/65 p-5">
                  <div className="mb-2 font-mono text-xs uppercase tracking-wider text-cyan">
                    02 // What I Built
                  </div>
                  <p className="text-sm leading-relaxed text-slate-200">
                    {project.built}
                  </p>
                </div>
              </div>

              <div>
                <div className="mb-2 font-mono text-xs uppercase tracking-wider text-violet">
                  03 // Event Flow Architecture
                </div>
                <ArchitectureDiagram diagram={project.diagram} />
              </div>

              <div className="rounded-2xl border border-lime/25 bg-lime/5 p-5">
                <div className="mb-1.5 font-mono text-xs uppercase tracking-wider text-lime">
                  04 // Measured Result · ACK
                </div>
                <p className="text-base font-medium text-white">
                  {project.result}
                </p>
              </div>

              <div>
                <div className="mb-3 font-mono text-xs uppercase tracking-wider text-slate-400">
                  05 // Stack
                </div>
                <div className="flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <TechChip key={tech} label={tech} accent="cyan" />
                  ))}
                </div>
              </div>
            </div>
          </motion.article>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
