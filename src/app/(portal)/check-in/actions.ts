"use server";

import { revalidatePath } from "next/cache";
import { CONFIDENCE_SITUATIONS } from "@/content/onboarding";
import { fail, ok } from "@/lib/actions-common";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import type { FormState } from "@/lib/validation/forms";

export async function saveCheckinAction(_: FormState, formData: FormData): Promise<FormState> {
  const viewer = await requireViewer();
  const ratings: Record<string, number> = {};
  for (const s of CONFIDENCE_SITUATIONS) {
    const v = Number(formData.get(s.id));
    if (Number.isInteger(v) && v >= 1 && v <= 5) ratings[s.id] = v;
  }
  if (!Object.keys(ratings).length) return fail("Rate at least one situation. You can skip any that don't apply.");
  const note = String(formData.get("note") ?? "").trim().slice(0, 2000);
  const db = await getDb();
  await db.insert("confidence_checkins", { user_id: viewer.id, ratings, note });
  revalidatePath("/check-in");
  revalidatePath("/dashboard");
  return ok("Check-in saved. Thank you for taking a moment to notice how you feel.");
}
