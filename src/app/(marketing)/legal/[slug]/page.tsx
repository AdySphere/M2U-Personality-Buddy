import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero, Section } from "@/components/site/section";
import { Notice } from "@/components/ui/notice";
import { LEGAL_DOCS } from "@/content/legal";

export function generateStaticParams() {
  return LEGAL_DOCS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/legal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const doc = LEGAL_DOCS.find((d) => d.slug === slug);
  return doc ? { title: doc.title, description: doc.summary } : {};
}

export default async function LegalPage({ params }: PageProps<"/legal/[slug]">) {
  const { slug } = await params;
  const doc = LEGAL_DOCS.find((d) => d.slug === slug);
  if (!doc) notFound();
  return (
    <>
      <PageHero eyebrow="Legal" title={doc.title}>{doc.summary}</PageHero>
      <Section>
        <div className="mx-auto max-w-2xl">
          <Notice tone="warning" title="Draft for review">
            This is an initial draft and must be reviewed by a qualified legal professional before M2U Personality Buddy launches publicly.
          </Notice>
          <div className="mt-10 space-y-10">
            {doc.sections.map((s) => (
              <section key={s.heading}>
                <h2 className="text-xl font-extrabold">{s.heading}</h2>
                <div className="mt-3 space-y-3 leading-relaxed text-slate-text">
                  {s.body.map((p, i) => <p key={i}>{p}</p>)}
                </div>
              </section>
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}
