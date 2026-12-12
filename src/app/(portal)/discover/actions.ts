"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { CONTEXTS, EXERCISES, INSTRUMENT } from "@/content/personality";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import type { StoredTrait } from "@/lib/db/types";
import { withinLimit } from "@/lib/entitlements";
import { generateInsights, lintCopy, scoreAnswers } from "@/lib/personality";
import { needsSafetyResponse, SAFETY_RESPONSE } from "@/lib/sora/prompt";

export type DiscoverState = { status: "idle" | "error" | "success"; message?: string; safety?: boolean };

/** Spec §6.3 / T4: any free text that suggests risk pauses the flow and shows support instead of saving. */
function safetyStop(...texts: (string | null | undefined)[]): DiscoverState | null {
  return texts.some((t) => t && needsSafetyResponse(t)) ? { status: "error", safety: true, message: SAFETY_RESPONSE } : null;
}

const answersSchema = z.object({
  context: z.enum(CONTEXTS.map((c) => c.id) as [string, ...string[]]),
  answers: z.record(z.string().regex(/^\d{1,2}$/), z.number().int().min(1).max(5)),
});

export async function submitSnapshotAction(input: unknown): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const viewer = await requireViewer();
  const parsed = answersSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Some answers were missing. Please check each question has an answer." };
  const traits = scoreAnswers(parsed.data.answers);
  if (!traits) return { ok: false, error: "Please answer all 50 statements before seeing your snapshot." };
  const db = await getDb();
  const snapshot = await db.insert("personality_snapshots", {
    user_id: viewer.id,
    instrument: INSTRUMENT.id,
    is_validated: INSTRUMENT.validated,
    context: parsed.data.context as "general",
    answers: parsed.data.answers,
    traits: traits as StoredTrait[],
  });
  for (const insight of generateInsights(traits)) {
    // Language lint (§7.3): templates are tested, but never store copy that fails the rules.
    if (lintCopy(insight.text).length) continue;
    await db.insert("personality_insights", {
      user_id: viewer.id,
      snapshot_id: snapshot.id,
      key: insight.key,
      area: insight.area,
      text: insight.text,
      source_dimensions: insight.sourceDimensions,
      exercise_ids: insight.suggestedExerciseIds,
    });
  }
  revalidatePath("/discover");
  return { ok: true, id: snapshot.id };
}

async function ownSnapshot(id: string, userId: string) {
  const db = await getDb();
  return db.first("personality_snapshots", { eq: { id, user_id: userId } });
}

/** P6 / §6.2: the user's own description outranks the score. */
export async function editTraitAction(_: DiscoverState, formData: FormData): Promise<DiscoverState> {
  const viewer = await requireViewer();
  const id = String(formData.get("snapshotId") ?? "");
  const dimension = String(formData.get("dimension") ?? "");
  const text = String(formData.get("description") ?? "").trim().slice(0, 600);
  const stop = safetyStop(text);
  if (stop) return stop;
  const snap = await ownSnapshot(id, viewer.id);
  if (!snap) return { status: "error", message: "This snapshot couldn't be found." };
  const traits = snap.traits.map((t) =>
    t.dimension === dimension ? (text ? { ...t, userEdited: true, userDescription: text } : { ...t, userEdited: false, userDescription: undefined }) : t,
  );
  await (await getDb()).update("personality_snapshots", { id, user_id: viewer.id }, { traits });
  revalidatePath(`/discover/${id}`);
  return { status: "success", message: text ? "Thanks. We'll show your description instead." : "Back to the generated description." };
}

export async function editInsightAction(_: DiscoverState, formData: FormData): Promise<DiscoverState> {
  const viewer = await requireViewer();
  const id = String(formData.get("insightId") ?? "");
  const text = String(formData.get("text") ?? "").trim().slice(0, 1000);
  const stop = safetyStop(text);
  if (stop) return stop;
  const db = await getDb();
  const insight = await db.first("personality_insights", { eq: { id, user_id: viewer.id } });
  if (!insight) return { status: "error", message: "This insight couldn't be found." };
  await db.update("personality_insights", { id, user_id: viewer.id }, { user_text: text || null, user_edited: Boolean(text) });
  revalidatePath(`/discover/${insight.snapshot_id}`);
  return { status: "success", message: text ? "Thanks. Your wording replaces ours." : "Back to the original wording." };
}

export async function toggleInsightHiddenAction(formData: FormData) {
  const viewer = await requireViewer();
  const id = String(formData.get("insightId") ?? "");
  const db = await getDb();
  const insight = await db.first("personality_insights", { eq: { id, user_id: viewer.id } });
  if (!insight) return;
  await db.update("personality_insights", { id, user_id: viewer.id }, { hidden: !insight.hidden });
  revalidatePath(`/discover/${insight.snapshot_id}`);
}

export async function rateSnapshotAction(formData: FormData) {
  const viewer = await requireViewer();
  const id = String(formData.get("snapshotId") ?? "");
  const rating = Number(formData.get("rating"));
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return;
  await (await getDb()).update("personality_snapshots", { id, user_id: viewer.id }, { feedback_rating: rating });
  revalidatePath(`/discover/${id}`);
}

const list = (v: FormDataEntryValue | null) =>
  String(v ?? "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 12).map((s) => s.slice(0, 60));

export async function saveIdentityAction(_: DiscoverState, formData: FormData): Promise<DiscoverState> {
  const viewer = await requireViewer();
  const snapshotId = String(formData.get("snapshotId") ?? "") || null;
  const values = list(formData.get("values"));
  const interests = list(formData.get("interests"));
  const strengths = list(formData.get("strengths"));
  const transition = String(formData.get("transition") ?? "").trim().slice(0, 1000) || null;
  const freeText = String(formData.get("freeText") ?? "").trim().slice(0, 4000) || null;
  const stop = safetyStop(values.join(" "), interests.join(" "), strengths.join(" "), transition, freeText);
  if (stop) return stop;
  if (!values.length && !interests.length && !strengths.length && !transition && !freeText) {
    return { status: "error", message: "Write something in at least one box, or skip this part. It's optional." };
  }
  const db = await getDb();
  if (snapshotId && !(await ownSnapshot(snapshotId, viewer.id))) return { status: "error", message: "This snapshot couldn't be found." };
  await db.insert("identity_reflections", {
    user_id: viewer.id, snapshot_id: snapshotId, personal_values: values, interests, strengths, current_transition: transition, free_text: freeText,
  });
  revalidatePath(snapshotId ? `/discover/${snapshotId}` : "/discover");
  return { status: "success", message: "Saved. Only you can see this." };
}

export async function deleteSnapshotAction(formData: FormData) {
  const viewer = await requireViewer();
  const id = String(formData.get("snapshotId") ?? "");
  const db = await getDb();
  await db.remove("personality_insights", { snapshot_id: id, user_id: viewer.id });
  await db.remove("personality_snapshots", { id, user_id: viewer.id });
  revalidatePath("/discover");
  redirect("/discover?deleted=1");
}

/** P5: turn an exercise into an optional goal with steps. */
export async function addExerciseGoalAction(_: DiscoverState, formData: FormData): Promise<DiscoverState> {
  const viewer = await requireViewer();
  const exercise = EXERCISES.find((e) => e.id === String(formData.get("exerciseId") ?? ""));
  if (!exercise) return { status: "error", message: "That exercise couldn't be found." };
  const db = await getDb();
  const active = await db.count("goals", { eq: { user_id: viewer.id, status: "active" } });
  if (!withinLimit(viewer.limits.activeGoals, active)) {
    return { status: "error", message: `Your plan allows ${viewer.limits.activeGoals} active goals. Complete or pause one to add this.` };
  }
  const goal = await db.insert("goals", { user_id: viewer.id, title: exercise.title, why: "An optional exercise from Discover yourself.", status: "active", reflection: "" });
  for (const [i, step] of exercise.steps.entries()) {
    await db.insert("goal_steps", { goal_id: goal.id, user_id: viewer.id, title: step.slice(0, 200), sort_order: i });
  }
  revalidatePath("/goals");
  revalidatePath("/dashboard");
  return { status: "success", message: "Added to your goals. Skip it any time; it's optional." };
}
