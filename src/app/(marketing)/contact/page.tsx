import type { Metadata } from "next";
import { LifeBuoy, ShieldCheck } from "lucide-react";
import { PageHero, Section } from "@/components/site/section";
import { getCompanySettings } from "@/lib/settings";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = { title: "Contact", description: "Get in touch with the M2U Personality Buddy team." };

export default async function ContactPage() {
  const company = await getCompanySettings();
  return (
    <>
      <PageHero eyebrow="Contact" title="We'd love to hear from you.">
        Questions, feedback, privacy requests or ideas for Perspectives: send us a message.
      </PageHero>
      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <ContactForm />
          <aside className="space-y-5">
            <div className="rounded-2xl bg-mist p-6">
              <LifeBuoy aria-hidden className="h-5 w-5 text-teal-700" />
              <h2 className="mt-3 font-bold">Support</h2>
              <p className="mt-1 text-sm text-slate-text">
                {company.supportEmail ? <>Email us at <a className="font-semibold text-teal-700 underline" href={`mailto:${company.supportEmail}`}>{company.supportEmail}</a>, or use the form.</> : "Use the form and we'll reply by email."}
              </p>
            </div>
            <div className="rounded-2xl border border-maroon-800/20 bg-maroon-50 p-6">
              <ShieldCheck aria-hidden className="h-5 w-5 text-maroon-800" />
              <h2 className="mt-3 font-bold">If you need urgent help</h2>
              <p className="mt-1 text-sm text-slate-text">
                M2U Personality Buddy isn't a crisis or mental-health service. If you or someone else is in danger, contact local emergency services straight away
                (in the UAE, call 999 for police or 998 for an ambulance).
              </p>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
