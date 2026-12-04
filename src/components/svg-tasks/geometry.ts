// MindScope V2.0 — pure geometry helpers for the parametric SVG tasks.
// Pure TS (zero React / DOM / DB) so the math is unit-testable in node.
// The React components in this folder render from these results; they
// never hard-code a figure per question.

export type FoldDirection = "vertical" | "horizontal";

export interface PunchSpec {
  /** Position inside the FOLDED stack, in unit-sheet coordinates (0-1).
   *  "center" means the centre of the folded piece. After a vertical +
   *  horizontal fold the stack occupies the top-left quarter [0, 0.5]^2,
   *  so "center" resolves to (0.25, 0.25). */
  x: number | "center";
  y: number | "center";
}

/**
 * Unfolded hole positions for a paper-fold-and-punch task.
 * Folds mirror the punch across the fold lines: "vertical" mirrors across
 * x = 0.5 (left half folded over the right), "horizontal" across y = 0.5.
 * Returns unit-square points, deduplicated and sorted.
 */
export function paperFoldHoles(
  folds: FoldDirection[],
  punch: PunchSpec,
): { x: number; y: number }[] {
  // The folded stack sits in the top-left corner; each folded axis halves
  // that axis (extent 0.5), an unfolded axis stays 1. The punch "center"
  // is the centre of the folded piece on each axis.
  const resolve = (v: number | "center", folded: boolean): number => {
    if (v !== "center") return v;
    return folded ? 0.25 : 0.5;
  };
  const px = resolve(punch.x, folds.includes("vertical"));
  const py = resolve(punch.y, folds.includes("horizontal"));
  let points = [{ x: px, y: py }];
  for (const fold of folds) {
    const mirrored = points.map((p) =>
      fold === "vertical" ? { x: 1 - p.x, y: p.y } : { x: p.x, y: 1 - p.y },
    );
    points = [...points, ...mirrored];
  }
  const seen = new Set<string>();
  return points
    .filter((p) => {
      const k = `${p.x.toFixed(6)},${p.y.toFixed(6)}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .sort((a, b) => a.y - b.y || a.x - b.x);
}

export type TurnStep =
  | { kind: "left" | "right" | "back" }
  | { kind: "cw" | "ccw"; deg: number };

/** Bearings in degrees clockwise from north (0 = N, 90 = E). */
export function normalizeBearing(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

/** Bearing after one turn step. left = -90, right = +90, back = 180. */
export function applyTurn(bearing: number, step: TurnStep): number {
  switch (step.kind) {
    case "left":
      return normalizeBearing(bearing - 90);
    case "right":
      return normalizeBearing(bearing + 90);
    case "back":
      return normalizeBearing(bearing + 180);
    case "cw":
      return normalizeBearing(bearing + step.deg);
    case "ccw":
      return normalizeBearing(bearing - step.deg);
  }
}

/** Bearing after a sequence of turn steps. */
export function bearingAfterTurns(startBearing: number, turns: TurnStep[]): number {
  return turns.reduce((b, t) => applyTurn(b, t), normalizeBearing(startBearing));
}

/** Compass point label for a multiple-of-45° bearing. */
export function compassLabel(deg: number): string {
  const labels = ["北", "东北", "东", "东南", "南", "西南", "西", "西北"];
  return labels[Math.round(normalizeBearing(deg) / 45) % 8];
}

/** Arrow direction (8-way) to clockwise-from-up degrees. */
export function arrowAngle(dir: string): number | null {
  const map: Record<string, number> = {
    up: 0,
    ne: 45,
    right: 90,
    se: 135,
    down: 180,
    sw: 225,
    left: 270,
    nw: 315,
  };
  return map[dir] ?? null;
}
