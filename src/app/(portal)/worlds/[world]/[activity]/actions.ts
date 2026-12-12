"use server";

import { revalidatePath } from "next/cache";
import { fail, ok } from "@/lib/actions-common";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import type { ReflectionContent, SelectContent } from "@/lib/db/types";
import { hasTier, withinLimit } from "@/lib/entitlements";
import type { FormState } from "@/lib/validation/forms";

const MAX = 5000;

export async function completeActivityAction(_: FormState, formData: FormData): Promise<FormState> {
  const viewer = await requireViewer();
  const db = await getDb();
  const activityId = String(formData.get("activityId") ?? "");
  const activity = await db.first("activities", { eq: { id: activityId, is_published: true } });
  if (!activity || activity.kind === "tool") return fail("This activity couldn't be found.");
  if (!hasTier(viewer.tier, activity.min_tier)) return fail("This activity isn't included in your current membership.");

  const responses: Record<string, string | string[]> = {};
  let prompts: { id: string; label: string }[];
  if (activity.kind === "select") {
    const c = activity.content as SelectContent;
    const chosen = [...new Set(formData.getAll("selected").map(String))].filter((v) => c.options.includes(v));
    if (chosen.length < c.min || chosen.length > c.max) return fail(`Please choose between ${c.min} and ${c.max} options.`);
    responses.selected = chosen;
    prompts = c.followUp;
  } else {
    prompts = (activity.content as ReflectionContent).prompts;
  }
  for (const p of prompts) {
    const v = String(formData.get(`r_${p.id}`) ?? "").trim().slice(0, MAX);
    if (v) responses[p.id] = v;
  }
  if (Object.keys(responses).length === 0) return fail("Write a response to at least one prompt. A sentence is enough.");

  await db.insert("activity_completions", { user_id: viewer.id, activity_id: activity.id, world_id: activity.world_id, responses });

  let journalNote = "";
  if (formData.get("saveToJournal") === "on") {
    const count = await db.count("journal_entries", { eq: { user_id: viewer.id } });
    if (withinLimit(viewer.limits.journalEntries, count)) {
      const body = [
        ...(Array.isArray(responses.selected) ? [`Chosen: ${responses.selected.join(", ")}`] : []),
        ...prompts.filter((p) => responses[p.id]).map((p) => `${p.label}\n${responses[p.id]}`),
      ].join("\n\n");
      await db.insert("journal_entries", { user_id: viewer.id, title: activity.title, body, kind: "reflection", world_id: activity.world_id, tags: ["activity"] });
      journalNote = " A copy was added to your journal.";
    } else {
      journalNote = " Your journal is full on your current plan, so it wasn't copied there.";
    }
  }
  revalidatePath(`/worlds/${activity.world_id}`);
  revalidatePath("/dashboard");
  return ok(`Saved.${journalNote}`);
}
