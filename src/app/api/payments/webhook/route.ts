import { NextResponse } from "next/server";
import { getServiceDb } from "@/lib/db";
import { applySubscriptionChange } from "@/lib/payments/apply";
import { getPaymentProvider } from "@/lib/payments/providers";

/** Payment provider webhook. Signature verification happens in the provider adapter. */
export async function POST(request: Request) {
  const provider = getPaymentProvider();
  if (provider.name === "disabled") return NextResponse.json({ error: "Payments are not enabled" }, { status: 404 });
  const change = await provider.parseWebhook(request);
  if (!change) return NextResponse.json({ error: "Invalid signature or payload" }, { status: 400 });
  const db = await getServiceDb();
  if (!db) return NextResponse.json({ error: "Service role not configured" }, { status: 503 });
  await applySubscriptionChange(db, change);
  return NextResponse.json({ received: true });
}
