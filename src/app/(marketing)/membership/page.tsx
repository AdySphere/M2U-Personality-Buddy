import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Section } from "@/components/site/section";
import { buttonVariants } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { getAuthUser } from "@/lib/auth/session";
import { getPlans } from "@/lib/repos/content";
import { cn } from "@/lib/utils";
import { PlanGrid } from "./plan-grid";

export const metadata: Metadata = {
  title: "Membership",
  description: "Start free with Explorer, or go deeper with Growth and Opportunity memberships.",
};

export default async function MembershipPage() {
  const [plans, user] = await Promise.all([getPlans(), getAuthUser()]);
  return (
    <>
      <PageHero eyebrow="Membership" title="Grow at the pace that suits you.">
        Start free. Upgrade only if and when it's useful. Your reflections and progress stay yours whichever plan you choose.
      </PageHero>
      <Section>
        <Notice tone="warning" title="Pricing preview" className="mb-10">
          Paid memberships are not available yet. The prices below are indicative and may change before launch. You won't be charged anything today.
        </Notice>
        <PlanGrid
          plans={plans.map((p) => ({ id: p.id, name: p.name, tagline: p.tagline, monthly: p.monthly_price_aed, annual: p.annual_price_aed, features: p.features }))}
          ctaHref={user ? "/settings/membership" : "/sign-up"}
        />
        <div className="mt-10 rounded-[var(--radius-card)] border border-maroon-800/20 bg-maroon-50 p-8">
          <p className="eyebrow !text-maroon-800">Coming later</p>
          <h2 className="mt-2 text-2xl font-extrabold">Signature experiences</h2>
          <p className="mt-2 max-w-2xl text-slate-text">
            Future premium digital experiences, indicatively AED 499–1,499, subject to product design and any required approvals. Nothing to buy yet.
          </p>
        </div>
      </Section>
      <Section className="bg-mist" labelledBy="faq">
        <h2 id="faq" className="text-3xl font-extrabold">Questions</h2>
        <dl className="mt-8 grid gap-6 md:grid-cols-2">
          {[
            ["Can I start for free?", "Yes. Explorer is free and includes your dashboard, selected exercises in every world, a journal and SORA conversations."],
            ["Is this a course or a school?", "No. M2U Personality Buddy is a personal development space for reflection and practice. It isn't an accredited educational institution, admissions service or employment agency."],
            ["Can I cancel?", "When paid plans launch, you'll be able to cancel at any time from your settings. You'll keep access until the end of the period you've paid for."],
            ["What happens to my data if I leave?", "You can export or delete your data at any time from Settings."],
          ].map(([q, a]) => (
            <div key={q} className="rounded-2xl bg-white p-6 shadow-soft">
              <dt className="font-bold text-navy-900">{q}</dt>
              <dd className="mt-2 text-slate-text">{a}</dd>
            </div>
          ))}
        </dl>
        <Link href="/contact" className={cn(buttonVariants({ variant: "outline" }), "mt-8")}>Ask us something else</Link>
      </Section>
    </>
  );
}
