"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { CONFIDENCE_SITUATIONS, FOCUS_AREAS, OPPORTUNITIES } from "@/content/onboarding";
import { many } from "@/lib/actions-common";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";

export async function saveOnboardingAction(formData: FormData) {
  const viewer = await requireViewer();
  const db = await getDb();
  const other = String(formData.get("opportunity_other") ?? "").trim().slice(0, 80);
  const opportunities = many(formData, "opportunities", OPPORTUNITIES);
  if (other) opportunities.push(other);
  await db.update("profiles", { id: viewer.id }, {
    focus_areas: many(formData, "focus_areas", FOCUS_AREAS.map((f) => f.id)),
    opportunities,
    confidence_areas: many(formData, "confidence_areas", CONFIDENCE_SITUATIONS.map((c) => c.id)),
    onboarding_completed_at: viewer.profile.onboarding_completed_at ?? new Date().toISOString(),
  });
  revalidatePath("/", "layout");
  redirect(formData.get("return") === "settings" ? "/settings?saved=1" : "/dashboard?welcome=1");
}
