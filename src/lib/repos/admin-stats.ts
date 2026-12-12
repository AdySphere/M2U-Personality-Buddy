import "server-only";
import { isDemoMode } from "@/lib/config";
import { getDb } from "@/lib/db";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { currentPeriod } from "@/lib/usage";

export interface PlatformStats {
  users: number;
  activeLast7Days: number;
  newLast30Days: number;
  onboarded: number;
  activityCompletions: number;
  journalEntries: number;
  goals: number;
  interviewSessions: number;
  practiceSessions: number;
  scenarioSessions: number;
  soraMessagesThisMonth: number;
  newContactMessages: number;
  /** Discover yourself aggregates (absent until the Discover migration has run). */
  personalitySnapshots?: number;
  feltUnderstoodRatings?: number;
  feltUnderstoodAverage?: number | null;
  feltLimitingCount?: number;
  insightsEditedByUsers?: number;
  planCounts: Record<string, number>;
}

/**
 * Aggregate counts only. Admins never read the content of private user records:
 * in Supabase this runs through the security-definer function admin_platform_stats(),
 * which itself checks is_admin().
 */
export async function getPlatformStats(): Promise<PlatformStats> {
  const since7 = new Date(Date.now() - 7 * 86400_000).toISOString();
  const since30 = new Date(Date.now() - 30 * 86400_000).toISOString();
  if (!isDemoMode) {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase.rpc("admin_platform_stats", { since7, since30, period: currentPeriod() });
    if (error) throw new Error("Could not load platform stats");
    return data as PlatformStats;
  }
  const db = await getDb();
  const [users, active, fresh, profiles, memberships, usage] = await Promise.all([
    db.count("profiles"),
    db.count("profiles", { gte: { last_active_at: since7 } }),
    db.count("profiles", { gte: { created_at: since30 } }),
    db.list("profiles"),
    db.list("memberships"),
    db.list("usage_counters", { eq: { period: currentPeriod() } }),
  ]);
  const planCounts: Record<string, number> = { explorer: 0, growth: 0, opportunity: 0 };
  for (const m of memberships) planCounts[m.plan_id] = (planCounts[m.plan_id] ?? 0) + 1;
  return {
    users,
    activeLast7Days: active,
    newLast30Days: fresh,
    onboarded: profiles.filter((p) => p.onboarding_completed_at).length,
    activityCompletions: await db.count("activity_completions"),
    journalEntries: await db.count("journal_entries"),
    goals: await db.count("goals"),
    interviewSessions: await db.count("interview_sessions"),
    practiceSessions: await db.count("communication_practice_sessions"),
    scenarioSessions: await db.count("scenario_sessions"),
    soraMessagesThisMonth: usage.reduce((s, u) => s + u.sora_messages, 0),
    newContactMessages: await db.count("contact_messages", { eq: { status: "new" } }),
    ...(await discoverStats(db)),
    planCounts,
  };
}

async function discoverStats(db: Awaited<ReturnType<typeof getDb>>) {
  const snapshots = await db.list("personality_snapshots");
  const rated = snapshots.map((s) => s.feedback_rating).filter((r): r is number => typeof r === "number");
  return {
    personalitySnapshots: snapshots.length,
    feltUnderstoodRatings: rated.length,
    feltUnderstoodAverage: rated.length ? Math.round((rated.reduce((a, b) => a + b, 0) / rated.length) * 100) / 100 : null,
    feltLimitingCount: rated.filter((r) => r <= 2).length,
    insightsEditedByUsers: await db.count("personality_insights", { eq: { user_edited: true } }),
  };
}
