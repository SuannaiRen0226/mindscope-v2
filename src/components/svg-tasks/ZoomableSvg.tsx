// MindScope V2.0 — zoomable wrapper for parametric SVG tasks (Stage 2).
// Renders the figure inline with a "放大查看" button; the enlarged view
// is an overlay dialog with a close button, Esc to close, and backdrop
// click to close. Stage 3 reuses this wrapper for the question pages.
"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";

export default function ZoomableSvg({
  children,
  label,
}: {
  children: ReactNode;
  label?: string;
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
    <div>
      <div>{children}</div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={label ? `放大查看：${label}` : "放大查看"}
        style={{
          marginTop: 8,
          padding: "4px 12px",
          fontSize: 13,
          border: "1px solid #2f6db3",
          borderRadius: 6,
          background: "none",
          color: "#2f6db3",
          cursor: "pointer",
        }}
      >
        放大查看
      </button>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={label ?? "放大的图形"}
          onClick={close}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 50,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0, 0, 0, 0.6)",
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "relative",
              maxWidth: 640,
              width: "100%",
              background: "#fff",
              borderRadius: 8,
              padding: 24,
            }}
          >
            <button
              type="button"
              onClick={close}
              aria-label="关闭放大查看"
              style={{
                position: "absolute",
                top: 8,
                right: 8,
                width: 32,
                height: 32,
                fontSize: 18,
                lineHeight: 1,
                border: "1px solid #ccc",
                borderRadius: 6,
                background: "#fff",
                cursor: "pointer",
              }}
            >
              ×
            </button>
            {children}
          </div>
        </div>
      )}
    </div>
  );
}
