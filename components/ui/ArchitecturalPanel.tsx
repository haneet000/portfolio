"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ArchitecturalPanelProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  corners?: boolean;
  accent?: "cyan" | "violet" | "lime" | "amber" | "none";
}

const accentTopBorder: Record<
  NonNullable<ArchitecturalPanelProps["accent"]>,
  string
> = {
  cyan: "via-cyan/40",
  violet: "via-violet/40",
  lime: "via-lime/40",
  amber: "via-amber/40",
  none: "via-slate-500/20",
};

export function ArchitecturalPanel({
  children,
  className,
  interactive = false,
  corners = true,
  accent = "cyan",
}: ArchitecturalPanelProps) {
  return (
    <div
      className={cn(
        "arch-panel relative overflow-hidden rounded-arch",
        interactive && "arch-panel-interactive",
        className
      )}
    >
      {/* Subtle top hairline highlight */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent",
          accentTopBorder[accent]
        )}
      />

      {/* Architectural corner brackets */}
      {corners ? (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 h-2.5 w-2.5 border-l border-t border-cyan/35"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 h-2.5 w-2.5 border-r border-t border-slate-500/35"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l border-slate-500/35"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 border-b border-r border-cyan/35"
          />
        </>
      ) : null}

      {children}
    </div>
  );
}
