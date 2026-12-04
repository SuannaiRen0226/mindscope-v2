// MindScope V2.0 — test centre (Stage 5: force-dynamic so the list is
// always read fresh after an admin publishes a new version; a static
// build-time snapshot would keep showing the old catalogue).
import TestCenterClient from "@/components/TestCenterClient";

export const dynamic = "force-dynamic";

export default function TestCenterPage() {
  return <TestCenterClient />;
}
