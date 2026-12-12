import "server-only";
import { DEFAULT_ACTIVITIES } from "@/content/activities";
import { DEFAULT_COMPANY } from "@/content/company";
import { DEFAULT_CATEGORIES, SAMPLE_PERSPECTIVES } from "@/content/perspectives";
import { DEFAULT_PLANS } from "@/content/plans";
import { DEFAULT_WORLDS } from "@/content/worlds";
import type { Db } from "./store";
import type { Json } from "./types";

/**
 * Installs the default worlds, activities, plans and categories.
 * Existing rows are left untouched unless overwrite is true, so admin edits are preserved.
 */
export async function installDefaultContent(db: Db, { overwrite = false, includeSamples = true } = {}) {
  let created = 0;
  const put = async <T extends Parameters<Db["upsert"]>[0]>(table: T, key: string, keyValue: string, row: Parameters<Db["upsert"]>[1]) => {
    const existing = await db.first(table, { eq: { [key]: keyValue } });
    if (!existing) {
      await db.insert(table, row as never);
      created++;
    } else if (overwrite) {
      await db.update(table, { [key]: keyValue }, row as never);
    }
  };
  for (const plan of DEFAULT_PLANS) await put("membership_plans", "id", plan.id, plan as never);
  for (const world of DEFAULT_WORLDS) await put("growth_worlds", "id", world.id, world as never);
  for (const activity of DEFAULT_ACTIVITIES) await put("activities", "id", activity.id, activity as never);
  for (const cat of DEFAULT_CATEGORIES) await put("content_categories", "id", cat.id, cat as never);
  if (includeSamples) for (const p of SAMPLE_PERSPECTIVES) await put("perspectives", "slug", p.slug, p as never);
  const company = await db.first("platform_settings", { eq: { key: "company" } });
  if (!company) {
    await db.insert("platform_settings", { key: "company", value: DEFAULT_COMPANY as unknown as Json });
    created++;
  }
  return { created };
}

let seeding: Promise<void> | null = null;

/** Demo mode only: make sure the local store has content on first run. */
export function ensureDemoSeed(): Promise<void> {
  if (!seeding) {
    seeding = (async () => {
      const { demoStore } = await import("./demo-store");
      const data = await demoStore.raw();
      if (data.seeded) return;
      await installDefaultContent(demoStore);
      data.seeded = true;
      await demoStore.persist();
    })();
  }
  return seeding;
}
