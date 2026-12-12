import { describe, expect, it } from "vitest";
import { DEFAULT_PLANS } from "@/content/plans";
import type { Membership, MembershipPlan } from "@/lib/db/types";
import { canUseInterviewTrack, effectiveTier, hasTier, limitsFor, withinLimit } from "@/lib/entitlements";

const now = new Date("2026-06-15T12:00:00Z");
const day = 86400_000;
const m = (over: Partial<Membership>): Membership => ({
  id: "m1", user_id: "u1", plan_id: "growth", status: "active", billing_interval: "month",
  current_period_end: new Date(now.getTime() + 10 * day).toISOString(), cancel_at_period_end: false,
  provider: "sandbox", provider_customer_id: null, provider_subscription_id: null,
  created_at: now.toISOString(), updated_at: now.toISOString(), ...over,
});

describe("effectiveTier", () => {
  it("defaults to explorer with no membership", () => expect(effectiveTier(null, now)).toBe("explorer"));
  it("grants the plan while active and in period", () => expect(effectiveTier(m({}), now)).toBe("growth"));
  it("drops to explorer once an active period has ended", () =>
    expect(effectiveTier(m({ current_period_end: new Date(now.getTime() - day).toISOString() }), now)).toBe("explorer"));
  it("keeps access for 7 days after a failed payment", () => {
    expect(effectiveTier(m({ status: "past_due", current_period_end: new Date(now.getTime() - 3 * day).toISOString() }), now)).toBe("growth");
    expect(effectiveTier(m({ status: "past_due", current_period_end: new Date(now.getTime() - 8 * day).toISOString() }), now)).toBe("explorer");
  });
  it("keeps a cancelled plan until the period ends", () => {
    expect(effectiveTier(m({ status: "canceled", cancel_at_period_end: true }), now)).toBe("growth");
    expect(effectiveTier(m({ status: "canceled", current_period_end: new Date(now.getTime() - day).toISOString() }), now)).toBe("explorer");
  });
  it("treats expired memberships as explorer", () => expect(effectiveTier(m({ status: "expired" }), now)).toBe("explorer"));
  it("admin grants without an end date stay active", () => expect(effectiveTier(m({ plan_id: "opportunity", current_period_end: null }), now)).toBe("opportunity"));
});

describe("limits", () => {
  const plans = DEFAULT_PLANS.map((p) => ({ ...p, updated_at: "" })) as MembershipPlan[];
  it("ranks tiers", () => {
    expect(hasTier("opportunity", "growth")).toBe(true);
    expect(hasTier("explorer", "growth")).toBe(false);
  });
  it("uses database limits over defaults", () => {
    const edited = plans.map((p) => (p.id === "explorer" ? { ...p, limits: { ...p.limits, activeGoals: 5 } } : p));
    expect(limitsFor("explorer", edited).activeGoals).toBe(5);
  });
  it("gates interview tracks", () => {
    expect(canUseInterviewTrack(limitsFor("explorer", plans), "general")).toBe(true);
    expect(canUseInterviewTrack(limitsFor("explorer", plans), "internship")).toBe(false);
    expect(canUseInterviewTrack(limitsFor("opportunity", plans), "internship")).toBe(true);
  });
  it("treats null as unlimited", () => {
    expect(withinLimit(null, 10_000)).toBe(true);
    expect(withinLimit(2, 2)).toBe(false);
    expect(withinLimit(2, 1)).toBe(true);
  });
});
