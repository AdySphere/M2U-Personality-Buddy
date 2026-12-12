import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { PageHeader } from "@/components/portal/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { TIER_LABEL, TIER_RANK } from "@/content/plans";
import { requireViewer } from "@/lib/auth/viewer";
import { getPaymentProvider } from "@/lib/payments/providers";
import { cn, formatDate } from "@/lib/utils";
import { cancelMembershipAction, resumeMembershipAction, startCheckoutAction } from "../actions";

export const metadata: Metadata = { title: "Membership" };

const STATUS_TEXT = { active: "Active", trialing: "Trial", past_due: "Payment failed", canceled: "Cancelled", expired: "Expired" } as const;

export default async function MembershipSettingsPage({ searchParams }: PageProps<"/settings/membership">) {
  const viewer = await requireViewer("/settings/membership");
  const sp = await searchParams;
  const provider = getPaymentProvider();
  const m = viewer.membership;
  const paid = m && m.plan_id !== "explorer";

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/settings" className="text-sm font-semibold text-teal-700 hover:underline">← Settings</Link>
      <PageHeader title="Membership" className="mt-4" />
      {sp.upgraded && <Notice tone="success" className="mb-4">Your membership is active. Enjoy exploring further.</Notice>}
      {sp.canceled && <Notice tone="success" className="mb-4">Your membership will end at the end of the current period. You keep access until then.</Notice>}
      {sp.resumed && <Notice tone="success" className="mb-4">Your membership will continue.</Notice>}
      {sp.failed && <Notice tone="warning" className="mb-4">The payment didn't go through. You keep access for 7 days while you update your payment details.</Notice>}
      {sp.unavailable && <Notice tone="warning" className="mb-4">Paid memberships aren't available yet. We'll let you know when they launch.</Notice>}
      {sp.error && <Notice tone="error" className="mb-4">Something went wrong. Please try again{sp.error === "service" ? " (server is missing the Supabase service role key)" : ""}.</Notice>}
      {provider.name === "sandbox" && <Notice tone="warning" className="mb-4" title="Test mode">Payments are in sandbox mode. No real money is charged.</Notice>}

      <Card>
        <CardBody className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-text">Current plan</p>
            <p className="text-2xl font-extrabold text-navy-900">{TIER_LABEL[viewer.tier]}</p>
            {m && paid && (
              <p className="mt-1 text-sm text-slate-text">
                <Badge tone={m.status === "past_due" ? "warning" : m.cancel_at_period_end ? "maroon" : "teal"}>{m.cancel_at_period_end ? "Ends at period end" : STATUS_TEXT[m.status]}</Badge>{" "}
                {m.current_period_end && (m.cancel_at_period_end ? `Access until ${formatDate(m.current_period_end)}` : `${m.status === "past_due" ? "Payment was due" : "Renews"} ${formatDate(m.current_period_end)}`)}
                {m.billing_interval !== "none" && ` · billed ${m.billing_interval === "month" ? "monthly" : "annually"}`}
              </p>
            )}
          </div>
          {m && paid && !m.cancel_at_period_end && m.status !== "expired" && (
            <form action={cancelMembershipAction}><Button variant="danger" size="sm">Cancel membership</Button></form>
          )}
          {m && paid && m.cancel_at_period_end && <form action={resumeMembershipAction}><Button variant="outline" size="sm">Keep my membership</Button></form>}
        </CardBody>
      </Card>

      <h2 className="mb-4 mt-10 text-xl font-extrabold">Plans</h2>
      <p className="mb-5 text-sm text-slate-text">Prices are indicative and may change before paid plans launch.</p>
      <ul className="grid gap-4 md:grid-cols-3">
        {viewer.plans.map((plan) => {
          const current = plan.id === viewer.tier;
          return (
            <li key={plan.id} className={cn("flex flex-col rounded-[var(--radius-card)] border bg-white p-6 shadow-soft", current ? "border-teal-700 ring-2 ring-teal-700/20" : "border-line")}>
              <div className="flex items-center justify-between"><h3 className="text-lg font-extrabold">{plan.name}</h3>{current && <Badge tone="teal">Current</Badge>}</div>
              <p className="mt-2 text-sm text-slate-text">{plan.monthly_price_aed ? `AED ${plan.monthly_price_aed}/month or AED ${plan.annual_price_aed}/year` : "Free"}</p>
              <ul className="mt-4 flex-1 space-y-2 text-sm">{plan.features.map((f) => <li key={f} className="flex gap-2"><Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />{f}</li>)}</ul>
              {plan.id !== "explorer" && !current && TIER_RANK[plan.id] > TIER_RANK[viewer.tier] && (
                <div className="mt-5 grid gap-2">
                  {(["month", "year"] as const).map((interval) => (
                    <form key={interval} action={startCheckoutAction}>
                      <input type="hidden" name="plan" value={plan.id} />
                      <input type="hidden" name="interval" value={interval} />
                      <Button variant={interval === "month" ? "primary" : "outline"} size="sm" className="w-full">
                        {interval === "month" ? "Choose monthly" : "Choose annual"}
                      </Button>
                    </form>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
