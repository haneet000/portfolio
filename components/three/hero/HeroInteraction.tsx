"use client";

import { useEffect, useRef, useState } from "react";
import { soundEngine } from "@/lib/sound";
import { stageState } from "@/lib/stageState";
import { useDeviceProfile } from "@/lib/useDeviceProfile";
import { cn } from "@/lib/utils";

export function HeroInteraction() {
  const { reducedMotion } = useDeviceProfile();
  const [holding, setHolding] = useState(false);
  const barRef = useRef<HTMLSpanElement>(null);
  const holdTargetRef = useRef(false);
  const delayTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const target = holdTargetRef.current && !reducedMotion ? 1 : 0;

      if (target !== stageState.holdIntensity) {
        const rate = Math.min(
          1,
          dt * (target > stageState.holdIntensity ? 3.2 : 2.2)
        );
        stageState.holdIntensity += (target - stageState.holdIntensity) * rate;
        if (Math.abs(stageState.holdIntensity) < 0.005 && target === 0) {
          stageState.holdIntensity = 0;
        }
        if (barRef.current) {
          barRef.current.style.width = `${Math.round(stageState.holdIntensity * 100)}%`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;

    const startHold = () => {
      holdTargetRef.current = true;
      setHolding(true);
    };

    const stopHold = () => {
      if (delayTimerRef.current) {
        window.clearTimeout(delayTimerRef.current);
        delayTimerRef.current = null;
      }
      holdTargetRef.current = false;
      setHolding(false);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const heroEl = document.getElementById("hero");
      const target = e.target as HTMLElement | null;
      if (!heroEl || !target || !heroEl.contains(target)) return;
      if (target.closest('a, button, input, textarea, [role="button"]')) return;

      delayTimerRef.current = window.setTimeout(() => {
        startHold();
        soundEngine.hover();
      }, 95);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      const target = e.target as HTMLElement | null;
      if (
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.closest("button, a")
      ) {
        return;
      }
      if (stageState.activeStage === "hero") {
        e.preventDefault();
        if (!holdTargetRef.current) {
          startHold();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") stopHold();
    };

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", stopHold);
    window.addEventListener("pointercancel", stopHold);
    window.addEventListener("blur", stopHold);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    return () => {
      stopHold();
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", stopHold);
      window.removeEventListener("pointercancel", stopHold);
      window.removeEventListener("blur", stopHold);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <button
      type="button"
      onPointerDown={() => {
        holdTargetRef.current = true;
        setHolding(true);
        soundEngine.hover();
      }}
      onPointerUp={() => {
        holdTargetRef.current = false;
        setHolding(false);
      }}
      onPointerLeave={() => {
        holdTargetRef.current = false;
        setHolding(false);
      }}
      onPointerCancel={() => {
        holdTargetRef.current = false;
        setHolding(false);
      }}
      data-magnetic="true"
      aria-label="Press and hold to overclock Obsidian Core"
      className={cn(
        "group inline-flex select-none items-center gap-3 border px-3.5 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] backdrop-blur-md transition-colors touch-none",
        holding
          ? "border-lime/70 bg-obsidian/90 text-lime"
          : "border-hairline bg-obsidian/85 text-slate-200 hover:border-cyan/55 hover:text-cyan"
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full transition-colors",
          holding
            ? "bg-lime shadow-[0_0_10px_#A3E635]"
            : "bg-cyan shadow-[0_0_8px_#22D3EE]"
        )}
      />
      <span>{holding ? "OVERCLOCKING" : "HOLD TO OVERCLOCK"}</span>
      <span className="inline-block h-1.5 w-14 overflow-hidden border border-slate-700/70 bg-slate-900">
        <span
          ref={barRef}
          style={{ width: "0%" }}
          className="block h-full bg-gradient-to-r from-cyan to-lime"
        />
      </span>
    </button>
  );
}
