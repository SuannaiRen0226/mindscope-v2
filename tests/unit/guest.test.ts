// MindScope V2.0 — Stage 3 unit tests: guest token signing + DB bank order.
import { describe, expect, it, beforeAll } from "vitest";

process.env.GUEST_TOKEN_SECRET = "test-only-secret-do-not-use-in-prod";

import { makeGuestToken, verifyGuestToken } from "@/lib/guest";

describe("guest token", () => {
  it("signs and verifies a guest id", () => {
    const token = makeGuestToken("guest-123");
    expect(verifyGuestToken(token)).toBe("guest-123");
  });
  it("rejects a tampered token", () => {
    const token = makeGuestToken("guest-123");
    const tampered = token.replace("guest-123", "guest-999");
    expect(verifyGuestToken(tampered)).toBeNull();
  });
  it("rejects garbage / missing values", () => {
    expect(verifyGuestToken(undefined)).toBeNull();
    expect(verifyGuestToken(null)).toBeNull();
    expect(verifyGuestToken("no-dot-here")).toBeNull();
    expect(verifyGuestToken("")).toBeNull();
  });
});
