"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  stageTag: string;
  heading: string;
  subheading?: string;
  telemetryRight?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  stageTag,
  heading,
  subheading,
  telemetryRight,
  align = "left",
  className,
}: SectionHeadingProps) {
  const isCentered = align === "center";

  return (
    <motion.header
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "mb-10 border-b border-hairline pb-7 md:mb-14 md:pb-8",
        isCentered ? "mx-auto max-w-3xl text-center" : "w-full",
        className
      )}
    >
      <div
        className={cn(
          "mb-4 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.18em]",
          isCentered && "justify-center"
        )}
      >
        <span className="inline-flex items-center gap-2.5 text-cyan">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan shadow-[0_0_8px_#22D3EE]" />
          {stageTag}
        </span>
        {telemetryRight ? (
          <span className="hidden text-slate-400 sm:inline">{telemetryRight}</span>
        ) : null}
      </div>

      <h2
        className={cn(
          "font-editorial text-3xl font-bold tracking-[-0.025em] text-slate-50 sm:text-4xl md:text-5xl",
          !isCentered && "max-w-3xl"
        )}
      >
        {heading}
      </h2>

      {subheading ? (
        <p
          className={cn(
            "mt-4 text-base leading-relaxed text-slate-300 md:text-lg",
            isCentered ? "mx-auto max-w-2xl" : "max-w-2xl"
          )}
        >
          {subheading}
        </p>
      ) : null}
    </motion.header>
  );
}
