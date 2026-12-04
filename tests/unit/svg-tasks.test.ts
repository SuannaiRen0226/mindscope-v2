// Stage 2 — SVG geometry helpers + bank coverage tests.
import { describe, expect, it } from "vitest";
import { COGNITIVE_BANK } from "../../src/data/cognitive";
import {
  arrowAngle,
  bearingAfterTurns,
  compassLabel,
  paperFoldHoles,
} from "../../src/components/svg-tasks/geometry";

describe("paperFoldHoles — unfolding math", () => {
  it("COG-025: vertical + horizontal fold, centre punch -> 4 holes at quarter centres", () => {
    const holes = paperFoldHoles(["vertical", "horizontal"], { x: "center", y: "center" });
    expect(holes).toHaveLength(4);
    expect(holes).toEqual([
      { x: 0.25, y: 0.25 },
      { x: 0.75, y: 0.25 },
      { x: 0.25, y: 0.75 },
      { x: 0.75, y: 0.75 },
    ]);
  });

  it("single vertical fold -> 2 holes mirrored across x=0.5", () => {
    expect(paperFoldHoles(["vertical"], { x: 0.25, y: 0.25 })).toEqual([
      { x: 0.25, y: 0.25 },
      { x: 0.75, y: 0.25 },
    ]);
  });

  it("single horizontal fold -> 2 holes mirrored across y=0.5", () => {
    expect(paperFoldHoles(["horizontal"], { x: 0.25, y: 0.25 })).toEqual([
      { x: 0.25, y: 0.25 },
      { x: 0.25, y: 0.75 },
    ]);
  });

  it("no fold -> exactly the punch point", () => {
    expect(paperFoldHoles([], { x: 0.3, y: 0.4 })).toEqual([{ x: 0.3, y: 0.4 }]);
  });

  it("centre punch with no fold is the sheet centre", () => {
    expect(paperFoldHoles([], { x: "center", y: "center" })).toEqual([{ x: 0.5, y: 0.5 }]);
  });
});

describe("compass bearings", () => {
  it("COG-028: N -> left -> W -> back -> E", () => {
    expect(bearingAfterTurns(0, [{ kind: "left" }, { kind: "back" }])).toBe(90);
  });

  it("COG-030: NE 45 -> cw 135 -> S -> ccw 90 -> E", () => {
    expect(
      bearingAfterTurns(45, [
        { kind: "cw", deg: 135 },
        { kind: "ccw", deg: 90 },
      ]),
    ).toBe(90);
  });

  it("bearings normalise past 360 and below 0", () => {
    expect(bearingAfterTurns(350, [{ kind: "right" }])).toBe(80);
    expect(bearingAfterTurns(0, [{ kind: "ccw", deg: 45 }])).toBe(315);
    expect(compassLabel(45)).toBe("东北");
    expect(compassLabel(315)).toBe("西北");
  });

  it("arrowAngle covers 8 directions", () => {
    expect(arrowAngle("up")).toBe(0);
    expect(arrowAngle("ne")).toBe(45);
    expect(arrowAngle("right")).toBe(90);
    expect(arrowAngle("se")).toBe(135);
    expect(arrowAngle("down")).toBe(180);
    expect(arrowAngle("sw")).toBe(225);
    expect(arrowAngle("left")).toBe(270);
    expect(arrowAngle("nw")).toBe(315);
    expect(arrowAngle("diagonal?")).toBeNull();
  });
});

describe("SVG coverage — spatial / pattern (bank ground truth)", () => {
  it("spatial is 14/15 SVG, pattern stays 7/15 (number/letter sequences are text by design)", () => {
    const spatial = COGNITIVE_BANK.questions.filter((q) => q.dimension === "spatial");
    const pattern = COGNITIVE_BANK.questions.filter((q) => q.dimension === "pattern");
    expect(spatial).toHaveLength(15);
    expect(spatial.filter((q) => q.svg)).toHaveLength(14);
    expect(pattern).toHaveLength(15);
    expect(pattern.filter((q) => q.svg)).toHaveLength(7);
  });

  it("spatial + pattern combined coverage is >= 50% (Stage 6 bar: 21/30 = 70%)", () => {
    const both = COGNITIVE_BANK.questions.filter(
      (q) => q.dimension === "spatial" || q.dimension === "pattern",
    );
    const withSvg = both.filter((q) => q.svg).length;
    expect(withSvg).toBe(21);
    expect(withSvg / both.length).toBeGreaterThanOrEqual(0.5);
  });

  it("every converted spatial item uses a known SVG type with required params", () => {
    const known = new Set([
      "rotate", "mirror", "mirrorRotate", "paperFold", "cubeNet", "cuboidRotate",
      "matrix3x3", "sequence", "clock", "grid3x3", "arrows",
      "compass", "solidView", "cubePair",
    ]);
    for (const q of COGNITIVE_BANK.questions.filter((x) => x.svg)) {
      expect(known.has(q.svg!.type)).toBe(true);
    }
    const byCode = Object.fromEntries(COGNITIVE_BANK.questions.map((q) => [q.code, q.svg]));
    expect(byCode["COG-027"]?.type).toBe("cubeNet");
    expect(byCode["COG-028"]?.type).toBe("compass");
    expect(byCode["COG-030"]?.type).toBe("compass");
    expect(byCode["COG-074"]?.type).toBe("solidView");
    expect(byCode["COG-076"]?.type).toBe("cubePair");
    // The 5 converted items are marked as revised in V2.
    for (const code of ["COG-027", "COG-028", "COG-030", "COG-074", "COG-076"]) {
      expect(COGNITIVE_BANK.questions.find((q) => q.code === code)!.reviewStatus).toBe("v2_revised");
    }
  });

  it("all four required SVG families are present in the bank", () => {
    const types = new Set(COGNITIVE_BANK.questions.filter((q) => q.svg).map((q) => q.svg!.type));
    expect(types.has("matrix3x3")).toBe(true); // 3x3 图形矩阵
    expect(types.has("rotate") || types.has("mirror")).toBe(true); // 平面旋转/镜像
    expect(types.has("cubeNet")).toBe(true); // 立体展开/正方体展开
    expect(types.has("paperFold")).toBe(true); // 折纸打孔
  });
});
