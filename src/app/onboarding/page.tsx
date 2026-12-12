import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { DemoBanner } from "@/components/site/demo-banner";
import { requireViewer } from "@/lib/auth/viewer";
import { OnboardingFlow } from "./onboarding-flow";
import { saveOnboardingAction } from "./actions";

export const metadata: Metadata = { title: "Welcome", robots: { index: false } };

export default async function OnboardingPage() {
  const viewer = await requireViewer("/onboarding");
  const p = viewer.profile;
  return (
    <div className="min-h-dvh bg-mist">
      <DemoBanner />
      <main id="main" className="mx-auto max-w-2xl px-4 py-10 sm:py-16">
        <Link href="/dashboard" aria-label="M2U Personality Buddy dashboard"><Logo /></Link>
        <h1 className="mt-10 text-3xl font-extrabold sm:text-4xl">Welcome{p.display_name ? `, ${p.display_name}` : ""}.</h1>
        <p className="mt-2 text-lg text-slate-text">Three quick questions help us suggest where to start. Every question is optional.</p>
        <div className="mt-8">
          <OnboardingFlow mode="first" initial={{ focus: p.focus_areas, opps: p.opportunities, conf: p.confidence_areas }} />
        </div>
        <form action={saveOnboardingAction} className="mt-6 text-center">
          <button className="text-sm font-semibold text-slate-text underline hover:text-navy-900">Skip all and go to my dashboard</button>
        </form>
      </main>
    </div>
  );
}
