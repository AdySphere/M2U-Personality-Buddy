import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth/session";
import { SignUpForm } from "../auth-forms";

export const metadata: Metadata = { title: "Create your account", description: "Start your M2U Personality Buddy journey. Free to begin." };

export default async function SignUpPage() {
  if (await getAuthUser()) redirect("/dashboard");
  return (
    <>
      <h1 className="text-3xl font-extrabold">Start your journey</h1>
      <p className="mt-2 text-slate-text">Free to begin. We only ask for what we need.</p>
      <div className="mt-8"><SignUpForm /></div>
      <p className="mt-8 text-sm text-slate-text">
        Already have an account? <Link href="/sign-in" className="font-semibold text-teal-700 hover:underline">Sign in</Link>
      </p>
    </>
  );
}
