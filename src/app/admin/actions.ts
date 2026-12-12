"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { CompanySettings } from "@/content/company";
import { audit } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth/viewer";
import { getDb, getServiceDb } from "@/lib/db";
import { installDefaultContent } from "@/lib/db/seed";
import type { ActivityContent, Json, PlanLimits, Tier } from "@/lib/db/types";
import { applySubscriptionChange } from "@/lib/payments/apply";
import { slugify } from "@/lib/utils";

const str = (fd: FormData, k: string, max = 500) => String(fd.get(k) ?? "").trim().slice(0, max);
const bool = (fd: FormData, k: string) => fd.get(k) === "on";
const lines = (fd: FormData, k: string) => str(fd, k, 5000).split("\n").map((l) => l.trim()).filter(Boolean);
const optInt = (fd: FormData, k: string) => {
  const v = str(fd, k, 10);
  return v === "" ? null : Math.max(0, Math.floor(Number(v)) || 0);
};

/* ── Users (admin only) ─────────────────────────────────────────────────── */

export async function setUserPlanAction(formData: FormData) {
  const admin = await requireAdmin("admin");
  const userId = str(formData, "userId", 60);
  const plan = z.enum(["explorer", "growth", "opportunity"]).parse(formData.get("plan"));
  const months = Math.min(24, Math.max(1, Number(formData.get("months")) || 1));
  const db = (await getServiceDb()) ?? (await getDb());
  const end = new Date();
  end.setUTCMonth(end.getUTCMonth() + months);
  await applySubscriptionChange(db, {
    type: "admin.grant",
    userId,
    plan,
    interval: "none",
    status: "active",
    currentPeriodEnd: plan === "explorer" ? null : end.toISOString(),
    cancelAtPeriodEnd: false,
    provider: "manual",
    meta: { granted_by: admin.id, months },
  });
  await audit(db, admin.id, "membership.grant", "memberships", userId, { plan, months });
  revalidatePath("/admin/users");
}

export async function setAdminRoleAction(formData: FormData) {
  const admin = await requireAdmin("admin");
  const userId = str(formData, "userId", 60);
  const role = str(formData, "role", 10);
  if (userId === admin.id) redirect("/admin/users?self=1");
  const db = await getDb();
  if (role === "none") await db.remove("admin_users", { user_id: userId });
  else await db.upsert("admin_users", { user_id: userId, role: z.enum(["admin", "editor"]).parse(role) });
  await audit(db, admin.id, "admin.role.set", "admin_users", userId, { role });
  revalidatePath("/admin/users");
}

/* ── Plans (admin only) ─────────────────────────────────────────────────── */

export async function savePlanAction(formData: FormData) {
  const admin = await requireAdmin("admin");
  const id = z.enum(["explorer", "growth", "opportunity"]).parse(formData.get("id")) as Tier;
  const tracks = str(formData, "interviewTracks", 200);
  const limits: PlanLimits = {
    journalEntries: optInt(formData, "journalEntries"),
    activeGoals: optInt(formData, "activeGoals"),
    soraMessagesPerMonth: optInt(formData, "soraMessagesPerMonth") ?? 0,
    interviewTracks: tracks === "all" ? "all" : tracks.split(",").map((t) => t.trim()).filter(Boolean),
    practiceExercises: optInt(formData, "practiceExercises"),
    advancedInsights: bool(formData, "advancedInsights"),
  };
  const db = await getDb();
  await db.update("membership_plans", { id }, {
    name: str(formData, "name", 40),
    tagline: str(formData, "tagline", 120),
    monthly_price_aed: Math.max(0, Number(formData.get("monthly")) || 0),
    annual_price_aed: Math.max(0, Number(formData.get("annual")) || 0),
    features: lines(formData, "features").slice(0, 12),
    limits,
    is_active: bool(formData, "is_active"),
  });
  await audit(db, admin.id, "plan.update", "membership_plans", id, { limits: limits as unknown as Json });
  revalidatePath("/admin/plans");
  revalidatePath("/membership");
  redirect("/admin/plans?saved=1");
}

/* ── Worlds (editor+) ───────────────────────────────────────────────────── */

export async function saveWorldAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = str(formData, "id", 60);
  const db = await getDb();
  await db.update("growth_worlds", { id }, {
    title: str(formData, "title", 60),
    theme: str(formData, "theme", 120),
    tagline: str(formData, "tagline", 160),
    description: str(formData, "description", 1000),
    focus: str(formData, "focus", 300).split(",").map((f) => f.trim()).filter(Boolean).slice(0, 8),
    is_published: bool(formData, "is_published"),
  });
  await audit(db, admin.id, "world.update", "growth_worlds", id);
  revalidatePath("/", "layout");
  redirect("/admin/worlds?saved=1");
}

/* ── Activities (editor+) ───────────────────────────────────────────────── */

const prompt = z.object({ id: z.string().min(1).max(40), label: z.string().min(1).max(400), help: z.string().max(400).optional() });
const contentSchemas = {
  reflection: z.object({ intro: z.string().max(1000).optional(), prompts: z.array(prompt).min(1).max(10) }),
  select: z.object({ intro: z.string().max(1000).optional(), instruction: z.string().max(300), options: z.array(z.string().max(60)).min(2).max(40), min: z.number().int().min(1), max: z.number().int().min(1), followUp: z.array(prompt).max(10) }),
  tool: z.object({ intro: z.string().max(1000).optional(), href: z.string().regex(/^\/[a-z0-9\-/]*$/), cta: z.string().max(60) }),
};

export async function saveActivityAction(formData: FormData) {
  const admin = await requireAdmin();
  const isNew = formData.get("isNew") === "1";
  const kind = z.enum(["reflection", "select", "tool"]).parse(formData.get("kind"));
  let content: ActivityContent;
  try {
    content = contentSchemas[kind].parse(JSON.parse(str(formData, "content", 20000))) as ActivityContent;
  } catch {
    redirect(`/admin/activities/${isNew ? "new" : encodeURIComponent(str(formData, "id", 80))}?error=content`);
  }
  const db = await getDb();
  const world = await db.first("growth_worlds", { eq: { id: str(formData, "world_id", 60) } });
  if (!world) redirect("/admin/activities?error=world");
  const values = {
    title: str(formData, "title", 120),
    summary: str(formData, "summary", 400),
    world_id: world.id,
    kind,
    min_tier: z.enum(["explorer", "growth", "opportunity"]).parse(formData.get("min_tier")),
    duration_minutes: Math.min(120, Math.max(1, Number(formData.get("duration_minutes")) || 5)),
    sort_order: Number(formData.get("sort_order")) || 0,
    is_published: bool(formData, "is_published"),
    content,
  };
  let id = str(formData, "id", 80);
  if (isNew) {
    id = slugify(values.title) || `activity-${Date.now()}`;
    if (await db.first("activities", { eq: { id } })) id = `${id}-${Date.now().toString(36)}`;
    await db.insert("activities", { id, ...values });
  } else {
    await db.update("activities", { id }, values);
  }
  await audit(db, admin.id, isNew ? "activity.create" : "activity.update", "activities", id);
  revalidatePath("/", "layout");
  redirect("/admin/activities?saved=1");
}

/* ── Perspectives (editor+) ─────────────────────────────────────────────── */

export async function savePerspectiveAction(formData: FormData) {
  const admin = await requireAdmin();
  const db = await getDb();
  const id = str(formData, "id", 60);
  const status = z.enum(["draft", "published"]).parse(formData.get("status"));
  const contributor = str(formData, "contributor_name", 100) || null;
  const consent = bool(formData, "contributor_consent");
  const back = `/admin/perspectives/${id || "new"}`;
  if (status === "published" && contributor && !consent) redirect(`${back}?error=consent`);
  const media = str(formData, "media_url", 500);
  if (media && !/^https:\/\//.test(media)) redirect(`${back}?error=media`);
  const title = str(formData, "title", 160);
  const values = {
    title,
    kind: z.enum(["article", "interview", "conversation", "story"]).parse(formData.get("kind")),
    summary: str(formData, "summary", 400),
    body: str(formData, "body", 50000),
    category_id: str(formData, "category_id", 60) || null,
    contributor_name: contributor,
    contributor_role: str(formData, "contributor_role", 120) || null,
    contributor_consent: consent,
    media_url: media || null,
    is_sample: bool(formData, "is_sample"),
    status,
  };
  if (id) {
    const existing = await db.first("perspectives", { eq: { id } });
    if (!existing) redirect("/admin/perspectives");
    await db.update("perspectives", { id }, { ...values, published_at: status === "published" ? existing.published_at ?? new Date().toISOString() : existing.published_at });
    await audit(db, admin.id, "perspective.update", "perspectives", id, { status });
  } else {
    let slug = slugify(title) || `perspective-${Date.now()}`;
    if (await db.first("perspectives", { eq: { slug } })) slug = `${slug}-${Date.now().toString(36)}`;
    const row = await db.insert("perspectives", { ...values, slug, published_at: status === "published" ? new Date().toISOString() : null });
    await audit(db, admin.id, "perspective.create", "perspectives", row.id, { status });
  }
  revalidatePath("/", "layout");
  redirect("/admin/perspectives?saved=1");
}

export async function deletePerspectiveAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = str(formData, "id", 60);
  const db = await getDb();
  await db.remove("perspectives", { id });
  await audit(db, admin.id, "perspective.delete", "perspectives", id);
  revalidatePath("/", "layout");
  redirect("/admin/perspectives?deleted=1");
}

/* ── Messages (editor+) ─────────────────────────────────────────────────── */

export async function setMessageStatusAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = str(formData, "id", 60);
  const status = z.enum(["new", "handled"]).parse(formData.get("status"));
  const db = await getDb();
  await db.update("contact_messages", { id }, { status });
  await audit(db, admin.id, "message.status", "contact_messages", id, { status });
  revalidatePath("/admin/messages");
}

/* ── Settings (admin only) ──────────────────────────────────────────────── */

export async function saveCompanySettingsAction(formData: FormData) {
  const admin = await requireAdmin("admin");
  const value: CompanySettings = {
    legalName: "Adisphere Co",
    supportEmail: z.union([z.literal(""), z.email()]).catch("").parse(str(formData, "supportEmail", 254)),
    registeredAddress: str(formData, "registeredAddress", 300),
    registrationNumber: str(formData, "registrationNumber", 100),
    licenceDetails: str(formData, "licenceDetails", 300),
  };
  const db = await getDb();
  await db.upsert("platform_settings", { key: "company", value: value as unknown as Json });
  await audit(db, admin.id, "settings.company.update", "platform_settings", "company");
  revalidatePath("/", "layout");
  redirect("/admin/settings?saved=1");
}

export async function installContentAction(formData: FormData) {
  const admin = await requireAdmin("admin");
  const db = await getDb();
  const res = await installDefaultContent(db, { overwrite: formData.get("overwrite") === "on", includeSamples: formData.get("samples") === "on" });
  await audit(db, admin.id, "content.install", "platform", null, { created: res.created, overwrite: formData.get("overwrite") === "on" });
  revalidatePath("/", "layout");
  redirect(`/admin/settings?installed=${res.created}`);
}
