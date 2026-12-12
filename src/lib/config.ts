import "server-only";

/**
 * Central place that reports which external services are configured.
 * Nothing here should ever be sent to the browser except booleans.
 */
export const config = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  supabase: {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  },
  ai: {
    provider: (process.env.AI_PROVIDER ?? "none") as "anthropic" | "none",
    model: process.env.AI_MODEL ?? "claude-opus-5-5",
  },
  payments: {
    provider: (process.env.PAYMENTS_PROVIDER ?? "disabled") as "disabled" | "sandbox",
    webhookSecret: process.env.PAYMENTS_WEBHOOK_SECRET ?? "",
  },
  adminEmails: (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
};

export const isSupabaseConfigured = Boolean(config.supabase.url && config.supabase.anonKey);
export const isAIConfigured = config.ai.provider === "anthropic" && Boolean(process.env.ANTHROPIC_API_KEY);
export const isProduction = process.env.NODE_ENV === "production";

/** Demo mode = local JSON data store + local cookie auth. Never for production users. */
export const isDemoMode = !isSupabaseConfigured;

export function assertProductionSafety() {
  if (isProduction && isDemoMode && process.env.ALLOW_DEMO_IN_PRODUCTION !== "true") {
    throw new Error(
      "M2U Personality Buddy is running in demo mode in production. Configure Supabase (see README) or set ALLOW_DEMO_IN_PRODUCTION=true for a private preview.",
    );
  }
}
