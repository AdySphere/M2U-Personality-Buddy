import "server-only";
import { cache } from "react";
import { isProduction } from "@/lib/config";
import { getDb } from "@/lib/db";
import type { Perspective } from "@/lib/db/types";

export const getWorlds = cache(async () => {
  const db = await getDb();
  return db.list("growth_worlds", { eq: { is_published: true }, order: { column: "sort_order" } });
});

export const getWorld = cache(async (id: string) => {
  const db = await getDb();
  return db.first("growth_worlds", { eq: { id, is_published: true } });
});

export const getActivities = cache(async (worldId?: string) => {
  const db = await getDb();
  return db.list("activities", { eq: { is_published: true, ...(worldId ? { world_id: worldId } : {}) }, order: { column: "sort_order" } });
});

export const getActivity = cache(async (id: string) => {
  const db = await getDb();
  return db.first("activities", { eq: { id, is_published: true } });
});

export const getPlans = cache(async () => {
  const db = await getDb();
  return db.list("membership_plans", { eq: { is_active: true }, order: { column: "sort_order" } });
});

const visible = (p: Perspective) => !(isProduction && p.is_sample);

export const getPublishedPerspectives = cache(async () => {
  const db = await getDb();
  const rows = await db.list("perspectives", { eq: { status: "published" }, order: { column: "published_at", ascending: false } });
  return rows.filter(visible);
});

export const getPerspective = cache(async (slug: string) => {
  const db = await getDb();
  const row = await db.first("perspectives", { eq: { slug, status: "published" } });
  return row && visible(row) ? row : null;
});

export const getCategories = cache(async () => (await getDb()).list("content_categories", { order: { column: "name" } }));
