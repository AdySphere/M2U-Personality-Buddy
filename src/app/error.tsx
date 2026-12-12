"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button, buttonVariants } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Sentry (when configured) captures server errors via instrumentation; log the digest only.
    console.error("[m2u] page error", error.digest ?? "");
  }, [error]);

  return (
    <main id="main" className="grid min-h-[70dvh] place-items-center px-6">
      <div className="max-w-md text-center" role="alert">
        <p className="eyebrow">Something went wrong</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-navy-900">We couldn&apos;t load this page</h1>
        <p className="mt-3 text-slate-text">Your saved work is safe. Please try again, and if it keeps happening, let us know.</p>
        {error.digest && <p className="mt-2 text-xs text-slate-text">Reference: {error.digest}</p>}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button onClick={reset}>Try again</Button>
          <Link href="/contact" className={buttonVariants({ variant: "outline" })}>Contact us</Link>
        </div>
      </div>
    </main>
  );
}
