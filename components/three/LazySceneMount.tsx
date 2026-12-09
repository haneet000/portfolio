"use client";

import { ReactNode, useEffect, useRef, useState } from "react";

interface LazySceneMountProps {
  children: ReactNode;
  className?: string;
  rootMargin?: string;
}

export function LazySceneMount({
  children,
  className,
  rootMargin = "350px 0px",
}: LazySceneMountProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setMounted(entry.isIntersecting);
        }
      },
      { rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  return (
    <div ref={containerRef} className={className} aria-hidden="true">
      {mounted ? children : null}
    </div>
  );
}
