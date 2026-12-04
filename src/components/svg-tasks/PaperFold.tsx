// MindScope V2.0 — paper-fold-and-punch figures.
// One of the four parametric SVG task families (Stage 2). Hole positions
// are computed by unfolding the punch across the fold lines
// (see ./geometry.ts), not hard-coded per question.
import type { SvgParams } from "@/psychometrics/types";
import { paperFoldHoles, type FoldDirection, type PunchSpec } from "./geometry";

const INK = "#14273d";

export default function PaperFold({ params, label }: { params: SvgParams; label?: string }) {
  const common = { role: "img" as const, "aria-label": label ?? `参数化图形题：${params.type}` };
  if (params.type !== "paperFold") return null;

  const folds = (params.folds as FoldDirection[]) ?? [];
  const punch = (params.punch as PunchSpec) ?? { x: "center", y: "center" };
  const holes = paperFoldHoles(folds, punch);

  // Legacy fallback: Stage 1 items that only carry `cells` (grid size)
  // keep the old behaviour (one hole per cell centre).
  const cells = typeof params.cells === "number" ? params.cells : 0;
  const legacyHoles =
    folds.length === 0 && cells > 0
      ? Array.from({ length: cells * cells }, (_, i) => ({
          x: (Math.floor(i / cells) + 0.5) / cells,
          y: ((i % cells) + 0.5) / cells,
        }))
      : [];
  const shown = holes.length > 0 ? holes : legacyHoles;

  const S = 140;
  const M = 10;
  const W = S - 2 * M;
  return (
    <svg viewBox={`0 0 ${S} ${S}`} width="100%" {...common}>
      <rect x={M} y={M} width={W} height={W} fill="none" stroke={INK} strokeWidth={1.5} />
      {folds.includes("vertical") && (
        <line x1={S / 2} y1={M} x2={S / 2} y2={S - M} stroke={INK} strokeDasharray="4 3" opacity={0.5} />
      )}
      {folds.includes("horizontal") && (
        <line x1={M} y1={S / 2} x2={S - M} y2={S / 2} stroke={INK} strokeDasharray="4 3" opacity={0.5} />
      )}
      {shown.map((h, i) => (
        <circle key={i} cx={M + h.x * W} cy={M + h.y * W} r={5} fill={INK} />
      ))}
      <text x={M} y={S - 2} fontSize={9} fill={INK} opacity={0.6}>
        展开后：{shown.length} 个孔
      </text>
    </svg>
  );
}
