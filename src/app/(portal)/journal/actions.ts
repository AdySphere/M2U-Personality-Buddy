"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { fail, zodFail } from "@/lib/actions-common";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { withinLimit } from "@/lib/entitlements";
import type { FormState } from "@/lib/validation/forms";

const schema = z.object({
  title: z.string().trim().max(140).default(""),
  body: z.string().trim().min(1, "Write something, even a single sentence.").max(20000),
  kind: z.enum(["reflection", "milestone"]),
  world_id: z.string().max(60).optional().transform((v) => v || null),
  tags: z.string().max(200).optional().transform((v) =>
    (v ?? "").split(",").map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 8).map((t) => t.slice(0, 30)),
  ),
});

async function validWorld(worldId: string | null) {
  if (!worldId) return null;
  const db = await getDb();
  return (await db.first("growth_worlds", { eq: { id: worldId } })) ? worldId : null;
}

export async function saveJournalEntryAction(_: FormState, formData: FormData): Promise<FormState> {
  const viewer = await requireViewer();
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFail(parsed.error);
  const db = await getDb();
  const id = String(formData.get("id") ?? "");
  const data = { ...parsed.data, world_id: await validWorld(parsed.data.world_id) };

  if (id) {
    const updated = await db.update("journal_entries", { id, user_id: viewer.id }, data);
    if (!updated.length) return fail("This entry couldn't be found.");
    revalidatePath("/journal");
    redirect(`/journal/${id}?saved=1`);
  }
  const count = await db.count("journal_entries", { eq: { user_id: viewer.id } });
  if (!withinLimit(viewer.limits.journalEntries, count)) {
    return fail(`Your current plan includes up to ${viewer.limits.journalEntries} journal entries. You can delete older entries, or see membership options for unlimited entries.`);
  }
  const entry = await db.insert("journal_entries", { ...data, user_id: viewer.id });
  revalidatePath("/journal");
  revalidatePath("/dashboard");
  redirect(`/journal/${entry.id}?saved=1`);
}

export async function deleteJournalEntryAction(formData: FormData) {
  const viewer = await requireViewer();
  const id = String(formData.get("id") ?? "");
  const db = await getDb();
  await db.remove("journal_entries", { id, user_id: viewer.id });
  revalidatePath("/journal");
  revalidatePath("/dashboard");
  redirect("/journal?deleted=1");
}
