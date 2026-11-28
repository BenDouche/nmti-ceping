import { DIMENSIONS } from "@/data/dimensions";
import type { DimensionScores } from "@/lib/quiz/types";

const SIZE = 340;
const CX = SIZE / 2;
const CY = SIZE / 2;
const R = 108;

type Pt = [number, number];

function vertex(index: number, count: number, ratio: number): Pt {
  const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
  return [CX + Math.cos(angle) * R * ratio, CY + Math.sin(angle) * R * ratio];
}

function ringPoints(count: number, ratio: number): string {
  return Array.from({ length: count }, (_, i) => vertex(i, count, ratio).join(",")).join(
    " ",
  );
}

export function RadarChart({ scores }: { scores: DimensionScores }) {
  const count = DIMENSIONS.length;
  const rings = [0.25, 0.5, 0.75, 1];
  const dataPoints = DIMENSIONS.map((dim, i) =>
    vertex(i, count, (scores[dim.id] - 1) / 4),
  );

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className="h-auto w-full max-w-sm"
      role="img"
      aria-label="15 维牛马雷达图"
    >
      {rings.map((ratio) => (
        <polygon
          key={ratio}
          points={ringPoints(count, ratio)}
          fill="none"
          stroke="#0B0B0B"
          strokeOpacity={0.15}
          strokeWidth={1}
        />
      ))}
      {Array.from({ length: count }, (_, i) => {
        const [x, y] = vertex(i, count, 1);
        return (
          <line
            key={i}
            x1={CX}
            y1={CY}
            x2={x}
            y2={y}
            stroke="#0B0B0B"
            strokeOpacity={0.12}
            strokeWidth={1}
          />
        );
      })}
      <polygon
        points={dataPoints.map((p) => p.join(",")).join(" ")}
        fill="#FF5C00"
        fillOpacity={0.28}
        stroke="#0B0B0B"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {dataPoints.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={2.5} fill="#0B0B0B" />
      ))}
      {DIMENSIONS.map((dim, i) => {
        const [x, y] = vertex(i, count, 1.2);
        const anchor = x > CX + 4 ? "start" : x < CX - 4 ? "end" : "middle";
        return (
          <text
            key={dim.id}
            x={x}
            y={y}
            fontSize={9}
            fontWeight={700}
            fill="#6B4B2A"
            textAnchor={anchor}
            dominantBaseline="middle"
          >
            {dim.name}
          </text>
        );
      })}
    </svg>
  );
}