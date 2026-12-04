// MindScope V2.0 — parametric SVG task renderer (Stage 2).
// Draws the figure from SvgParams JSON; the question bank stores parameters,
// never a hand-written SVG string. The four families live in dedicated
// components (MatrixTasks / RotateMirror / CubeNet / PaperFold); every
// figure is wrapped in ZoomableSvg (magnifier with close button + Esc,
// reused by Stage 3 question pages).
//
// Anti-leak rule: a stem figure never draws the transformed result —
// the result is the answer. (Stage 1's `mirror` case drew the mirrored
// figure, which is exactly option B of COG-073; fixed in Stage 2.)
import type { SvgParams } from "@/psychometrics/types";
import CubeNet from "./CubeNet";
import MatrixTasks from "./MatrixTasks";
import PaperFold from "./PaperFold";
import RotateMirror from "./RotateMirror";
import ZoomableSvg from "./ZoomableSvg";

export default function SvgTask({ params, label }: { params: SvgParams; label?: string }) {
  const ariaLabel = label ?? `参数化图形题：${params.type}`;
  let figure: React.ReactNode = null;
  switch (params.type) {
    case "matrix3x3":
    case "sequence":
    case "clock":
    case "grid3x3":
    case "arrows":
      figure = <MatrixTasks params={params} label={ariaLabel} />;
      break;
    case "rotate":
    case "mirror":
    case "mirrorRotate":
    case "compass":
      figure = <RotateMirror params={params} label={ariaLabel} />;
      break;
    case "cubeNet":
    case "cuboidRotate":
    case "cubePair":
    case "solidView":
      figure = <CubeNet params={params} label={ariaLabel} />;
      break;
    case "paperFold":
      figure = <PaperFold params={params} label={ariaLabel} />;
      break;
    default:
      return null;
  }
  if (figure === null) return null;
  return <ZoomableSvg label={ariaLabel}>{figure}</ZoomableSvg>;
}
