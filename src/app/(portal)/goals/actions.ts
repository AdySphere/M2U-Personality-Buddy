"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { fail, zodFail } from "@/lib/actions-common";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { withinLimit } from "@/lib/entitlements";
import type { FormState } from "@/lib/validation/forms";

const dateField = z
  .string()
  .optional()
  .transform((v) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null));

const goalSchema = z.object({
  title: z.string().trim().min(3, "Give your goal a short name.").max(140),
  why: z.string().trim().max(2000).default(""),
  world_id: z.string().max(60).optional().transform((v) => v || null),
  target_date: dateField,
  steps: z.string().max(5000).optional(),
});

function refresh(goalId?: string) {
  revalidatePath("/goals");
  revalidatePath("/dashboard");
  if (goalId) revalidatePath(`/goals/${goalId}`);
}

async function ownGoal(goalId: string, userId: string) {
  const db = await getDb();
  return db.first("goals", { eq: { id: goalId, user_id: userId } });
}

export async function createGoalAction(_: FormState, formData: FormData): Promise<FormState> {
  const viewer = await requireViewer();
  const parsed = goalSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFail(parsed.error);
  const db = await getDb();
  const active = await db.count("goals", { eq: { user_id: viewer.id, status: "active" } });
  if (!withinLimit(viewer.limits.activeGoals, active)) {
    return fail(`Your plan includes up to ${viewer.limits.activeGoals} active goals. Complete or pause one first, or see membership options.`);
  }
  const { steps, world_id, ...rest } = parsed.data;
  const world = world_id ? await db.first("growth_worlds", { eq: { id: world_id } }) : null;
  const goal = await db.insert("goals", { ...rest, world_id: world?.id ?? null, user_id: viewer.id, status: "active" });
  const lines = (steps ?? "").split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 20);
  for (const [i, title] of lines.entries()) {
    await db.insert("goal_steps", { goal_id: goal.id, user_id: viewer.id, title: title.slice(0, 200), sort_order: i });
  }
  refresh();
  redirect(`/goals/${goal.id}?created=1`);
}

export async function addStepAction(formData: FormData) {
  const viewer = await requireViewer();
  const goalId = String(formData.get("goalId") ?? "");
  const title = String(formData.get("title") ?? "").trim().slice(0, 200);
  const due = dateField.parse(String(formData.get("due_date") ?? ""));
  const goal = await ownGoal(goalId, viewer.id);
  if (!goal || !title) return;
  const db = await getDb();
  const count = await db.count("goal_steps", { eq: { goal_id: goalId, user_id: viewer.id } });
  if (count >= 50) return;
  await db.insert("goal_steps", { goal_id: goalId, user_id: viewer.id, title, due_date: due, sort_order: count });
  refresh(goalId);
}

export async function toggleStepAction(formData: FormData) {
  const viewer = await requireViewer();
  const stepId = String(formData.get("stepId") ?? "");
  const db = await getDb();
  const step = await db.first("goal_steps", { eq: { id: stepId, user_id: viewer.id } });
  if (!step) return;
  const done = !step.done;
  await db.update("goal_steps", { id: stepId, user_id: viewer.id }, { done, completed_at: done ? new Date().toISOString() : null });
  refresh(step.goal_id);
}

export async function deleteStepAction(formData: FormData) {
  const viewer = await requireViewer();
  const stepId = String(formData.get("stepId") ?? "");
  const db = await getDb();
  const step = await db.first("goal_steps", { eq: { id: stepId, user_id: viewer.id } });
  if (!step) return;
  await db.remove("goal_steps", { id: stepId, user_id: viewer.id });
  refresh(step.goal_id);
}

export async function setGoalStatusAction(formData: FormData) {
  const viewer = await requireViewer();
  const goalId = String(formData.get("goalId") ?? "");
  const status = z.enum(["active", "completed", "paused"]).safeParse(formData.get("status"));
  if (!status.success) return;
  const goal = await ownGoal(goalId, viewer.id);
  if (!goal) return;
  const db = await getDb();
  if (status.data === "active" && goal.status !== "active") {
    const active = await db.count("goals", { eq: { user_id: viewer.id, status: "active" } });
    if (!withinLimit(viewer.limits.activeGoals, active)) redirect(`/goals/${goalId}?limit=1`);
  }
  await db.update("goals", { id: goalId, user_id: viewer.id }, {
    status: status.data,
    completed_at: status.data === "completed" ? new Date().toISOString() : null,
  });
  refresh(goalId);
}

export async function saveGoalReflectionAction(formData: FormData) {
  const viewer = await requireViewer();
  const goalId = String(formData.get("goalId") ?? "");
  const reflection = String(formData.get("reflection") ?? "").trim().slice(0, 5000);
  const db = await getDb();
  await db.update("goals", { id: goalId, user_id: viewer.id }, { reflection });
  refresh(goalId);
  redirect(`/goals/${goalId}?reflected=1`);
}

export async function deleteGoalAction(formData: FormData) {
  const viewer = await requireViewer();
  const goalId = String(formData.get("goalId") ?? "");
  const db = await getDb();
  await db.remove("goal_steps", { goal_id: goalId, user_id: viewer.id });
  await db.remove("goals", { id: goalId, user_id: viewer.id });
  refresh();
  redirect("/goals?deleted=1");
}
