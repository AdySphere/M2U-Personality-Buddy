"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { fail, ok, zodFail } from "@/lib/actions-common";
import { deleteDemoAuthUser, destroyDemoSession } from "@/lib/auth/demo-auth";
import { requireViewer } from "@/lib/auth/viewer";
import { isDemoMode } from "@/lib/config";
import { getDb, getServiceDb } from "@/lib/db";
import type { TableName } from "@/lib/db/types";
import { addInterval, applySubscriptionChange } from "@/lib/payments/apply";
import { getPaymentProvider } from "@/lib/payments/providers";
import { getSupabaseServerClient, getSupabaseServiceClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/validation/forms";

export async function saveProfileAction(_: FormState, formData: FormData): Promise<FormState> {
  const viewer = await requireViewer();
  const parsed = z.object({ displayName: z.string().trim().min(1, "Enter a name.").max(60) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFail(parsed.error);
  const db = await getDb();
  await db.update("profiles", { id: viewer.id }, { display_name: parsed.data.displayName });
  revalidatePath("/", "layout");
  return ok("Profile saved.");
}

export async function savePreferencesAction(_: FormState, formData: FormData): Promise<FormState> {
  const viewer = await requireViewer();
  const db = await getDb();
  await db.update("user_preferences", { user_id: viewer.id }, {
    sora_save_history: formData.get("sora_save_history") === "on",
    product_emails: formData.get("product_emails") === "on",
    sora_use_personality: formData.get("sora_use_personality") === "on",
  });
  revalidatePath("/", "layout");
  return ok("Preferences saved.");
}

/* ── Membership ─────────────────────────────────────────────────────────── */

export async function startCheckoutAction(formData: FormData) {
  await requireViewer();
  const plan = z.enum(["growth", "opportunity"]).safeParse(formData.get("plan"));
  const interval = z.enum(["month", "year"]).safeParse(formData.get("interval"));
  if (!plan.success || !interval.success) redirect("/settings/membership?error=plan");
  const viewer = await requireViewer();
  const result = await getPaymentProvider().startCheckout({ userId: viewer.id, plan: plan.data, interval: interval.data });
  if (result.kind === "redirect") redirect(result.url);
  redirect("/settings/membership?unavailable=1");
}

export async function cancelMembershipAction() {
  const viewer = await requireViewer();
  const m = viewer.membership;
  if (!m || m.plan_id === "explorer") redirect("/settings/membership");
  const provider = getPaymentProvider();
  const res = await provider.cancelAtPeriodEnd({ userId: viewer.id, providerSubscriptionId: m.provider_subscription_id });
  if (!res.ok) redirect("/settings/membership?error=cancel");
  // Real providers confirm via webhook; the sandbox applies immediately.
  if (provider.name === "sandbox") {
    const service = await getServiceDb();
    if (!service) redirect("/settings/membership?error=service");
    await applySubscriptionChange(service, { type: "cancel_scheduled", userId: viewer.id, plan: m.plan_id, interval: m.billing_interval, status: "canceled", currentPeriodEnd: m.current_period_end, cancelAtPeriodEnd: true, provider: "sandbox" });
  }
  revalidatePath("/", "layout");
  redirect("/settings/membership?canceled=1");
}

export async function resumeMembershipAction() {
  const viewer = await requireViewer();
  const m = viewer.membership;
  if (!m || !m.cancel_at_period_end) redirect("/settings/membership");
  const provider = getPaymentProvider();
  const res = await provider.resume({ userId: viewer.id, providerSubscriptionId: m.provider_subscription_id });
  if (!res.ok) redirect("/settings/membership?error=resume");
  if (provider.name === "sandbox") {
    const service = await getServiceDb();
    if (!service) redirect("/settings/membership?error=service");
    await applySubscriptionChange(service, { type: "cancel_reverted", userId: viewer.id, plan: m.plan_id, interval: m.billing_interval, status: "active", currentPeriodEnd: m.current_period_end, cancelAtPeriodEnd: false, provider: "sandbox" });
  }
  revalidatePath("/", "layout");
  redirect("/settings/membership?resumed=1");
}

/** Sandbox only: simulates the provider confirming a checkout or a failed renewal. */
export async function sandboxCompleteAction(formData: FormData) {
  const viewer = await requireViewer();
  if (getPaymentProvider().name !== "sandbox") redirect("/settings/membership");
  const plan = z.enum(["growth", "opportunity"]).parse(formData.get("plan"));
  const interval = z.enum(["month", "year"]).parse(formData.get("interval"));
  const outcome = formData.get("outcome");
  const service = await getServiceDb();
  if (!service) redirect("/settings/membership?error=service");
  const periodEnd = addInterval(new Date(), interval).toISOString();
  if (outcome === "failed") {
    await applySubscriptionChange(service, { type: "payment_failed", userId: viewer.id, plan, interval, status: "past_due", currentPeriodEnd: new Date().toISOString(), cancelAtPeriodEnd: false, provider: "sandbox" });
    revalidatePath("/", "layout");
    redirect("/settings/membership?failed=1");
  }
  await applySubscriptionChange(service, { type: "checkout.completed", userId: viewer.id, plan, interval, status: "active", currentPeriodEnd: periodEnd, cancelAtPeriodEnd: false, provider: "sandbox", providerSubscriptionId: `sandbox_${viewer.id.slice(0, 8)}` });
  revalidatePath("/", "layout");
  redirect("/settings/membership?upgraded=1");
}

/* ── Privacy ────────────────────────────────────────────────────────────── */

const USER_TABLES: TableName[] = [
  "sora_messages", "sora_conversations", "goal_steps", "goals", "journal_entries", "activity_completions", "confidence_checkins",
  "interview_sessions", "communication_practice_sessions", "scenario_sessions", "usage_counters",
  "personality_insights", "identity_reflections", "personality_snapshots",
];

export async function deleteSoraHistoryAction() {
  const viewer = await requireViewer();
  const db = await getDb();
  await db.remove("sora_messages", { user_id: viewer.id });
  await db.remove("sora_conversations", { user_id: viewer.id });
  revalidatePath("/sora");
  redirect("/settings?sora_deleted=1");
}

export async function deleteAccountAction(_: FormState, formData: FormData): Promise<FormState> {
  const viewer = await requireViewer();
  if (String(formData.get("confirm") ?? "").trim() !== "DELETE") return fail("Type DELETE in capitals to confirm.");

  if (isDemoMode) {
    const db = await getDb();
    for (const t of USER_TABLES) await db.remove(t, { user_id: viewer.id });
    await db.remove("memberships", { user_id: viewer.id });
    await db.remove("user_preferences", { user_id: viewer.id });
    await db.remove("admin_users", { user_id: viewer.id });
    await db.remove("profiles", { id: viewer.id });
    await deleteDemoAuthUser(viewer.id);
    await destroyDemoSession();
    redirect("/?account_deleted=1");
  }

  const service = getSupabaseServiceClient();
  if (!service) return fail("Account deletion isn't available right now. Please contact us and we'll delete your account manually.");
  // Foreign keys cascade from auth.users, removing all personal data rows.
  const { error } = await service.auth.admin.deleteUser(viewer.id);
  if (error) return fail("We couldn't delete your account. Please try again or contact us.");
  await (await getSupabaseServerClient()).auth.signOut();
  redirect("/?account_deleted=1");
}
