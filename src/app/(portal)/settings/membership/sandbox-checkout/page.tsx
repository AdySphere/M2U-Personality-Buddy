import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { TIER_LABEL } from "@/content/plans";
import { requireViewer } from "@/lib/auth/viewer";
import { getPaymentProvider } from "@/lib/payments/providers";
import { sandboxCompleteAction } from "../../actions";

export const metadata: Metadata = { title: "Test checkout" };

export default async function SandboxCheckoutPage({ searchParams }: PageProps<"/settings/membership/sandbox-checkout">) {
  await requireViewer();
  if (getPaymentProvider().name !== "sandbox") notFound();
  const sp = await searchParams;
  const plan = sp.plan === "growth" || sp.plan === "opportunity" ? sp.plan : null;
  const interval = sp.interval === "month" || sp.interval === "year" ? sp.interval : null;
  if (!plan || !interval) notFound();
  return (
    <div className="mx-auto max-w-lg">
      <Card>
        <CardBody className="space-y-5 sm:p-8">
          <Notice tone="warning" title="Sandbox checkout">This simulates a payment provider. No card details are collected and no money moves.</Notice>
          <p className="text-lg">Subscribe to <strong>{TIER_LABEL[plan]}</strong>, billed {interval === "month" ? "monthly" : "annually"}.</p>
          <div className="flex flex-wrap gap-2">
            {(["success", "failed"] as const).map((outcome) => (
              <form key={outcome} action={sandboxCompleteAction}>
                <input type="hidden" name="plan" value={plan} />
                <input type="hidden" name="interval" value={interval} />
                <input type="hidden" name="outcome" value={outcome} />
                <Button variant={outcome === "success" ? "teal" : "outline"}>{outcome === "success" ? "Simulate successful payment" : "Simulate failed payment"}</Button>
              </form>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
