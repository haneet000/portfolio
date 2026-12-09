"use client";

import { useId } from "react";
import { DiagramNode, ProjectItem } from "@/content/data";
import { cn } from "@/lib/utils";

interface ArchitectureDiagramProps {
  diagram: ProjectItem["diagram"];
  compact?: boolean;
  className?: string;
}

const ACCENT_HEX: Record<NonNullable<DiagramNode["accent"]>, string> = {
  cyan: "#22D3EE",
  violet: "#8B5CF6",
  lime: "#A3E635",
  amber: "#F59E0B",
};

interface PositionedNode extends DiagramNode {
  x: number;
  y: number;
}

function layoutNodes(diagram: ProjectItem["diagram"]): {
  nodes: PositionedNode[];
  width: number;
  height: number;
} {
  const width = 760;
  const height = diagram.mode === "merge" || diagram.mode === "router" ? 210 : 140;

  if (diagram.mode === "merge") {
    const map: Record<string, { x: number; y: number }> = {
      shippigo: { x: 120, y: 52 },
      rider: { x: 120, y: 158 },
      kafka: { x: 390, y: 105 },
      atlas: { x: 640, y: 105 },
    };
    return {
      width,
      height,
      nodes: diagram.nodes.map((node, i) => ({
        ...node,
        x: map[node.id]?.x ?? 120 + i * 180,
        y: map[node.id]?.y ?? 105,
      })),
    };
  }

  if (diagram.mode === "router") {
    const map: Record<string, { x: number; y: number }> = {
      query: { x: 95, y: 105 },
      router: { x: 280, y: 105 },
      rag: { x: 475, y: 52 },
      sql: { x: 475, y: 158 },
      gemini: { x: 660, y: 105 },
    };
    return {
      width,
      height,
      nodes: diagram.nodes.map((node, i) => ({
        ...node,
        x: map[node.id]?.x ?? 100 + i * 145,
        y: map[node.id]?.y ?? 105,
      })),
    };
  }

  const count = Math.max(diagram.nodes.length, 1);
  const padX = 82;
  const span = width - padX * 2;
  return {
    width,
    height,
    nodes: diagram.nodes.map((node, i) => ({
      ...node,
      x: count === 1 ? width / 2 : padX + (span * i) / (count - 1),
      y: height / 2,
    })),
  };
}

export function ArchitectureDiagram({
  diagram,
  compact = false,
  className,
}: ArchitectureDiagramProps) {
  const uid = useId().replace(/:/g, "");
  const { nodes, width, height } = layoutNodes(diagram);
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const boxWidth = compact ? 106 : 114;
  const boxHeight = compact ? 48 : 54;

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-xl border border-slate-800/80 bg-[#070B14]/90",
        compact ? "p-2" : "p-4",
        className
      )}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label="System event architecture diagram"
      >
        <defs>
          <filter id={`glow-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Connection paths + animated event packets */}
        {diagram.edges.map((edge, idx) => {
          const from = nodeMap.get(edge.from);
          const to = nodeMap.get(edge.to);
          if (!from || !to) return null;

          const startX = from.x + boxWidth / 2 - 4;
          const startY = from.y;
          const endX = to.x - boxWidth / 2 + 4;
          const endY = to.y;
          const midX = (startX + endX) / 2;
          const pathId = `edge-${uid}-${idx}`;
          const pathD =
            Math.abs(startY - endY) < 2
              ? `M ${startX} ${startY} L ${endX} ${endY}`
              : `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`;

          const strokeColor = ACCENT_HEX[to.accent ?? "cyan"];

          return (
            <g key={pathId}>
              <path
                id={pathId}
                d={pathD}
                fill="none"
                stroke="rgba(148, 163, 184, 0.28)"
                strokeWidth={1.75}
                strokeDasharray="4 4"
              />
              <circle
                r={compact ? 3 : 3.6}
                fill={strokeColor}
                filter={`url(#glow-${uid})`}
              >
                <animateMotion
                  dur={`${1.6 + (idx % 3) * 0.35}s`}
                  begin={`${idx * 0.25}s`}
                  repeatCount="indefinite"
                  path={pathD}
                />
              </circle>
            </g>
          );
        })}

        {/* Service / Broker nodes */}
        {nodes.map((node) => {
          const accent = ACCENT_HEX[node.accent ?? "cyan"];
          return (
            <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
              <rect
                x={-boxWidth / 2}
                y={-boxHeight / 2}
                width={boxWidth}
                height={boxHeight}
                rx={10}
                fill="rgba(11, 16, 29, 0.94)"
                stroke={accent}
                strokeOpacity={0.55}
                strokeWidth={1.2}
              />
              <circle
                cx={-boxWidth / 2 + 10}
                cy={-boxHeight / 2 + 11}
                r={2.5}
                fill={accent}
              />
              <text
                x={0}
                y={node.sublabel ? -3 : 4}
                textAnchor="middle"
                fill="#F8FAFC"
                fontSize={compact ? 11 : 11.5}
                fontWeight="600"
                fontFamily="var(--font-space-grotesk), sans-serif"
              >
                {node.label}
              </text>
              {node.sublabel ? (
                <text
                  x={0}
                  y={14}
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize={9}
                  fontFamily="var(--font-jetbrains-mono), monospace"
                >
                  {node.sublabel}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
