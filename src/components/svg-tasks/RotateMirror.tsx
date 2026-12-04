// MindScope V2.0 — plane rotation / mirror / compass figures.
// One of the four parametric SVG task families (Stage 2).
//
// Anti-leak rule: a stem figure NEVER draws the transformed result —
// the result is the answer. Stage 1's `mirror` case drew the mirrored
// figure, which is exactly option B of COG-073; it now draws the ORIGINAL
// figure with the mirror axis marked instead.
import type { SvgParams } from "@/psychometrics/types";
import { applyTurn, bearingAfterTurns, compassLabel, type TurnStep } from "./geometry";

const BLUE = "#2f6db3";
const INK = "#14273d";
const WARN = "#a86a12";

/** The original triangle-dot figure: right triangle (right angle top-left)
 *  in a 64x64 box at (8,8), orange dot at the right middle. */
function OriginalTriangleDot() {
  return (
    <>
      <polygon points="8,8 72,8 8,72" fill={BLUE} opacity={0.85} />
      <circle cx={54} cy={40} r={5} fill={WARN} />
    </>
  );
}

function RotationArc({ angle, direction }: { angle: number; direction: string }) {
  const label = `${direction === "ccw" ? "逆时针" : "顺时针"}旋转 ${angle}°`;
  return (
    <g>
      <path d="M 84 22 A 26 26 0 0 1 84 58" fill="none" stroke={WARN} strokeWidth={2} strokeDasharray="4 3" />
      <polygon points="84,58 78,50 90,50" fill={WARN} />
      <text x={88} y={44} fontSize={10} fill={INK}>{label}</text>
    </g>
  );
}

export default function RotateMirror({ params, label }: { params: SvgParams; label?: string }) {
  const common = { role: "img" as const, "aria-label": label ?? `参数化图形题：${params.type}` };
  switch (params.type) {
    case "rotate": {
      const angle = typeof params.angle === "number" ? params.angle : 90;
      const direction = typeof params.direction === "string" ? params.direction : "cw";
      return (
        <svg viewBox="0 0 200 80" width="100%" {...common}>
          <rect x={8} y={8} width={64} height={64} fill="none" stroke={INK} opacity={0.4} />
          <OriginalTriangleDot />
          <RotationArc angle={angle} direction={direction} />
          <text x={8} y={78} fontSize={9} fill={INK} opacity={0.6}>原图（旋转前）</text>
        </svg>
      );
    }
    case "mirror": {
      const axis = typeof params.axis === "string" ? params.axis : "vertical";
      return (
        <svg viewBox="0 0 120 80" width="100%" {...common}>
          <rect x={8} y={8} width={64} height={64} fill="none" stroke={INK} opacity={0.4} />
          <OriginalTriangleDot />
          {axis === "vertical" ? (
            <line x1={80} y1={8} x2={80} y2={72} stroke={WARN} strokeWidth={1.5} strokeDasharray="4 3" />
          ) : (
            <line x1={8} y1={80} x2={72} y2={80} stroke={WARN} strokeWidth={1.5} strokeDasharray="4 3" />
          )}
          <text x={84} y={30} fontSize={10} fill={INK}>镜像轴</text>
          <text x={8} y={78} fontSize={9} fill={INK} opacity={0.6}>原图（镜像前）</text>
        </svg>
      );
    }
    case "mirrorRotate": {
      const mirror = typeof params.mirror === "string" ? params.mirror : "vertical";
      const rotate = typeof params.rotate === "number" ? params.rotate : 90;
      return (
        <svg viewBox="0 0 200 80" width="100%" {...common}>
          <rect x={8} y={8} width={64} height={64} fill="none" stroke={INK} opacity={0.4} />
          <OriginalTriangleDot />
          <text x={80} y={30} fontSize={11} fill={INK}>{mirror === "vertical" ? "左右镜像 →" : "上下翻转 →"}</text>
          <text x={80} y={48} fontSize={11} fill={INK}>再顺时针旋转 {rotate}°</text>
          <text x={8} y={78} fontSize={9} fill={INK} opacity={0.6}>原图（变换前）</text>
        </svg>
      );
    }
    case "compass": {
      // Start arrow only; the final bearing is the answer and is never drawn.
      const start = typeof params.startBearing === "number" ? params.startBearing : 0;
      const turns = (params.turns as TurnStep[]) ?? [];
      const cx = 70;
      const cy = 70;
      const r = 48;
      const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
      const point = (deg: number, dist: number) => ({
        x: cx + Math.cos(rad(deg)) * dist,
        y: cy + Math.sin(rad(deg)) * dist,
      });
      const startPt = point(start, r - 8);
      // One dashed arc per turn, from the bearing before to the bearing after.
      // One dashed arc per turn, drawn along the actual turn direction.
      // Bearing increases clockwise on screen, so a positive (clockwise)
      // turn uses sweep-flag 1.
      const turnDelta = (t: TurnStep): number => {
        switch (t.kind) {
          case "left":
            return -90;
          case "right":
            return 90;
          case "back":
            return 180;
          case "cw":
            return t.deg;
          case "ccw":
            return -t.deg;
        }
      };
      let bearing = start;
      const arcs = turns.map((t, i) => {
        const from = bearing;
        const delta = turnDelta(t);
        bearing = applyTurn(bearing, t);
        const a = point(from, r + 10);
        const b = point(bearing, r + 10);
        return {
          key: i,
          d: `M ${a.x} ${a.y} A ${r + 10} ${r + 10} 0 ${Math.abs(delta) > 180 ? 1 : 0} ${delta > 0 ? 1 : 0} ${b.x} ${b.y}`,
        };
      });
      const finalBearing = bearingAfterTurns(start, turns);
      void finalBearing; // computed for tests; never rendered (it is the answer)
      return (
        <svg viewBox="0 0 200 140" width="100%" {...common}>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={INK} strokeWidth={1.5} />
          {(["N", "E", "S", "W"] as const).map((d, i) => {
            const p = point(i * 90, r + 14);
            return (
              <text key={d} x={p.x} y={p.y + 4} textAnchor="middle" fontSize={11} fill={INK}>{d}</text>
            );
          })}
          {arcs.map((a) => (
            <path key={a.key} d={a.d} fill="none" stroke={WARN} strokeWidth={1.5} strokeDasharray="4 3" />
          ))}
          <line x1={cx} y1={cy} x2={startPt.x} y2={startPt.y} stroke={BLUE} strokeWidth={2.5} />
          <polygon
            points={`${startPt.x},${startPt.y} ${point(start + 150, 10).x},${point(start + 150, 10).y} ${point(start - 150, 10).x},${point(start - 150, 10).y}`}
            fill={BLUE}
          />
          <circle cx={cx} cy={cy} r={3} fill={INK} />
          <text x={cx} y={132} textAnchor="middle" fontSize={10} fill={INK}>
            起初朝向：{compassLabel(start)}（蓝色箭头）
          </text>
        </svg>
      );
    }
    default:
      return null;
  }
}
