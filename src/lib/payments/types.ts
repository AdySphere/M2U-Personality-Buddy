import type { BillingInterval, MembershipStatus, Tier } from "@/lib/db/types";

/** Normalised subscription event. Every provider adapter translates its webhooks into this. */
export interface SubscriptionChange {
  type: "checkout.completed" | "renewed" | "payment_failed" | "cancel_scheduled" | "cancel_reverted" | "ended" | "admin.grant";
  userId: string;
  plan: Tier;
  interval: BillingInterval;
  status: MembershipStatus;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  provider: string;
  providerCustomerId?: string | null;
  providerSubscriptionId?: string | null;
  /** Non-sensitive metadata only. Never store card details. */
  meta?: Record<string, string | number | boolean | null>;
}

export type CheckoutResult = { kind: "redirect"; url: string } | { kind: "unavailable"; message: string };

export interface PaymentProvider {
  readonly name: string;
  /** True only when real money can move. */
  readonly live: boolean;
  startCheckout(args: { userId: string; plan: Exclude<Tier, "explorer">; interval: "month" | "year" }): Promise<CheckoutResult>;
  /** Ask the provider to cancel at period end. The webhook (or adapter) then reports the change. */
  cancelAtPeriodEnd(args: { userId: string; providerSubscriptionId: string | null }): Promise<{ ok: boolean; message?: string }>;
  resume(args: { userId: string; providerSubscriptionId: string | null }): Promise<{ ok: boolean; message?: string }>;
  /** Verify and translate an incoming webhook. Returns null if the signature is invalid. */
  parseWebhook(request: Request): Promise<SubscriptionChange | null>;
}
