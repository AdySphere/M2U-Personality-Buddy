import { NextResponse } from "next/server";
import { getAIProvider } from "@/lib/ai";
import { isDemoMode } from "@/lib/config";
import { getPaymentProvider } from "@/lib/payments/providers";

export const dynamic = "force-dynamic";

/** Liveness/configuration check. Reports only booleans, never secrets. */
export async function GET() {
  return NextResponse.json({
    ok: true,
    mode: isDemoMode ? "demo" : "supabase",
    ai: Boolean(getAIProvider()),
    payments: getPaymentProvider().name,
  });
}
