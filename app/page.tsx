"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { FloatingNav } from "@/components/ui/FloatingNav";
import { LoaderOverlay } from "@/components/ui/LoaderOverlay";
import { TerminalEasterEgg } from "@/components/ui/TerminalEasterEgg";
import { USE_UNIFIED_STAGE } from "@/lib/featureFlags";
import { stageState } from "@/lib/stageState";
import { useDeviceProfile } from "@/lib/useDeviceProfile";

gsap.registerPlugin(ScrollTrigger);

const StageCanvas = dynamic(
  () =>
    import("@/components/three/StageCanvas").then((mod) => mod.StageCanvas),
  { ssr: false }
);

export default function PortfolioPage() {
  const [booted, setBooted] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const { reducedMotion } = useDeviceProfile();

  const handleLoaderComplete = useCallback(() => {
    setBooted(true);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      const onScroll = () => {
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        stageState.scrollProgress = Math.min(
          1,
          Math.max(0, window.scrollY / maxScroll)
        );
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    }

    const ctx = gsap.context(() => {
      if (!mainRef.current) return;
      ScrollTrigger.create({
        trigger: mainRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          stageState.scrollProgress = self.progress;
        },
      });
    }, mainRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div className="relative min-h-screen bg-obsidian text-slate-100">
      {/* Persistent Unified WebGL Stage (gated by USE_UNIFIED_STAGE for rollback) */}
      {USE_UNIFIED_STAGE ? <StageCanvas /> : null}

      {/* Subtle animated film grain overlay */}
      <div
        aria-hidden="true"
        className="noise-overlay pointer-events-none fixed inset-0 z-grain"
      />

      <LoaderOverlay onComplete={handleLoaderComplete} />
      <CustomCursor />
      <FloatingNav onOpenTerminal={() => setTerminalOpen(true)} />
      <TerminalEasterEgg
        open={terminalOpen}
        onClose={() => setTerminalOpen(false)}
        onToggle={() => setTerminalOpen((prev) => !prev)}
      />

      <main ref={mainRef} id="main-content" className="relative">
        <HeroSection booted={booted} />
        <div className="relative z-content">
          <AboutSection />
          <SkillsSection />
          <ExperienceSection />
          <ProjectsSection />
          <ContactSection />
        </div>
      </main>
    </div>
  );
}
