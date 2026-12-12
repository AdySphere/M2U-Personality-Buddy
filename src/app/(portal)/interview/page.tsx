import type { Metadata } from "next";
import Link from "next/link";
import { Briefcase, Lock } from "lucide-react";
import { PageHeader } from "@/components/portal/page-header";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { INTERVIEW_TRACKS } from "@/content/interview";
import { TIER_LABEL } from "@/content/plans";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { canUseInterviewTrack } from "@/lib/entitlements";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Interview Lab" };

export default async function InterviewPage() {
  const viewer = await requireViewer("/interview");
  const db = await getDb();
  const sessions = await db.list("interview_sessions", { eq: { user_id: viewer.id }, order: { column: "created_at", ascending: false }, limit: 10 });
  return (
    <>
      <PageHeader eyebrow="Get Opportunity Ready" title="Interview Lab">
        Practise real questions, structure your answers and get feedback on clarity and relevance. Practice is private to you.
      </PageHeader>
      <ul className="grid gap-4 md:grid-cols-2">
        {INTERVIEW_TRACKS.map((t) => {
          const allowed = canUseInterviewTrack(viewer.limits, t.id);
          return (
            <li key={t.id}>
              <Link href={`/interview/${t.id}`} className="flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-soft transition hover:shadow-lift">
                <div className="flex items-center justify-between">
                  <Badge tone="teal">{t.questions.length} questions</Badge>
                  {!allowed && <span className="inline-flex items-center gap-1 text-xs font-semibold text-maroon-800"><Lock aria-hidden className="h-3 w-3" /> {TIER_LABEL[t.minTier]}</span>}
                </div>
                <h2 className="mt-4 text-xl font-extrabold">{t.title}</h2>
                <p className="mt-1 text-sm text-slate-text">{t.summary}</p>
              </Link>
            </li>
          );
        })}
      </ul>
      <section aria-labelledby="past" className="mt-10">
        <h2 id="past" className="mb-4 text-xl font-extrabold">Past sessions</h2>
        {sessions.length === 0 ? (
          <EmptyState icon={Briefcase} title="No sessions yet">Your saved practice sessions will appear here so you can see how your answers develop.</EmptyState>
        ) : (
          <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
            {sessions.map((s) => (
              <li key={s.id}>
                <Link href={`/interview/session/${s.id}`} className="flex items-center justify-between gap-3 p-4 hover:bg-mist/60">
                  <span className="font-semibold text-navy-900">{INTERVIEW_TRACKS.find((t) => t.id === s.track)?.title ?? s.track}</span>
                  <span className="text-sm text-slate-text">{s.answers.length} answers · {formatDate(s.created_at)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
