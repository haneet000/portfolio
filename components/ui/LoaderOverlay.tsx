"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { LOADER_CONTENT } from "@/content/data";
import { useDeviceProfile } from "@/lib/useDeviceProfile";

interface LoaderOverlayProps {
  onComplete: () => void;
}

export function LoaderOverlay({ onComplete }: LoaderOverlayProps) {
  const { reducedMotion } = useDeviceProfile();
  const [visibleLines, setVisibleLines] = useState(1);
  const [progress, setProgress] = useState(18);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setVisibleLines(LOADER_CONTENT.lines.length);
      setProgress(100);
      const t = window.setTimeout(() => {
        setDone(true);
        onComplete();
      }, 220);
      return () => window.clearTimeout(t);
    }

    const t1 = window.setTimeout(() => {
      setVisibleLines(2);
      setProgress(58);
    }, 340);

    const t2 = window.setTimeout(() => {
      setVisibleLines(3);
      setProgress(92);
    }, 740);

    const t3 = window.setTimeout(() => {
      setProgress(100);
    }, 1020);

    const t4 = window.setTimeout(() => {
      setDone(true);
      onComplete();
    }, 1350);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [onComplete, reducedMotion]);

  const handleSkip = () => {
    setDone(true);
    onComplete();
  };

  return (
    <AnimatePresence>
      {!done ? (
        <motion.div
          key="broker-loader"
          initial={{ opacity: 1, scale: 1 }}
          exit={{
            opacity: 0,
            scale: reducedMotion ? 1 : 1.08,
            filter: reducedMotion ? "none" : "blur(8px)",
          }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-abyss px-6"
          aria-live="polite"
          aria-label="Initializing portfolio stream"
        >
          <div className="glass-panel w-full max-w-lg rounded-2xl p-6 sm:p-8">
            <div className="mb-5 flex items-center justify-between font-mono text-xs text-slate-400">
              <span>{LOADER_CONTENT.clusterLabel}</span>
              <button
                type="button"
                onClick={handleSkip}
                className="rounded border border-slate-700 px-2 py-0.5 text-[11px] text-slate-300 transition hover:border-cyan hover:text-cyan"
              >
                skip
              </button>
            </div>

            <div className="space-y-2.5 font-mono text-sm">
              {LOADER_CONTENT.lines.slice(0, visibleLines).map((line, idx) => (
                <motion.div
                  key={line}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center gap-2 text-slate-100"
                >
                  <span
                    className={
                      idx === visibleLines - 1 ? "text-cyan" : "text-lime"
                    }
                  >
                    {line}
                  </span>
                  {idx === visibleLines - 1 && progress < 100 ? (
                    <span className="inline-block h-4 w-2 animate-blink bg-cyan" />
                  ) : null}
                </motion.div>
              ))}
            </div>

            <div className="mt-6">
              <div className="mb-1.5 flex justify-between font-mono text-[11px] text-slate-400">
                <span>STREAM_SYNC</span>
                <span>{progress}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-cyan via-violet to-lime"
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                />
              </div>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
