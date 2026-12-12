import "server-only";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { config, isDemoMode } from "@/lib/config";
import { getDb, getServiceDb } from "@/lib/db";
import type { AdminRole, Membership, MembershipPlan, PlanLimits, Profile, Tier, UserPreferences } from "@/lib/db/types";
import { effectiveTier, limitsFor } from "@/lib/entitlements";
import { getAuthUser } from "./session";

export interface Viewer {
  id: string;
  email: string;
  profile: Profile;
  preferences: UserPreferences;
  membership: Membership | null;
  tier: Tier;
  limits: PlanLimits;
  plans: MembershipPlan[];
  adminRole: AdminRole | null;
}

async function ensureAdminBootstrap(userId: string, email: string) {
  if (!config.adminEmails.includes(email.toLowerCase())) return null;
  const service = await getServiceDb();
  if (!service) return null;
  const existing = await service.first("admin_users", { eq: { user_id: userId } });
  if (existing) return existing.role;
  await service.insert("admin_users", { user_id: userId, role: "admin" });
  await service.append("audit_logs", { actor_id: userId, action: "admin.bootstrap", target_type: "admin_users", target_id: userId, metadata: { via: "ADMIN_EMAILS" } });
  return "admin" as const;
}

/** The signed-in user with profile, membership and entitlements. Cached per request. */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const user = await getAuthUser();
  if (!user) return null;
  const db = await getDb();

  let profile = await db.first("profiles", { eq: { id: user.id } });
  if (!profile) {
    // Supabase creates this with a trigger; demo creates it at sign-up. This is a safety net.
    profile = await db.insert("profiles", { id: user.id, email: user.email });
  }
  let preferences = await db.first("user_preferences", { eq: { user_id: user.id } });
  if (!preferences) preferences = await db.upsert("user_preferences", { user_id: user.id });

  const [membership, plans, admin] = await Promise.all([
    db.first("memberships", { eq: { user_id: user.id } }),
    db.list("membership_plans", { order: { column: "sort_order" } }),
    db.first("admin_users", { eq: { user_id: user.id } }),
  ]);
  const adminRole = admin?.role ?? (await ensureAdminBootstrap(user.id, user.email));
  const tier = effectiveTier(membership);
  if (!profile.last_active_at || Date.now() - new Date(profile.last_active_at).getTime() > 3600_000) {
    const now = new Date().toISOString();
    await db.update("profiles", { id: user.id }, { last_active_at: now }).catch(() => undefined);
    profile = { ...profile, last_active_at: now };
  }

  return {
    id: user.id,
    email: user.email,
    profile,
    preferences,
    membership,
    tier,
    limits: limitsFor(tier, plans),
    plans,
    adminRole,
  };
});

export async function requireViewer(next?: string): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) redirect(next ? `/sign-in?next=${encodeURIComponent(next)}` : "/sign-in");
  return viewer;
}

/** Admin routes 404 for everyone else so their existence isn't revealed. */
export async function requireAdmin(minRole: AdminRole = "editor"): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer?.adminRole) notFound();
  if (minRole === "admin" && viewer.adminRole !== "admin") notFound();
  return viewer;
}

export const demoModeActive = isDemoMode;
