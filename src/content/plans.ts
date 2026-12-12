import type { MembershipPlan, PlanLimits, Tier } from "@/lib/db/types";

/**
 * COMMERCIAL HYPOTHESES ONLY. Prices are not approved and real payments are disabled.
 * Admins can edit these in Admin → Plans; the database copy is the source of truth.
 */
export const DEFAULT_LIMITS: Record<Tier, PlanLimits> = {
  explorer: { journalEntries: 30, activeGoals: 2, soraMessagesPerMonth: 30, interviewTracks: ["general"], practiceExercises: 3, advancedInsights: false },
  growth: { journalEntries: null, activeGoals: 10, soraMessagesPerMonth: 300, interviewTracks: ["general", "university"], practiceExercises: null, advancedInsights: false },
  opportunity: { journalEntries: null, activeGoals: null, soraMessagesPerMonth: 1000, interviewTracks: "all", practiceExercises: null, advancedInsights: true },
};

export const DEFAULT_PLANS: Omit<MembershipPlan, "updated_at">[] = [
  {
    id: "explorer",
    name: "Explorer",
    tagline: "Start wherever you are.",
    monthly_price_aed: 0,
    annual_price_aed: 0,
    features: [
      "Your personal dashboard",
      "Selected exercises in all five worlds",
      "Journal (up to 30 entries)",
      "Up to 2 active goals",
      "Selected SORA conversations each month",
      "General interview practice",
    ],
    limits: DEFAULT_LIMITS.explorer,
    sort_order: 1,
    is_active: true,
  },
  {
    id: "growth",
    name: "Growth",
    tagline: "Go deeper, at your own pace.",
    monthly_price_aed: 49,
    annual_price_aed: 468,
    features: [
      "Expanded access across the five worlds",
      "More interactive exercises",
      "Unlimited journal entries",
      "Personal goal tracking (up to 10 active goals)",
      "Increased SORA usage",
      "University interview practice",
    ],
    limits: DEFAULT_LIMITS.growth,
    sort_order: 2,
    is_active: true,
  },
  {
    id: "opportunity",
    name: "Opportunity",
    tagline: "Prepare for what's next.",
    monthly_price_aed: 99,
    annual_price_aed: 948,
    features: [
      "Everything in Growth",
      "All Interview Lab tracks",
      "Application Studio tools",
      "Full communication practice library",
      "Advanced progress insights",
      "Higher SORA usage limits",
    ],
    limits: DEFAULT_LIMITS.opportunity,
    sort_order: 3,
    is_active: true,
  },
];

export const TIER_RANK: Record<Tier, number> = { explorer: 0, growth: 1, opportunity: 2 };
export const TIER_LABEL: Record<Tier, string> = { explorer: "Explorer", growth: "Growth", opportunity: "Opportunity" };
