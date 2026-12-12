import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { PageHero, Section } from "@/components/site/section";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { getCategories, getPublishedPerspectives } from "@/lib/repos/content";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Perspectives",
  description: "Stories, conversations and insights on confidence, communication and navigating unfamiliar environments.",
};

export default async function PerspectivesPage() {
  const [items, categories] = await Promise.all([getPublishedPerspectives(), getCategories()]);
  const catName = (id: string | null) => categories.find((c) => c.id === id)?.name;
  return (
    <>
      <PageHero eyebrow="Perspectives" title="Different journeys. Shared lessons.">
        Personal stories, conversations with professionals and insights on confidence, communication and opportunity. Every contribution is shared with consent.
      </PageHero>
      <Section>
        {items.length === 0 ? (
          <EmptyState icon={BookOpen} title="The first Perspectives are on their way">
            We're working with contributors on stories and conversations. They'll appear here once approved.
          </EmptyState>
        ) : (
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {items.map((p) => (
              <li key={p.id}>
                <Link href={`/perspectives/${p.slug}`} className="flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift">
                  <div className="flex flex-wrap gap-2">
                    {p.is_sample && <Badge tone="warning">Sample content</Badge>}
                    <Badge tone="maroon" className="capitalize">{p.kind}</Badge>
                    {catName(p.category_id) && <Badge>{catName(p.category_id)}</Badge>}
                  </div>
                  <h2 className="mt-4 text-xl font-bold">{p.title}</h2>
                  <p className="mt-2 flex-1 text-slate-text">{p.summary}</p>
                  {p.published_at && <p className="mt-4 text-xs text-slate-text">{formatDate(p.published_at)}</p>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}
