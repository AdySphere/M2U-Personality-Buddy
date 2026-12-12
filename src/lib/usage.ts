import "server-only";
import type { Db } from "@/lib/db";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export function currentPeriod(d = new Date()) {
  return d.toISOString().slice(0, 7);
}

export async function getUsage(db: Db, userId: string) {
  const period = currentPeriod();
  const row = await db.first("usage_counters", { eq: { id: `${userId}:${period}`, user_id: userId } });
  return { period, soraMessages: row?.sora_messages ?? 0, aiFeedback: row?.ai_feedback ?? 0 };
}

export async function incrementUsage(db: Db, userId: string, field: "sora_messages" | "ai_feedback") {
  if (db.kind === "supabase") {
    // Users can read their counters but never write them; the database function does it.
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.rpc("increment_usage", { field });
    if (error) console.error("[usage] increment failed", error.code);
    return;
  }
  const period = currentPeriod();
  const id = `${userId}:${period}`;
  const row = await db.first("usage_counters", { eq: { id, user_id: userId } });
  if (row) await db.update("usage_counters", { id, user_id: userId }, { [field]: row[field] + 1 });
  else await db.insert("usage_counters", { id, user_id: userId, period, sora_messages: 0, ai_feedback: 0, [field]: 1 });
}
