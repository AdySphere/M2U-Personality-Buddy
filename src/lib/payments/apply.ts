import "server-only";
import type { Db } from "@/lib/db";
import type { Json } from "@/lib/db/types";
import type { SubscriptionChange } from "./types";

/**
 * The only place memberships change. Must be called with a privileged Db
 * (service role in Supabase mode), because users cannot write memberships.
 */
export async function applySubscriptionChange(db: Db, change: SubscriptionChange) {
  const existing = await db.first("memberships", { eq: { user_id: change.userId } });
  const values = {
    plan_id: change.plan,
    status: change.status,
    billing_interval: change.interval,
    current_period_end: change.currentPeriodEnd,
    cancel_at_period_end: change.cancelAtPeriodEnd,
    provider: change.provider,
    provider_customer_id: change.providerCustomerId ?? existing?.provider_customer_id ?? null,
    provider_subscription_id: change.providerSubscriptionId ?? existing?.provider_subscription_id ?? null,
  };
  const membership = existing
    ? (await db.update("memberships", { id: existing.id }, values))[0]
    : await db.insert("memberships", { user_id: change.userId, ...values });
  await db.insert("subscription_events", {
    user_id: change.userId,
    membership_id: membership?.id ?? null,
    type: change.type,
    provider: change.provider,
    payload: { plan: change.plan, status: change.status, interval: change.interval, period_end: change.currentPeriodEnd, cancel_at_period_end: change.cancelAtPeriodEnd, ...(change.meta ?? {}) } as Json,
  });
  return membership;
}

export function addInterval(from: Date, interval: "month" | "year") {
  const d = new Date(from);
  if (interval === "month") d.setUTCMonth(d.getUTCMonth() + 1);
  else d.setUTCFullYear(d.getUTCFullYear() + 1);
  return d;
}
