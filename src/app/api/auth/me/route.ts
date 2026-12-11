import { NextResponse } from "next/server";
import { getActorIdentity } from "@/lib/auth";

export async function GET() {
  const actor = await getActorIdentity();
  return NextResponse.json({
    user: actor.user,
    hasAnonSession: Boolean(actor.anonId),
  });
}
