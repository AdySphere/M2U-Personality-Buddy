import "server-only";
import { cache } from "react";
import { isDemoMode } from "@/lib/config";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getDemoSessionUser } from "./demo-auth";

export interface AuthUser {
  id: string;
  email: string;
}

/** Verified identity of the current request, or null. Never trusts client-provided ids. */
export const getAuthUser = cache(async (): Promise<AuthUser | null> => {
  if (isDemoMode) return getDemoSessionUser();
  const supabase = await getSupabaseServerClient();
  // getUser() validates the JWT with Supabase Auth (unlike getSession()).
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return { id: data.user.id, email: data.user.email ?? "" };
});
