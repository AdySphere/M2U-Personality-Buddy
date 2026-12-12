"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getExercise } from "@/content/practice";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { hasTier } from "@/lib/entitlements";

const schema = z.object({
  exerciseId: z.string().max(60),
  durationSeconds: z.number().int().min(0).max(3600).nullable(),
  selfAssessment: z.record(z.enum(["clarity", "pace", "confidence"]), z.number().int().min(1).max(5)),
  notes: z.string().max(3000),
});

export async function savePracticeAction(raw: z.input<typeof schema>): Promise<{ ok: boolean; error?: string }> {
  const viewer = await requireViewer();
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Couldn't save this practice." };
  const ex = getExercise(parsed.data.exerciseId);
  if (!ex || !hasTier(viewer.tier, ex.minTier)) return { ok: false, error: "This exercise isn't included in your plan." };
  const { durationSeconds } = parsed.data;
  // Pace is computed on the server from the known passage, never taken from the client.
  const words = ex.passage ? ex.passage.split(/\s+/).length : 0;
  const wpm = ex.passage && durationSeconds && durationSeconds >= 5 ? Math.round(words / (durationSeconds / 60)) : null;
  const db = await getDb();
  await db.insert("communication_practice_sessions", {
    user_id: viewer.id,
    exercise_id: ex.id,
    duration_seconds: durationSeconds,
    words_per_minute: wpm,
    self_assessment: parsed.data.selfAssessment,
    notes: parsed.data.notes.trim(),
  });
  revalidatePath("/practice");
  revalidatePath(`/practice/${ex.id}`);
  revalidatePath("/dashboard");
  return { ok: true };
}
