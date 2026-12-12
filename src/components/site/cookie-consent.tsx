"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const KEY = "m2u_consent_v1";
const OPEN_EVENT = "m2u:open-cookie-settings";
type Consent = { analytics: boolean; decidedAt: string };

function readConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Consent) : null;
  } catch {
    return null;
  }
}

async function startAnalytics() {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;
  const { default: posthog } = await import("posthog-js");
  if (posthog.__loaded) {
    posthog.opt_in_capturing();
    return;
  }
  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://eu.i.posthog.com",
    person_profiles: "identified_only",
    autocapture: false,
    capture_pageview: "history_change",
    disable_session_recording: true,
    respect_dnt: true,
    mask_all_text: true,
    persistence: "localStorage",
  });
}

async function stopAnalytics() {
  if (!process.env.NEXT_PUBLIC_POSTHOG_KEY) return;
  const { default: posthog } = await import("posthog-js");
  if (posthog.__loaded) posthog.opt_out_capturing();
}

/** Strictly necessary cookies (sign-in session) are always on. Analytics only after opt-in. */
export function CookieConsent() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const consent = readConsent();
    // localStorage is only readable after hydration, so the banner opens from an effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!consent) setOpen(true);
    else if (consent.analytics) void startAnalytics();
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, []);

  const decide = (analytics: boolean) => {
    localStorage.setItem(KEY, JSON.stringify({ analytics, decidedAt: new Date().toISOString() } satisfies Consent));
    setOpen(false);
    if (analytics) void startAnalytics();
    else void stopAnalytics();
  };

  if (!open) return null;
  return (
    <div role="dialog" aria-modal="false" aria-labelledby="cookie-title" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-2xl border border-line bg-white p-5 shadow-lift animate-rise sm:inset-x-6">
      <h2 id="cookie-title" className="text-base font-bold">Your privacy choices</h2>
      <p className="mt-1.5 text-sm text-slate-text">
        We use essential cookies to keep you signed in. With your permission, we'd also use privacy-conscious analytics to understand which
        features help people most. No advertising cookies. <Link href="/legal/cookies" className="font-semibold text-teal-700 underline">Cookie Policy</Link>
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => decide(true)}>Allow analytics</Button>
        <Button size="sm" variant="outline" onClick={() => decide(false)}>Essential only</Button>
      </div>
    </div>
  );
}

export function CookieSettingsButton() {
  return (
    <button type="button" className="underline hover:text-white" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
      Cookie settings
    </button>
  );
}
