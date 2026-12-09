"use client";

import { soundEngine } from "@/lib/sound";
import { cn } from "@/lib/utils";

interface TechChipProps {
  label: string;
  accent?: "cyan" | "violet" | "lime" | "amber" | "slate";
  active?: boolean;
  onClick?: () => void;
  className?: string;
}

const accentStyles: Record<NonNullable<TechChipProps["accent"]>, string> = {
  cyan: "border-cyan/25 bg-cyan/5 text-cyan hover:border-cyan/60 hover:bg-cyan/15",
  violet:
    "border-violet/30 bg-violet/10 text-purple-200 hover:border-violet/60 hover:bg-violet/20",
  lime: "border-lime/25 bg-lime/10 text-lime hover:border-lime/60 hover:bg-lime/20",
  amber:
    "border-amber/25 bg-amber/10 text-amber hover:border-amber/60 hover:bg-amber/20",
  slate:
    "border-slate-700/80 bg-slate-900/70 text-slate-200 hover:border-cyan/45 hover:text-cyan",
};

export function TechChip({
  label,
  accent = "slate",
  active = false,
  onClick,
  className,
}: TechChipProps) {
  const baseClass = cn(
    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs transition-all duration-200",
    accentStyles[accent],
    active && "border-cyan bg-cyan/20 text-white shadow-cyan-glow",
    onClick && "cursor-pointer",
    className
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={() => {
          soundEngine.click();
          onClick();
        }}
        className={baseClass}
      >
        {label}
      </button>
    );
  }

  return <span className={baseClass}>{label}</span>;
}
