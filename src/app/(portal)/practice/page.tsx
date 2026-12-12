import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";
import { PageHeader } from "@/components/portal/page-header";
import { Badge } from "@/components/ui/badge";
import { PRACTICE_EXERCISES } from "@/content/practice";
import { TIER_LABEL } from "@/content/plans";
import { requireViewer } from "@/lib/auth/viewer";
import { hasTier } from "@/lib/entitlements";

export const metadata: Metadata = { title: "Communication Practice" };

export default async function PracticePage() {
  const viewer = await requireViewer("/practice");
  return (
    <>
      <PageHeader eyebrow="Find Your Voice" title="Communication Practice Studio">
        Guided speaking exercises for clarity, pace, intonation and structure. Every accent is welcome: the goal is to feel clear and comfortable, not to sound like anyone else.
      </PageHeader>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PRACTICE_EXERCISES.map((ex) => (
          <li key={ex.id}>
            <Link href={`/practice/${ex.id}`} className="flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-soft transition hover:shadow-lift">
              <div className="flex items-center justify-between">
                <Badge tone="teal">{ex.focus}</Badge>
                {!hasTier(viewer.tier, ex.minTier) && <span className="inline-flex items-center gap-1 text-xs font-semibold text-maroon-800"><Lock aria-hidden className="h-3 w-3" />{TIER_LABEL[ex.minTier]}</span>}
              </div>
              <h2 className="mt-3 font-bold text-navy-900">{ex.title}</h2>
              <p className="mt-1 flex-1 text-sm text-slate-text">{ex.summary}</p>
              <p className="mt-3 text-xs text-slate-text">{ex.minutes} min{ex.passage ? " · includes pace check" : ""}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
