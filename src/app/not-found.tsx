import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { buttonVariants } from "@/components/ui/button";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center bg-mist px-6">
      <div className="max-w-md text-center">
        <Link href="/" aria-label="M2U Personality Buddy home" className="inline-block"><Logo /></Link>
        <p className="eyebrow mt-10">404</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-navy-900">This page isn&apos;t here</h1>
        <p className="mt-3 text-slate-text">
          It may have moved, or the link may be incomplete. Every path has a few wrong turns. Let&apos;s get you back on yours.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonVariants({ variant: "primary" })}>Go to home</Link>
          <Link href="/dashboard" className={buttonVariants({ variant: "outline" })}>Open your dashboard</Link>
        </div>
      </div>
    </main>
  );
}
