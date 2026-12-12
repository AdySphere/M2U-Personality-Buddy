import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "../auth-forms";

export const metadata: Metadata = { title: "Reset password", robots: { index: false } };

export default function ResetPasswordPage() {
  return (
    <>
      <h1 className="text-3xl font-extrabold">Reset your password</h1>
      <p className="mt-2 text-slate-text">We'll email you a secure link.</p>
      <div className="mt-8"><ResetPasswordForm /></div>
      <p className="mt-8 text-sm"><Link href="/sign-in" className="font-semibold text-teal-700 hover:underline">Back to sign in</Link></p>
    </>
  );
}
