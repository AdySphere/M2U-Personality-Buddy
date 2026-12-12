import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Notice } from "@/components/ui/notice";
import { getAuthUser } from "@/lib/auth/session";
import { isDemoMode } from "@/lib/config";
import { safeNext } from "@/lib/validation/forms";
import { SignInForm } from "../auth-forms";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  if (await getAuthUser()) redirect(next);
  return (
    <>
      <h1 className="text-3xl font-extrabold">Welcome back</h1>
      <p className="mt-2 text-slate-text">Sign in to continue your journey.</p>
      {sp.error === "link" && <Notice tone="error" className="mt-6">That link has expired or was already used. Please sign in or request a new one.</Notice>}
      <div className="mt-8"><SignInForm next={next} demo={isDemoMode} /></div>
      <p className="mt-8 text-sm text-slate-text">
        New to M2U Personality Buddy? <Link href="/sign-up" className="font-semibold text-teal-700 hover:underline">Create an account</Link>
      </p>
    </>
  );
}
