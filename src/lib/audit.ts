import "server-only";
import type { Db } from "@/lib/db";
import type { Json } from "@/lib/db/types";

/** Records an administrative action. Keep metadata free of personal content. */
export async function audit(db: Db, actorId: string, action: string, targetType: string, targetId: string | null, metadata: Record<string, Json> = {}) {
  try {
    await db.append("audit_logs", { actor_id: actorId, action, target_type: targetType, target_id: targetId, metadata });
  } catch (e) {
    console.error("[audit] failed to record", action, e instanceof Error ? e.message : e);
  }
}
