import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { config, isProduction } from "@/lib/config";
import type { PaymentProvider, SubscriptionChange } from "./types";

/** Default: payments are switched off until a provider and compliance checks are approved. */
class DisabledProvider implements PaymentProvider {
  readonly name = "disabled";
  readonly live = false;
  async startCheckout() {
    return { kind: "unavailable" as const, message: "Paid memberships aren't available yet. We'll let you know when they launch." };
  }
  async cancelAtPeriodEnd() {
    return { ok: false, message: "Payments are not enabled." };
  }
  async resume() {
    return { ok: false, message: "Payments are not enabled." };
  }
  async parseWebhook() {
    return null;
  }
}

/**
 * Test-mode provider for development and staging. No money moves. Checkout is a
 * local page that simulates success or failure; webhooks are HMAC-signed with
 * PAYMENTS_WEBHOOK_SECRET so the webhook path can be tested end to end.
 */
class SandboxProvider implements PaymentProvider {
  readonly name = "sandbox";
  readonly live = false;
  async startCheckout({ plan, interval }: { plan: string; interval: string }) {
    return { kind: "redirect" as const, url: `/settings/membership/sandbox-checkout?plan=${plan}&interval=${interval}` };
  }
  async cancelAtPeriodEnd() {
    return { ok: true };
  }
  async resume() {
    return { ok: true };
  }
  async parseWebhook(request: Request): Promise<SubscriptionChange | null> {
    if (!config.payments.webhookSecret) return null;
    const body = await request.text();
    const sig = request.headers.get("x-m2u-signature") ?? "";
    const expected = createHmac("sha256", config.payments.webhookSecret).update(body).digest("hex");
    if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    let json: unknown;
    try {
      json = JSON.parse(body);
    } catch {
      return null;
    }
    const parsed = z
      .object({
        type: z.enum(["checkout.completed", "renewed", "payment_failed", "cancel_scheduled", "cancel_reverted", "ended"]),
        userId: z.string().uuid(),
        plan: z.enum(["explorer", "growth", "opportunity"]),
        interval: z.enum(["month", "year", "none"]),
        status: z.enum(["active", "trialing", "past_due", "canceled", "expired"]),
        currentPeriodEnd: z.string().datetime().nullable(),
        cancelAtPeriodEnd: z.boolean(),
      })
      .safeParse(json);
    return parsed.success ? { ...parsed.data, provider: "sandbox" } : null;
  }
}

export function getPaymentProvider(): PaymentProvider {
  if (config.payments.provider === "sandbox" && (!isProduction || process.env.ALLOW_SANDBOX_PAYMENTS_IN_PRODUCTION === "true")) {
    return new SandboxProvider();
  }
  // Add real providers here (e.g. a UAE-approved gateway) once the business,
  // provider and compliance requirements have been confirmed. See docs/PAYMENTS.md.
  return new DisabledProvider();
}
