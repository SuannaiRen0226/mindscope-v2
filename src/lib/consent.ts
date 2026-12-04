// MindScope V2.0 — research-contribution gate (pure, Stage 5).
// Written ONLY with explicit DEIDENTIFIED_RESEARCH consent AND a known,
// compliant age band. UNDER_14 and NOT_PROVIDED both block, at any time,
// regardless of consent state — this is what the Stage 5 E2E <14 check
// verifies end to end.
export interface CurrentOwner {
  userId: string | null;
  guestId: string | null;
  ageBand: string | null;
}

export function researchContributionAllowed(owner: CurrentOwner, consentGranted: boolean): boolean {
  if (!consentGranted) return false;
  if (owner.ageBand === null || owner.ageBand === "NOT_PROVIDED" || owner.ageBand === "UNDER_14") return false;
  return true;
}
