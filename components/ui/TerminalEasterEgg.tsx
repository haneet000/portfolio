"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  CONTACT_CONTENT,
  PROJECTS_CONTENT,
  SITE_METADATA,
  SKILLS_CONTENT,
} from "@/content/data";
import { soundEngine } from "@/lib/sound";

interface TerminalEasterEggProps {
  open: boolean;
  onClose: () => void;
  onToggle: () => void;
}

interface LogEntry {
  id: number;
  command?: string;
  output: string[];
  tone?: "cyan" | "lime" | "slate";
}

const INITIAL_LOGS: LogEntry[] = [
  {
    id: 1,
    output: [
      "event-stream shell v1.0 — connected to broker",
      "Type `help` or run: whoami | skills | projects | contact | resume | clear | exit",
    ],
    tone: "cyan",
  },
];

export function TerminalEasterEgg({
  open,
  onClose,
  onToggle,
}: TerminalEasterEggProps) {
  const [logs, setLogs] = useState<LogEntry[]>(INITIAL_LOGS);
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if ((e.key === "~" || e.key === "`") && !isInput) {
        e.preventDefault();
        soundEngine.click();
        onToggle();
      } else if (e.key === "Escape" && open) {
        soundEngine.click();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, onToggle, open]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const runCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    soundEngine.click();

    if (cmd === "clear") {
      setLogs(INITIAL_LOGS);
      return;
    }

    if (cmd === "exit" || cmd === "quit") {
      onClose();
      return;
    }

    let output: string[] = [];
    let tone: LogEntry["tone"] = "slate";

    switch (cmd) {
      case "help":
        output = [
          "Available commands:",
          "  whoami   — engineer profile & current role",
          "  skills   — topic categories & core stack",
          "  projects — production services summary",
          "  contact  — email, LinkedIn, location",
          "  resume   — open resume PDF",
          "  clear    — reset terminal buffer",
          "  exit     — close shell",
        ];
        tone = "cyan";
        break;
      case "whoami":
        output = [
          `${SITE_METADATA.author} — ${SITE_METADATA.jobTitle}`,
          "Currently @ Emiza Supply Chain Services · Mumbai",
          "3.5+ years building Python/FastAPI, Java/Spring Boot, Kafka & RabbitMQ systems.",
        ];
        tone = "lime";
        break;
      case "skills":
        output = SKILLS_CONTENT.categories.map(
          (cat) =>
            `${cat.topic.padEnd(20)} => ${cat.items.map((i) => i.name).join(", ")}`
        );
        tone = "cyan";
        break;
      case "projects":
        output = PROJECTS_CONTENT.items.map(
          (p, i) => `[${i + 1}] ${p.title} (${p.organization}) — ${p.result}`
        );
        tone = "slate";
        break;
      case "contact":
        output = [
          `email:    ${CONTACT_CONTENT.email}`,
          `linkedin: ${CONTACT_CONTENT.linkedinDisplay}`,
          `location: ${CONTACT_CONTENT.location}`,
          `status:   ${CONTACT_CONTENT.footerAvailability}`,
        ];
        tone = "lime";
        break;
      case "resume":
        window.open(SITE_METADATA.resumePath, "_blank", "noopener,noreferrer");
        output = [`200 OK — opening ${SITE_METADATA.resumePath}`];
        tone = "lime";
        break;
      default:
        output = [
          `command not found: ${cmd}. Try: whoami, skills, projects, contact, resume`,
        ];
        tone = "slate";
    }

    setLogs((prev) => [
      ...prev,
      { id: Date.now(), command: raw, output, tone },
    ]);
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-abyss/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Interactive developer terminal"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel w-full max-w-2xl overflow-hidden rounded-2xl border border-cyan/35"
          >
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/90 px-4 py-3 font-mono text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-lime" />
                <span>haneet@broker-cli:~</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close terminal"
                className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              ref={scrollRef}
              className="max-h-80 space-y-3 overflow-y-auto bg-[#060911] p-4 font-mono text-xs sm:text-sm"
            >
              {logs.map((entry) => (
                <div key={entry.id} className="space-y-1">
                  {entry.command ? (
                    <div className="text-slate-200">
                      <span className="text-cyan">$ </span>
                      {entry.command}
                    </div>
                  ) : null}
                  {entry.output.map((line, i) => (
                    <div
                      key={i}
                      className={
                        entry.tone === "lime"
                          ? "text-lime"
                          : entry.tone === "cyan"
                            ? "text-cyan"
                            : "text-slate-300"
                      }
                    >
                      {line}
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                runCommand(input);
                setInput("");
              }}
              className="flex items-center gap-2 border-t border-slate-800 bg-slate-950/95 px-4 py-3 font-mono text-sm"
            >
              <span className="text-cyan">$</span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="type a command (whoami, skills, projects, contact, resume)"
                className="w-full bg-transparent text-slate-100 placeholder:text-slate-500 focus:outline-none"
                aria-label="Terminal command input"
              />
            </form>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
