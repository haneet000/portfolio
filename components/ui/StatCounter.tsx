"use client";

import { StatItem } from "@/content/data";

interface StatCounterProps {
  stat: StatItem;
  index: number;
}

export function StatCounter({ stat, index }: StatCounterProps) {
  const accentColor =
    index === 3 ? "text-amber" : index % 2 === 0 ? "text-cyan" : "text-lime";

  return (
    <div className="group flex items-baseline justify-between gap-4 border-b border-hairline py-4 first:border-t">
      <div className="min-w-0">
        <div className="mb-1 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
          <span className={accentColor}>{stat.partition}</span>
          <span>·</span>
          <span>{stat.label}</span>
        </div>
        {stat.context ? (
          <p className="font-mono text-xs text-slate-400">{stat.context}</p>
        ) : null}
      </div>

      <div className="shrink-0 font-display text-xl font-bold tracking-tight text-white transition-colors group-hover:text-cyan sm:text-2xl">
        {stat.value}
      </div>
    </div>
  );
}
