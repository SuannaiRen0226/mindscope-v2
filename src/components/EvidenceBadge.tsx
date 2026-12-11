import { cn, EVIDENCE_TIER_META, type EvidenceTier } from "@/lib/utils";

interface EvidenceBadgeProps {
  tier: string;
  customText?: string;
  compact?: boolean;
  className?: string;
}

export function EvidenceBadge({
  tier,
  customText,
  compact = false,
  className,
}: EvidenceBadgeProps) {
  const meta =
    EVIDENCE_TIER_META[tier as EvidenceTier] ??
    EVIDENCE_TIER_META.exploratory_self_developed;

  return (
    <span
      title={meta.description}
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-tight",
        meta.toneClass,
        className
      )}
    >
      {customText || (compact ? meta.shortLabel : meta.label)}
    </span>
  );
}
