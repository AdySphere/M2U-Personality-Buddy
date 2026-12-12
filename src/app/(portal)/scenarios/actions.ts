"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getScenario, type ScenarioChoice } from "@/content/scenarios";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { hasTier } from "@/lib/entitlements";

const schema = z.object({
  scenarioId: z.string().max(60),
  path: z.array(z.object({ nodeId: z.string().max(20), choiceId: z.string().max(40) })).min(1).max(10),
  reflection: z.string().max(4000),
});

export async function saveScenarioAction(raw: z.input<typeof schema>): Promise<{ ok: boolean; error?: string }> {
  const viewer = await requireViewer();
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Couldn't save." };
  const scenario = getScenario(parsed.data.scenarioId);
  if (!scenario || !hasTier(viewer.tier, scenario.minTier)) return { ok: false, error: "This scenario isn't included in your plan." };
  // Validate the path walks the scenario graph from the start node.
  let expected: string | null = scenario.start;
  for (const step of parsed.data.path) {
    const node: (typeof scenario.nodes)[string] | undefined = expected ? scenario.nodes[expected] : undefined;
    const choice: ScenarioChoice | undefined = node?.choices.find((c) => c.id === step.choiceId);
    if (!node || step.nodeId !== node.id || !choice) return { ok: false, error: "That path doesn't match the scenario." };
    expected = choice.next;
  }
  const db = await getDb();
  await db.insert("scenario_sessions", { user_id: viewer.id, scenario_id: scenario.id, path: parsed.data.path, reflection: parsed.data.reflection.trim() });
  revalidatePath("/scenarios");
  revalidatePath("/dashboard");
  return { ok: true };
}
