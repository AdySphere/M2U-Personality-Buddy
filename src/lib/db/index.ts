import "server-only";
import { isDemoMode } from "@/lib/config";
import { getSupabaseServerClient, getSupabaseServiceClient } from "@/lib/supabase/server";
import { demoStore } from "./demo-store";
import { ensureDemoSeed } from "./seed";
import type { Db } from "./store";
import { SupabaseStore } from "./supabase-store";

/** Data access as the current request's user (RLS applies in Supabase mode). */
export async function getDb(): Promise<Db> {
  if (isDemoMode) {
    await ensureDemoSeed();
    return demoStore;
  }
  return new SupabaseStore(await getSupabaseServerClient());
}

/** Privileged data access for trusted server code paths only (webhooks, deletion). */
export async function getServiceDb(): Promise<Db | null> {
  if (isDemoMode) {
    await ensureDemoSeed();
    return demoStore;
  }
  const client = getSupabaseServiceClient();
  return client ? new SupabaseStore(client) : null;
}

export type { Db } from "./store";
