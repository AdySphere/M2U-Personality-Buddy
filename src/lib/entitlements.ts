import { DEFAULT_LIMITS, TIER_RANK } from "@/content/plans";
import type { Membership, MembershipPlan, PlanLimits, Tier } from "@/lib/db/types";

/** Works out the tier a membership grants right now. Server-side only decisions. */
export function effectiveTier(membership: Membership | null, now = new Date()): Tier {
  if (!membership) return "explorer";
  const periodOk = !membership.current_period_end || new Date(membership.current_period_end) > now;
  switch (membership.status) {
    case "active":
    case "trialing":
      return periodOk ? membership.plan_id : "explorer";
    case "past_due": {
      // 7-day grace period after a failed payment.
      if (!membership.current_period_end) return membership.plan_id;
      const grace = new Date(new Date(membership.current_period_end).getTime() + 7 * 86400_000);
      return grace > now ? membership.plan_id : "explorer";
    }
    case "canceled":
      return membership.current_period_end && periodOk ? membership.plan_id : "explorer";
    default:
      return "explorer";
  }
}

export function limitsFor(tier: Tier, plans: MembershipPlan[]): PlanLimits {
  const plan = plans.find((p) => p.id === tier);
  return { ...DEFAULT_LIMITS[tier], ...(plan?.limits ?? {}) };
}

export function hasTier(current: Tier, required: Tier) {
  return TIER_RANK[current] >= TIER_RANK[required];
}

export function canUseInterviewTrack(limits: PlanLimits, trackId: string) {
  return limits.interviewTracks === "all" || limits.interviewTracks.includes(trackId);
}

export function withinLimit(limit: number | null, used: number) {
  return limit === null || used < limit;
}
