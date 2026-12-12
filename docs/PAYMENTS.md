# Payments

Real payments are **not active**. Prices on the Membership page are commercial hypotheses in AED and are labelled as such.

## How it fits together

- `src/lib/payments/types.ts` defines the `PaymentProvider` interface: `startCheckout`, `cancelAtPeriodEnd`, `resume`, `parseWebhook`.
- `src/lib/payments/providers.ts` picks the provider from `PAYMENTS_PROVIDER`:
  - `disabled` (default): upgrade buttons explain that paid plans are not open yet.
  - `sandbox`: a simulated checkout at `/settings/membership/sandbox-checkout` that can succeed or fail, plus an HMAC-signed webhook. It refuses to run in production unless `ALLOW_SANDBOX_PAYMENTS_IN_PRODUCTION=true`.
- `src/lib/payments/apply.ts` → `applySubscriptionChange()` is the **only** code that changes a membership. It records every change in `subscription_events`.
- Entitlements are decided on the server from the membership row (`src/lib/entitlements.ts`): active/trialing in period → plan; past_due → 7-day grace; cancelled → keeps access until the period ends; otherwise Explorer.

## Sandbox webhook

`POST /api/payments/webhook` with header `x-m2u-signature: hex(HMAC-SHA256(body, PAYMENTS_WEBHOOK_SECRET))` and a JSON body:

```json
{ "type": "renewed", "userId": "<uuid>", "plan": "growth", "interval": "month",
  "status": "active", "currentPeriodEnd": "2027-01-12T00:00:00.000Z", "cancelAtPeriodEnd": false }
```

Types: `checkout.completed`, `renewed`, `payment_failed`, `cancel_scheduled`, `cancel_reverted`, `ended`.

## Adding a real gateway

1. Confirm the business entity, gateway (one that supports AED and your licence), VAT treatment, refund policy and terms with professional advisers.
2. Implement `PaymentProvider` for the gateway: hosted checkout redirect, cancel/resume via its API, and `parseWebhook` that verifies the gateway's signature and maps its events onto `SubscriptionChange`.
3. Register it in `getPaymentProvider()` and set the gateway's keys as server-only environment variables. Never expose secret keys with `NEXT_PUBLIC_`.
4. Point the gateway's webhook at `/api/payments/webhook`. The route needs `SUPABASE_SERVICE_ROLE_KEY` to write memberships.
5. Test renewals, failed payments, cancellations and refunds in the gateway's test mode before going live.
