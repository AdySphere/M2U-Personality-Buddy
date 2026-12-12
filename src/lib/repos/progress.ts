import "server-only";
import { FOCUS_AREAS } from "@/content/onboarding";
import type { Viewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import type { Activity, GrowthWorld } from "@/lib/db/types";
import { hasTier } from "@/lib/entitlements";

export interface Milestone {
  id: string;
  label: string;
  achieved: boolean;
}

export async function getProgress(viewer: Viewer, worlds: GrowthWorld[], activities: Activity[]) {
  const db = await getDb();
  const uid = { user_id: viewer.id };
  const [completions, journalCount, goals, steps, checkins, interviews, practice, scenarios] = await Promise.all([
    db.list("activity_completions", { eq: uid, order: { column: "created_at", ascending: false } }),
    db.count("journal_entries", { eq: uid }),
    db.list("goals", { eq: uid, order: { column: "created_at", ascending: false } }),
    db.list("goal_steps", { eq: uid }),
    db.list("confidence_checkins", { eq: uid, order: { column: "created_at", ascending: false }, limit: 12 }),
    db.count("interview_sessions", { eq: uid }),
    db.count("communication_practice_sessions", { eq: uid }),
    db.count("scenario_sessions", { eq: uid }),
  ]);

  const completedIds = new Set(completions.map((c) => c.activity_id));
  const perWorld = worlds.map((w) => {
    const list = activities.filter((a) => a.world_id === w.id);
    const done = list.filter((a) => completedIds.has(a.id)).length;
    return { world: w, total: list.length, done };
  });

  const available = activities.filter((a) => hasTier(viewer.tier, a.min_tier) && !completedIds.has(a.id));
  const focusWorlds = viewer.profile.focus_areas
    .map((f) => FOCUS_AREAS.find((x) => x.id === f)?.world)
    .filter(Boolean) as string[];
  const lastWorld = completions[0]?.world_id;
  const continueActivity = lastWorld ? available.find((a) => a.world_id === lastWorld) ?? null : null;
  const suggested =
    available.find((a) => focusWorlds.includes(a.world_id) && a.id !== continueActivity?.id) ??
    available.find((a) => a.id !== continueActivity?.id) ??
    null;

  const stepsDone = steps.filter((s) => s.done).length;
  const milestones: Milestone[] = [
    { id: "first-reflection", label: "Wrote your first journal entry", achieved: journalCount > 0 },
    { id: "first-goal", label: "Set your first goal", achieved: goals.length > 0 },
    { id: "first-step", label: "Completed a goal step", achieved: stepsDone > 0 },
    { id: "goal-complete", label: "Completed a goal", achieved: goals.some((g) => g.status === "completed") },
    { id: "voice", label: "Practised speaking out loud", achieved: practice > 0 },
    { id: "interview", label: "Practised an interview", achieved: interviews > 0 },
    { id: "perspective", label: "Explored a scenario from different perspectives", achieved: scenarios > 0 },
    { id: "checkins", label: "Recorded three confidence check-ins", achieved: checkins.length >= 3 },
    { id: "all-worlds", label: "Explored all five worlds", achieved: perWorld.every((w) => w.done > 0) },
  ];

  return {
    completions,
    completedIds,
    perWorld,
    continueActivity,
    suggested,
    goals,
    steps,
    checkins,
    counts: { journal: journalCount, interviews, practice, scenarios, completions: completions.length, stepsDone },
    milestones,
  };
}
