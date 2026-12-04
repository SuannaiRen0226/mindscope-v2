// MindScope V2.0 — cube nets / solids figures.
// One of the four parametric SVG task families (Stage 2): the cube-net
// family also covers the cuboid-rotation, cube-pair and solid-view items.
import type { SvgParams } from "@/psychometrics/types";

const BLUE = "#2f6db3";
const INK = "#14273d";
const WARN = "#a86a12";

export default function CubeNet({ params, label }: { params: SvgParams; label?: string }) {
  const common = { role: "img" as const, "aria-label": label ?? `参数化图形题：${params.type}` };
  switch (params.type) {
    case "cubeNet": {
      const labels = (params.labels as Record<string, string>) ?? {};
      const rightLabel = typeof params.rightLabel === "string" ? params.rightLabel : "";
      const cell = (x: number, y: number, key: string, fill = "none") => (
        <g key={key}>
          <rect x={x} y={y} width={40} height={40} fill={fill} stroke={INK} strokeWidth={1.5} />
          {labels[key] && <text x={x + 20} y={y + 25} textAnchor="middle" fontSize={13} fill={INK}>{labels[key]}</text>}
        </g>
      );
      return (
        <svg viewBox="0 0 220 140" width="100%" {...common}>
          {cell(80, 50, "center", "#dce9f6")}
          {cell(80, 10, "up")}
          {cell(80, 90, "down")}
          {cell(40, 50, "left")}
          {cell(120, 50, "right")}
          {cell(160, 50, "farRight")}
          {rightLabel !== "" && <text x={140} y={75} textAnchor="middle" fontSize={11} fill={INK}>{rightLabel}</text>}
          {Object.keys(labels).length === 0 && rightLabel === "" && (
            <text x={110} y={132} textAnchor="middle" fontSize={10} fill={INK} opacity={0.6}>
              展开图示意（未标注数字）
            </text>
          )}
        </svg>
      );
    }
    case "cuboidRotate":
      return (
        <svg viewBox="0 0 220 90" width="100%" {...common}>
          <polygon points="20,30 160,30 180,50 40,50" fill="#dce9f6" stroke={INK} strokeWidth={1.5} />
          <polygon points="40,50 180,50 180,70 40,70" fill="none" stroke={INK} strokeWidth={1.5} />
          <line x1={20} y1={30} x2={160} y2={30} stroke={WARN} strokeWidth={3} />
          <text x={90} y={86} textAnchor="middle" fontSize={11} fill={INK}>绕最长边（橙色轴）旋转一周</text>
        </svg>
      );
    case "cubePair": {
      // Two identical cubes joined face to face; the shared face is dashed
      // (it disappears from the surface — the question's point).
      const cube = (ox: number) => (
        <g key={ox}>
          <rect x={ox} y={20} width={60} height={60} fill="#dce9f6" stroke={INK} strokeWidth={1.5} />
          <polygon points={`${ox},20 ${ox + 16},6 ${ox + 76},6 ${ox + 60},20`} fill="none" stroke={INK} strokeWidth={1.5} />
          <polygon points={`${ox + 60},20 ${ox + 76},6 ${ox + 76},66 ${ox + 60},80`} fill="none" stroke={INK} strokeWidth={1.5} />
        </g>
      );
      return (
        <svg viewBox="0 0 200 100" width="100%" {...common}>
          {cube(10)}
          {cube(70)}
          <line x1={70} y1={20} x2={70} y2={80} stroke={WARN} strokeWidth={2} strokeDasharray="4 3" />
          <text x={100} y={95} textAnchor="middle" fontSize={10} fill={INK}>两个相同小正方体面对面拼合（虚线为接触面）</text>
        </svg>
      );
    }
    case "solidView": {
      // A cylinder drawn from the side only. The asked-for view (top) is
      // never drawn — it is the answer.
      const solid = typeof params.solid === "string" ? params.solid : "cylinder";
      if (solid !== "cylinder") return null;
      return (
        <svg viewBox="0 0 160 110" width="100%" {...common}>
          <ellipse cx={80} cy={22} rx={42} ry={10} fill="#dce9f6" stroke={INK} strokeWidth={1.5} />
          <line x1={38} y1={22} x2={38} y2={82} stroke={INK} strokeWidth={1.5} />
          <line x1={122} y1={22} x2={122} y2={82} stroke={INK} strokeWidth={1.5} />
          <path d="M 38 82 A 42 10 0 0 0 122 82" fill="none" stroke={INK} strokeWidth={1.5} />
          <text x={80} y={102} textAnchor="middle" fontSize={10} fill={INK}>直立的圆柱体（侧面示意）</text>
        </svg>
      );
    }
    default:
      return null;
  }
}
