import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { cache } from "react";
import { config } from "@/lib/config";

/** Request-scoped client acting as the signed-in user. All queries go through RLS. */
export const getSupabaseServerClient = cache(async (): Promise<SupabaseClient> => {
  const cookieStore = await cookies();
  return createServerClient(config.supabase.url, config.supabase.anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component: cookies are refreshed by proxy.ts instead.
        }
      },
    },
  });
});

/** Service-role client. Bypasses RLS: only for webhooks, account deletion and admin bootstrap.
 *  Never import from client components. Returns null when the key is not configured. */
export function getSupabaseServiceClient(): SupabaseClient | null {
  if (!config.supabase.serviceRoleKey) return null;
  return createClient(config.supabase.url, config.supabase.serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
