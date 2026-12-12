import { NextResponse } from "next/server";
import { getViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import type { TableName } from "@/lib/db/types";

const TABLES: TableName[] = [
  "journal_entries", "goals", "goal_steps", "activity_completions", "confidence_checkins", "interview_sessions",
  "communication_practice_sessions", "scenario_sessions", "sora_conversations", "sora_messages", "subscription_events",
  "personality_snapshots", "personality_insights", "identity_reflections",
];

/** Data portability: everything we hold for the signed-in user, as JSON. */
export async function GET() {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const db = await getDb();
  const data: Record<string, unknown> = {
    exported_at: new Date().toISOString(),
    account: { id: viewer.id, email: viewer.email },
    profile: viewer.profile,
    preferences: viewer.preferences,
    membership: viewer.membership,
  };
  for (const t of TABLES) data[t] = await db.list(t, { eq: { user_id: viewer.id } });
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="m2u-export-${new Date().toISOString().slice(0, 10)}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
