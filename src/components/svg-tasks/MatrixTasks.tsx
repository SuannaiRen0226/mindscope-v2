// MindScope V2.0 — 3x3 matrix / grid / sequence / clock / arrows figures.
// One of the four parametric SVG task families (Stage 2). Pure rendering
// from SvgParams JSON; no per-question hand-written SVG.
import type { SvgParams } from "@/psychometrics/types";
import { arrowAngle } from "./geometry";

const BLUE = "#2f6db3";
const INK = "#14273d";

function Shape({ shape, x, y, size, filled }: { shape: string; x: number; y: number; size: number; filled: boolean }) {
  const fill = filled ? INK : "none";
  if (shape === "circle") return <circle cx={x} cy={y} r={size / 2} fill={filled ? BLUE : "none"} stroke={INK} strokeWidth={2} />;
  if (shape === "triangle")
    return <polygon points={`${x},${y - size / 2} ${x - size / 2},${y + size / 2} ${x + size / 2},${y + size / 2}`} fill={fill} stroke={INK} strokeWidth={2} />;
  if (shape === "square") return <rect x={x - size / 2} y={y - size / 2} width={size} height={size} fill={fill} stroke={INK} strokeWidth={2} />;
  return null;
}

function parseCell(cell: string): { shape: string; filled: boolean } {
  const [shape, style] = cell.split(":");
  return { shape, filled: style === "solid" };
}

export default function MatrixTasks({ params, label }: { params: SvgParams; label?: string }) {
  const common = { role: "img" as const, "aria-label": label ?? `参数化图形题：${params.type}` };
  switch (params.type) {
    case "matrix3x3": {
      const cells = params.cells as string[][];
      return (
        <svg viewBox="0 0 204 204" width="100%" {...common}>
          {cells.flatMap((row, r) =>
            row.map((cell, c) => {
              const x = 4 + c * 68;
              const y = 4 + r * 68;
              if (cell === "?")
                return (
                  <g key={`${r}-${c}`}>
                    <rect x={x} y={y} width={60} height={60} fill="none" stroke={INK} strokeDasharray="5 4" />
                    <text x={x + 30} y={y + 40} textAnchor="middle" fontSize={26} fill={INK}>?</text>
                  </g>
                );
              const { shape, filled } = parseCell(cell);
              return (
                <g key={`${r}-${c}`}>
                  <rect x={x} y={y} width={60} height={60} fill="none" stroke={INK} opacity={0.4} />
                  <Shape shape={shape} x={x + 30} y={y + 30} size={30} filled={filled} />
                </g>
              );
            }),
          )}
        </svg>
      );
    }
    case "sequence": {
      const items = params.items as string[];
      return (
        <svg viewBox={`0 0 ${items.length * 44} 60`} width="100%" {...common}>
          {items.map((it, i) => {
            const x = 22 + i * 44;
            if (it === "?")
              return <text key={i} x={x} y={38} textAnchor="middle" fontSize={24} fill={INK}>?</text>;
            return <Shape key={i} shape={it} x={x} y={30} size={26} filled={false} />;
          })}
        </svg>
      );
    }
    case "clock": {
      const positions = params.positions as number[];
      return (
        <svg viewBox={`0 0 ${positions.length * 64} 70`} width="100%" {...common}>
          {positions.map((p, i) => {
            const cx = 32 + i * 64;
            const angle = ((p % 12) / 12) * Math.PI * 2;
            const hx = cx + Math.sin(angle) * 20;
            const hy = 35 - Math.cos(angle) * 20;
            return (
              <g key={i}>
                <circle cx={cx} cy={35} r={26} fill="none" stroke={INK} strokeWidth={1.5} />
                <line x1={cx} y1={35} x2={hx} y2={hy} stroke={INK} strokeWidth={2.5} />
                <circle cx={cx} cy={35} r={2.5} fill={INK} />
              </g>
            );
          })}
        </svg>
      );
    }
    case "grid3x3": {
      const cells = params.cells as (number | string)[][];
      return (
        <svg viewBox="0 0 204 204" width="100%" {...common}>
          {cells.flatMap((row, r) =>
            row.map((v, c) => (
              <g key={`${r}-${c}`}>
                <rect x={4 + c * 68} y={4 + r * 68} width={60} height={60} fill="none" stroke={INK} opacity={0.4} />
                <text x={34 + c * 68} y={44 + r * 68} textAnchor="middle" fontSize={24} fill={INK}>{v}</text>
              </g>
            )),
          )}
        </svg>
      );
    }
    case "arrows": {
      const dirs = params.dirs as string[];
      return (
        <svg viewBox={`0 0 ${dirs.length * 44} 60`} width="100%" {...common}>
          {dirs.map((d, i) => {
            const x = 22 + i * 44;
            if (d === "?")
              return <text key={i} x={x} y={38} textAnchor="middle" fontSize={24} fill={INK}>?</text>;
            const angle = arrowAngle(d) ?? 0;
            return (
              <g key={i} transform={`rotate(${angle} ${x} 30)`}>
                <line x1={x} y1={44} x2={x} y2={18} stroke={INK} strokeWidth={2.5} />
                <polygon points={`${x},12 ${x - 6},24 ${x + 6},24`} fill={INK} />
              </g>
            );
          })}
        </svg>
      );
    }
    default:
      return null;
  }
}
