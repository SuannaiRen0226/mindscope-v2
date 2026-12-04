// MindScope V2.0 — theme toggle (Stage 3): light / dark / follow system.
// The choice is stored in localStorage (`ms-theme`); an inline script in
// layout.tsx applies it before first paint to avoid a flash.
"use client";

import { useEffect, useState } from "react";

type ThemeChoice = "light" | "dark" | "system";

const LABELS: Record<ThemeChoice, string> = {
  light: "浅色",
  dark: "深色",
  system: "跟随系统",
};

export function applyTheme(choice: ThemeChoice) {
  const root = document.documentElement;
  const resolved =
    choice === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : choice;
  root.setAttribute("data-theme", resolved);
}

export default function ThemeToggle() {
  const [choice, setChoice] = useState<ThemeChoice>("system");

  useEffect(() => {
    const stored = (localStorage.getItem("ms-theme") as ThemeChoice | null) ?? "system";
    setChoice(stored);
    applyTheme(stored);
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if ((localStorage.getItem("ms-theme") ?? "system") === "system") applyTheme("system");
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const cycle = () => {
    const next: ThemeChoice =
      choice === "light" ? "dark" : choice === "dark" ? "system" : "light";
    setChoice(next);
    localStorage.setItem("ms-theme", next);
    applyTheme(next);
  };

  return (
    <button
      type="button"
      className="btn no-print"
      onClick={cycle}
      aria-label={`切换主题，当前：${LABELS[choice]}，点击切换`}
      title={`主题：${LABELS[choice]}（点击切换）`}
    >
      主题 · {LABELS[choice]}
    </button>
  );
}
