"use client";

import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

type ThemeChoice = "light" | "dark" | "system";

const LABELS: Record<ThemeChoice, string> = {
  light: "浅色",
  dark: "深色",
  system: "跟随系统",
};

export function applyThemeChoice(choice: ThemeChoice) {
  const root = document.documentElement;
  const resolved =
    choice === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : choice;
  root.setAttribute("data-theme", resolved);
}

export function ThemeToggle() {
  const [choice, setChoice] = useState<ThemeChoice>("system");

  useEffect(() => {
    const saved =
      (localStorage.getItem("mindscope_theme") as ThemeChoice | null) ||
      "system";
    setChoice(saved);
    applyThemeChoice(saved);

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if ((localStorage.getItem("mindscope_theme") || "system") === "system") {
        applyThemeChoice("system");
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  function cycleTheme() {
    const next: ThemeChoice =
      choice === "light" ? "dark" : choice === "dark" ? "system" : "light";
    setChoice(next);
    try {
      localStorage.setItem("mindscope_theme", next);
    } catch {
      // ignore storage errors
    }
    applyThemeChoice(next);
  }

  const Icon = choice === "light" ? Sun : choice === "dark" ? Moon : Monitor;

  return (
    <button
      type="button"
      onClick={cycleTheme}
      title={`界面主题：${LABELS[choice]}（点击切换浅色/深色/跟随系统）`}
      aria-label={`切换主题，当前为${LABELS[choice]}`}
      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-mist-50 hover:text-navy-900"
    >
      <Icon className="h-3.5 w-3.5 text-mist-500" />
      <span className="hidden xl:inline">{LABELS[choice]}</span>
    </button>
  );
}
