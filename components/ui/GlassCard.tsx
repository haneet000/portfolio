"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hoverable?: boolean;
  accent?: "cyan" | "violet" | "lime" | "amber" | "none";
}

const accentBorders: Record<NonNullable<GlassCardProps["accent"]>, string> = {
  cyan: "hover:border-cyan/45",
  violet: "hover:border-violet/45",
  lime: "hover:border-lime/45",
  amber: "hover:border-amber/45",
  none: "",
};

export function GlassCard({
  children,
  className,
  hoverable = true,
  accent = "cyan",
}: GlassCardProps) {
  return (
    <div
      className={cn(
        "glass-panel relative overflow-hidden rounded-2xl",
        hoverable && "glass-panel-hover",
        hoverable && accentBorders[accent],
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />
      {children}
    </div>
  );
}
