// MindScope V2.0 — GET /api/tests : active tests with bank vs per-sitting counts.
import { NextResponse } from "next/server";
import { listTests } from "@/lib/bank";

export async function GET() {
  const tests = await listTests();
  return NextResponse.json({ tests });
}
