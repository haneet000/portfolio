"use client";

import { useEffect, useRef, useState } from "react";
import { useDeviceProfile } from "@/lib/useDeviceProfile";

export function CustomCursor() {
  const { isMobile, isTouch, reducedMotion } = useDeviceProfile();
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isMobile || isTouch || reducedMotion) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) setVisible(true);
    };

    const onLeave = () => setVisible(false);

    const animate = () => {
      const target = document.elementFromPoint(mouseX, mouseY) as HTMLElement | null;
      const interactive = target?.closest(
        'a, button, [role="button"], [data-magnetic="true"]'
      ) as HTMLElement | null;

      let destX = mouseX;
      let destY = mouseY;
      let snapScale = 1;

      if (interactive) {
        const rect = interactive.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        destX = mouseX + (cx - mouseX) * 0.28;
        destY = mouseY + (cy - mouseY) * 0.28;
        snapScale = 1.45;
      }

      const dx = destX - ringX;
      const dy = destY - ringY;
      ringX += dx * 0.2;
      ringY += dy * 0.2;

      const speed = Math.min(Math.hypot(dx, dy) * 0.025, 0.35);
      const angle = Math.atan2(dy, dx) * (180 / Math.PI);

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) rotate(${angle}deg) scale(${snapScale + speed}, ${Math.max(0.75, snapScale - speed * 0.5)})`;
        ringRef.current.style.borderColor = interactive
          ? "rgba(163, 230, 53, 0.85)"
          : "rgba(34, 211, 238, 0.65)";
      }

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }

      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(rafId);
    };
  }, [isMobile, isTouch, reducedMotion, visible]);

  if (isMobile || isTouch || reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[110] transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        ref={ringRef}
        className="fixed left-0 top-0 h-8 w-8 rounded-full border border-cyan/70 shadow-[0_0_14px_rgba(34,211,238,0.28)] transition-[border-color] duration-150"
      />
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-cyan"
      />
    </div>
  );
}
