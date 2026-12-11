"use client";

import { useState } from "react";
import { Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";

interface FavoriteToggleButtonProps {
  testId: string;
  initialFavorite: boolean;
  className?: string;
  showLabel?: boolean;
  onToggle?: (testId: string, nextFavorite: boolean) => void;
}

export function FavoriteToggleButton({
  testId,
  initialFavorite,
  className,
  showLabel = false,
  onToggle,
}: FavoriteToggleButtonProps) {
  const [favorited, setFavorited] = useState(initialFavorite);
  const [pending, setPending] = useState(false);

  async function toggle() {
    if (pending) return;
    setPending(true);
    const next = !favorited;
    setFavorited(next);
    try {
      const res = await fetch(
        next
          ? "/api/profile/favorites"
          : `/api/profile/favorites?testId=${encodeURIComponent(testId)}`,
        {
          method: next ? "POST" : "DELETE",
          headers: { "Content-Type": "application/json" },
          body: next ? JSON.stringify({ testId }) : undefined,
        }
      );
      if (!res.ok) {
        setFavorited(!next);
      } else {
        onToggle?.(testId, next);
      }
    } catch {
      setFavorited(!next);
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-pressed={favorited}
      title={favorited ? "取消收藏" : "收藏此测评"}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors",
        favorited
          ? "border-navy-700 bg-mist-100 text-navy-900"
          : "border-slate-200 bg-white text-slate-600 hover:bg-mist-50 hover:text-navy-900",
        className
      )}
    >
      <Bookmark
        className={cn("h-3.5 w-3.5", favorited && "fill-navy-700 text-navy-700")}
      />
      {showLabel && <span>{favorited ? "已收藏" : "收藏"}</span>}
    </button>
  );
}
