"use client";

import { useCallback, useEffect, useId, useState, type ReactNode } from "react";
import { Clock, EyeOff, Maximize2, X } from "lucide-react";
import type { CognitiveStimulusData } from "@/types/assessment";
import { cn } from "@/lib/utils";

type CellSpec = NonNullable<CognitiveStimulusData["cells"]>[number];
type OptionVisualSpec = NonNullable<CognitiveStimulusData["optionVisuals"]>[string];

function renderSingleShape(
  shape: string,
  fill: "solid" | "outline" | "striped" = "outline",
  patternId: string,
  cx: number,
  cy: number,
  r: number,
  rotation = 0,
  mirrored = false
) {
  const fillAttr =
    fill === "solid"
      ? "#0F172A"
      : fill === "striped"
        ? `url(#${patternId})`
        : "#FFFFFF";
  const strokeAttr = "#0F172A";
  const strokeWidth = 2.6;

  const transform = `translate(${cx}, ${cy}) rotate(${rotation}) scale(${mirrored ? -1 : 1}, 1) translate(${-cx}, ${-cy})`;

  // 非对称几何字符模板 (L / F / Z / P / T) 专用于旋转与镜像判别
  if (shape === "L") {
    return (
      <g transform={transform}>
        <path
          d={`M ${cx - r * 0.55} ${cy - r * 0.85} L ${cx - r * 0.15} ${cy - r * 0.85} L ${cx - r * 0.15} ${cy + r * 0.45} L ${cx + r * 0.7} ${cy + r * 0.45} L ${cx + r * 0.7} ${cy + r * 0.85} L ${cx - r * 0.55} ${cy + r * 0.85} Z`}
          fill="#1E3A5F"
          stroke="#0F172A"
          strokeWidth={1.8}
        />
        <circle cx={cx + r * 0.52} cy={cy + r * 0.65} r={r * 0.12} fill="#FFFFFF" />
      </g>
    );
  }
  if (shape === "F") {
    return (
      <g transform={transform}>
        <path
          d={`M ${cx - r * 0.55} ${cy - r * 0.85} L ${cx + r * 0.65} ${cy - r * 0.85} L ${cx + r * 0.65} ${cy - r * 0.48} L ${cx - r * 0.15} ${cy - r * 0.48} L ${cx - r * 0.15} ${cy - r * 0.1} L ${cx + r * 0.45} ${cy - r * 0.1} L ${cx + r * 0.45} ${cy + r * 0.25} L ${cx - r * 0.15} ${cy + r * 0.25} L ${cx - r * 0.15} ${cy + r * 0.85} L ${cx - r * 0.55} ${cy + r * 0.85} Z`}
          fill="#1E3A5F"
          stroke="#0F172A"
          strokeWidth={1.8}
        />
      </g>
    );
  }
  if (shape === "P") {
    return (
      <g transform={transform}>
        <path
          d={`M ${cx - r * 0.52} ${cy - r * 0.85} L ${cx + r * 0.28} ${cy - r * 0.85} A ${r * 0.48} ${r * 0.48} 0 0 1 ${cx + r * 0.28} ${cy + r * 0.12} L ${cx - r * 0.12} ${cy + r * 0.12} L ${cx - r * 0.12} ${cy + r * 0.85} L ${cx - r * 0.52} ${cy + r * 0.85} Z M ${cx - r * 0.12} ${cy - r * 0.52} L ${cx - r * 0.12} ${cy - r * 0.2} L ${cx + r * 0.22} ${cy - r * 0.2} A ${r * 0.16} ${r * 0.16} 0 0 0 ${cx + r * 0.22} ${cy - r * 0.52} Z`}
          fillRule="evenodd"
          fill="#1E3A5F"
          stroke="#0F172A"
          strokeWidth={1.8}
        />
      </g>
    );
  }
  if (shape === "Z") {
    return (
      <g transform={transform}>
        <path
          d={`M ${cx - r * 0.7} ${cy - r * 0.75} L ${cx + r * 0.7} ${cy - r * 0.75} L ${cx + r * 0.7} ${cy - r * 0.4} L ${cx - r * 0.2} ${cy + r * 0.4} L ${cx + r * 0.7} ${cy + r * 0.4} L ${cx + r * 0.7} ${cy + r * 0.75} L ${cx - r * 0.7} ${cy + r * 0.75} L ${cx - r * 0.7} ${cy + r * 0.4} L ${cx + r * 0.2} ${cy - r * 0.4} L ${cx - r * 0.7} ${cy - r * 0.4} Z`}
          fill="#1E3A5F"
          stroke="#0F172A"
          strokeWidth={1.8}
        />
      </g>
    );
  }
  if (shape === "T") {
    return (
      <g transform={transform}>
        <path
          d={`M ${cx - r * 0.75} ${cy - r * 0.8} L ${cx + r * 0.75} ${cy - r * 0.8} L ${cx + r * 0.75} ${cy - r * 0.42} L ${cx + r * 0.2} ${cy - r * 0.42} L ${cx + r * 0.2} ${cy + r * 0.8} L ${cx - r * 0.2} ${cy + r * 0.8} L ${cx - r * 0.2} ${cy - r * 0.42} L ${cx - r * 0.75} ${cy - r * 0.42} Z`}
          fill="#1E3A5F"
          stroke="#0F172A"
          strokeWidth={1.8}
        />
      </g>
    );
  }

  switch (shape) {
    case "circle":
      return (
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill={fillAttr}
          stroke={strokeAttr}
          strokeWidth={strokeWidth}
          transform={transform}
        />
      );
    case "ring":
      return (
        <g transform={transform}>
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={strokeAttr}
            strokeWidth={strokeWidth + 1.5}
          />
          <circle cx={cx} cy={cy} r={r * 0.42} fill="#0F172A" />
        </g>
      );
    case "square":
      return (
        <rect
          x={cx - r}
          y={cy - r}
          width={r * 2}
          height={r * 2}
          rx={2}
          fill={fillAttr}
          stroke={strokeAttr}
          strokeWidth={strokeWidth}
          transform={transform}
        />
      );
    case "triangle":
      return (
        <polygon
          points={`${cx},${cy - r} ${cx + r * 0.92},${cy + r * 0.82} ${cx - r * 0.92},${cy + r * 0.82}`}
          fill={fillAttr}
          stroke={strokeAttr}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
          transform={transform}
        />
      );
    case "diamond":
      return (
        <polygon
          points={`${cx},${cy - r} ${cx + r * 0.88},${cy} ${cx},${cy + r} ${cx - r * 0.88},${cy}`}
          fill={fillAttr}
          stroke={strokeAttr}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
          transform={transform}
        />
      );
    case "cross":
      return (
        <path
          d={`M ${cx - r * 0.35} ${cy - r} H ${cx + r * 0.35} V ${cy - r * 0.35} H ${cx + r} V ${cy + r * 0.35} H ${cx + r * 0.35} V ${cy + r} H ${cx - r * 0.35} V ${cy + r * 0.35} H ${cx - r} V ${cy - r * 0.35} H ${cx - r * 0.35} Z`}
          fill={fillAttr}
          stroke={strokeAttr}
          strokeWidth={strokeWidth}
          transform={transform}
        />
      );
    default:
      return null;
  }
}

export function VisualCellSvg({
  cell,
  className,
}: {
  cell: CellSpec | OptionVisualSpec;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const patternId = `stripe_${uid}`;

  if (cell.shape === "blank") {
    return (
      <div
        className={cn(
          "flex aspect-square items-center justify-center rounded-lg border-2 border-dashed border-mist-500 bg-mist-100 text-2xl font-bold text-navy-700",
          className
        )}
      >
        ?
      </div>
    );
  }

  const count = cell.count ?? 1;
  const sizeScale = cell.size === "sm" ? 0.72 : cell.size === "lg" ? 1.15 : 0.92;
  const baseRadius = (count > 1 ? 12 : 24) * sizeScale;

  const positions: Array<[number, number]> =
    count === 1
      ? [[50, 50]]
      : count === 2
        ? [
            [33, 50],
            [67, 50],
          ]
        : [
            [50, 30],
            [31, 66],
            [69, 66],
          ];

  return (
    <svg
      viewBox="0 0 100 100"
      className={cn("h-full w-full select-none", className)}
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={patternId}
          width="8"
          height="8"
          patternTransform="rotate(45 0 0)"
          patternUnits="userSpaceOnUse"
        >
          <rect width="8" height="8" fill="#FFFFFF" />
          <line x1="0" y1="0" x2="0" y2="8" stroke="#1E3A5F" strokeWidth="3.2" />
        </pattern>
      </defs>
      {positions.map(([cx, cy], idx) => (
        <g key={idx}>
          {renderSingleShape(
            cell.shape || "circle",
            cell.fill || "outline",
            patternId,
            cx,
            cy,
            baseRadius,
            cell.rotation ?? 0,
            "mirrored" in cell ? Boolean(cell.mirrored) : false
          )}
        </g>
      ))}
    </svg>
  );
}

interface VisualStimulusProps {
  questionId: string;
  stimulus: CognitiveStimulusData | null | undefined;
  alreadyAnswered: boolean;
  onMemoryLockChange?: (isShowingMemory: boolean) => void;
}

function ZoomableStimulusBox({
  caption,
  children,
}: {
  caption?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  return (
    <div className="mb-5 rounded-xl border border-slate-200 bg-mist-50/70 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-slate-600">
          {caption || "观察下方图形规律"}
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="放大查看图形"
          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-navy-700 transition-colors hover:bg-mist-100"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          放大查看
        </button>
      </div>

      {children}

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={caption || "放大查看图形"}
          onClick={close}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="stimulus-light-surface relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-700">
                {caption || "放大视图（按 Esc 或点击空白处关闭）"}
              </p>
              <button
                type="button"
                onClick={close}
                aria-label="关闭放大查看"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mx-auto max-w-[380px]">{children}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export function VisualStimulus({
  questionId,
  stimulus,
  alreadyAnswered,
  onMemoryLockChange,
}: VisualStimulusProps) {
  const displayMs = stimulus?.displayMs ?? 6000;
  const isMemory = stimulus?.kind === "memory_sequence";

  const [revealed, setRevealed] = useState<boolean>(
    isMemory && !alreadyAnswered
  );
  const [remainingMs, setRemainingMs] = useState<number>(
    isMemory && !alreadyAnswered ? displayMs : 0
  );

  useEffect(() => {
    if (!isMemory) {
      onMemoryLockChange?.(false);
      return;
    }

    if (alreadyAnswered) {
      setRevealed(false);
      setRemainingMs(0);
      onMemoryLockChange?.(false);
      return;
    }

    setRevealed(true);
    setRemainingMs(displayMs);
    onMemoryLockChange?.(true);

    const startedAt = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const left = Math.max(0, displayMs - elapsed);
      setRemainingMs(left);
      if (left <= 0) {
        clearInterval(interval);
        setRevealed(false);
        onMemoryLockChange?.(false);
      }
    }, 80);

    return () => {
      clearInterval(interval);
    };
  }, [questionId, isMemory, displayMs, alreadyAnswered, onMemoryLockChange]);

  if (!stimulus || stimulus.kind === "none") return null;

  if (stimulus.kind === "matrix_3x3" && stimulus.cells) {
    return (
      <ZoomableStimulusBox caption={stimulus.caption}>
        <div className="mx-auto grid max-w-[280px] grid-cols-3 gap-2">
          {stimulus.cells.map((cell, idx) => (
            <div
              key={idx}
              className="stimulus-light-surface aspect-square rounded-lg border border-slate-200 bg-white p-1.5 shadow-2xs"
            >
              <VisualCellSvg cell={cell} />
            </div>
          ))}
        </div>
      </ZoomableStimulusBox>
    );
  }

  if (stimulus.kind === "rotation_2d" && stimulus.targetShape) {
    return (
      <ZoomableStimulusBox caption={stimulus.caption}>
        <div className="stimulus-light-surface mx-auto flex h-36 w-36 items-center justify-center rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
          <VisualCellSvg
            cell={{
              shape: stimulus.targetShape,
              rotation: stimulus.targetRotation ?? 0,
              mirrored: stimulus.targetMirrored ?? false,
            }}
          />
        </div>
      </ZoomableStimulusBox>
    );
  }

  if (stimulus.kind === "memory_sequence" && stimulus.items) {
    const progressPct = Math.round((remainingMs / displayMs) * 100);
    return (
      <div className="mb-5 rounded-xl border border-mist-200 bg-mist-50 p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-navy-700">
            {stimulus.caption || "工作记忆限时序列呈现"}
          </span>
          {revealed ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-navy-900 px-2.5 py-0.5 text-xs font-medium text-white">
              <Clock className="h-3 w-3" />
              剩余 {(remainingMs / 1000).toFixed(1)} 秒
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              <EyeOff className="h-3 w-3" />
              已隐藏，请作答
            </span>
          )}
        </div>

        {revealed ? (
          <>
            <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-mist-200">
              <div
                className="h-full bg-navy-700 transition-all duration-75"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 py-3">
              {stimulus.items.map((item, idx) => (
                <span
                  key={idx}
                  className="flex min-w-[3.2rem] items-center justify-center rounded-lg border-2 border-navy-700 bg-white px-3.5 py-2.5 text-xl font-bold tracking-wider text-navy-900 shadow-xs"
                >
                  {item}
                </span>
              ))}
            </div>
            <p className="mt-2 text-center text-xs text-slate-500">
              倒计时结束后序列会自动隐藏并解锁选项（呈现时长不计入能力扣分）。
            </p>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white py-6 text-center">
            <EyeOff className="mb-1.5 h-5 w-5 text-slate-400" />
            <p className="text-sm font-medium text-slate-700">
              记忆序列已收起
            </p>
            <p className="mt-1 text-xs text-slate-500">
              请根据刚才记忆的规则从下方选项中做出判断
            </p>
          </div>
        )}
      </div>
    );
  }

  if (
    (stimulus.kind === "symbol_map" || stimulus.kind === "pattern_grid") &&
    stimulus.items
  ) {
    return (
      <div className="mb-5 rounded-xl border border-slate-200 bg-mist-50/70 p-4">
        {stimulus.caption && (
          <p className="mb-2.5 text-xs font-medium text-slate-600">
            {stimulus.caption}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {stimulus.items.map((item, idx) => (
            <span
              key={idx}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 font-mono text-sm font-semibold text-navy-900"
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
