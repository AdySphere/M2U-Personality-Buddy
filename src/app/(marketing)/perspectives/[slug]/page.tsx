import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Section } from "@/components/site/section";
import { Badge } from "@/components/ui/badge";
import { Notice } from "@/components/ui/notice";
import { getPerspective } from "@/lib/repos/content";
import { formatDate } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/perspectives/[slug]">): Promise<Metadata> {
  const p = await getPerspective((await params).slug);
  return p ? { title: p.title, description: p.summary, openGraph: { type: "article", title: p.title, description: p.summary } } : {};
}

export default async function PerspectivePage({ params }: PageProps<"/perspectives/[slug]">) {
  const p = await getPerspective((await params).slug);
  if (!p) notFound();
  const isMedia = p.media_url && /^https:\/\//.test(p.media_url);
  return (
    <Section>
      <article className="mx-auto max-w-2xl">
        <Link href="/perspectives" className="text-sm font-semibold text-teal-700 hover:underline">← All Perspectives</Link>
        <div className="mt-6 flex flex-wrap gap-2">
          {p.is_sample && <Badge tone="warning">Sample content (development only)</Badge>}
          <Badge tone="maroon" className="capitalize">{p.kind}</Badge>
        </div>
        <h1 className="mt-4 text-4xl font-extrabold leading-tight">{p.title}</h1>
        <p className="mt-4 text-xl text-slate-text">{p.summary}</p>
        {(p.contributor_name || p.published_at) && (
          <p className="mt-6 border-y border-line py-4 text-sm text-slate-text">
            {p.contributor_name && <><span className="font-semibold text-navy-900">{p.contributor_name}</span>{p.contributor_role && `, ${p.contributor_role}`} · </>}
            {p.published_at && formatDate(p.published_at)}
          </p>
        )}
        {p.is_sample && <Notice tone="warning" className="mt-6">This is placeholder content to preview the layout. It is not a real story or testimonial.</Notice>}
        {isMedia && (
          <p className="mt-6"><a href={p.media_url!} rel="noopener noreferrer" target="_blank" className="font-semibold text-teal-700 underline">Listen or watch (opens in a new tab)</a></p>
        )}
        <div className="mt-8 space-y-5 text-lg leading-relaxed text-ink/85">
          {p.body.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}
        </div>
        {p.published_at && <p className="mt-10 text-xs text-slate-text">Published {formatDate(p.published_at)}</p>}
      </article>
    </Section>
  );
}
