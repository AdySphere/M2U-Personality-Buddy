"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { config, isDemoMode } from "@/lib/config";
import { createDemoSession, demoSignIn, demoSignUp, destroyDemoSession } from "@/lib/auth/demo-auth";
import { demoStore } from "@/lib/db/demo-store";
import { ensureDemoSeed } from "@/lib/db/seed";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { safeNext, type FormState } from "@/lib/validation/forms";

const signUpSchema = z.object({
  displayName: z.string().trim().min(1, "Tell us what to call you.").max(60),
  email: z.email("Enter a valid email address.").max(254),
  password: z.string().min(10, "Use at least 10 characters.").max(128),
  ageConfirmed: z.literal("on", { error: "M2U Personality Buddy is currently for people aged 18 and over." }),
  termsAccepted: z.literal("on", { error: "Please accept the Terms of Use and Privacy Policy." }),
});

const signInSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

async function limit(kind: string) {
  const ip = await clientIp();
  return rateLimit(`auth:${kind}:${ip}`, 10, 10 * 60_000);
}

export async function signUpAction(_: FormState, formData: FormData): Promise<FormState> {
  if (!(await limit("signup")).ok) return { status: "error", message: "Too many attempts. Please wait a few minutes and try again." };
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", fieldErrors: z.flattenError(parsed.error).fieldErrors };
  const { displayName, email, password } = parsed.data;
  const now = new Date().toISOString();

  if (isDemoMode) {
    await ensureDemoSeed();
    const res = await demoSignUp(email, password);
    if ("error" in res) return { status: "error", message: res.error };
    const id = res.user.id;
    await demoStore.insert("profiles", { id, email: res.user.email, display_name: displayName, age_confirmed_at: now });
    await demoStore.insert("user_preferences", { user_id: id });
    await demoStore.insert("memberships", { user_id: id, plan_id: "explorer", status: "active", billing_interval: "none", provider: "none" });
    await createDemoSession(id);
    redirect("/onboarding");
  }

  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${config.siteUrl}/auth/callback?next=/onboarding`,
      data: { display_name: displayName, age_confirmed: true },
    },
  });
  if (error) return { status: "error", message: error.message };
  if (!data.session) {
    return { status: "success", message: "Check your inbox to confirm your email address, then sign in." };
  }
  redirect("/onboarding");
}

export async function signInAction(_: FormState, formData: FormData): Promise<FormState> {
  if (!(await limit("signin")).ok) return { status: "error", message: "Too many attempts. Please wait a few minutes and try again." };
  const parsed = signInSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", fieldErrors: z.flattenError(parsed.error).fieldErrors };
  const next = safeNext(formData.get("next"));

  if (isDemoMode) {
    await ensureDemoSeed();
    const res = await demoSignIn(parsed.data.email, parsed.data.password);
    if ("error" in res) return { status: "error", message: res.error };
    await createDemoSession(res.user.id);
    redirect(next);
  }

  const supabase = await getSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { status: "error", message: "That email and password combination didn't work." };
  redirect(next);
}

export async function signOutAction() {
  if (isDemoMode) await destroyDemoSession();
  else await (await getSupabaseServerClient()).auth.signOut();
  redirect("/");
}

export async function resetPasswordAction(_: FormState, formData: FormData): Promise<FormState> {
  if (!(await limit("reset")).ok) return { status: "error", message: "Too many attempts. Please wait and try again." };
  const parsed = z.object({ email: z.email("Enter a valid email address.") }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", fieldErrors: z.flattenError(parsed.error).fieldErrors };
  if (isDemoMode) return { status: "error", message: "Password reset emails need Supabase to be configured. In demo mode, create a new demo account instead." };
  const supabase = await getSupabaseServerClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, { redirectTo: `${config.siteUrl}/auth/callback?next=/settings` });
  // Same response whether or not the account exists.
  return { status: "success", message: "If an account exists for that email, a reset link is on its way." };
}
