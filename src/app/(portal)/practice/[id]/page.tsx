import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { UpgradePrompt } from "@/components/portal/upgrade-prompt";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody } from "@/components/ui/card";
import { getExercise } from "@/content/practice";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { hasTier } from "@/lib/entitlements";
import { formatDate } from "@/lib/utils";
import { PracticeRunner } from "./practice-runner";

export const metadata: Metadata = { title: "Communication practice" };

export default async function PracticeExercisePage({ params }: PageProps<"/practice/[id]">) {
  const { id } = await params;
  const viewer = await requireViewer(`/practice/${id}`);
  const ex = getExercise(id);
  if (!ex) notFound();
  const allowed = hasTier(viewer.tier, ex.minTier);
  const db = await getDb();
  const history = allowed ? await db.list("communication_practice_sessions", { eq: { user_id: viewer.id, exercise_id: ex.id }, order: { column: "created_at", ascending: false }, limit: 5 }) : [];
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/practice" className="text-sm font-semibold text-teal-700 hover:underline">← Communication Practice</Link>
      <div className="mt-4 flex items-center gap-2"><Badge tone="teal">{ex.focus}</Badge><span className="text-sm text-slate-text">{ex.minutes} min</span></div>
      <h1 className="mt-2 text-3xl font-extrabold">{ex.title}</h1>
      <p className="mt-1 text-slate-text">{ex.summary}</p>
      <Card className="mt-6"><CardBody className="sm:p-8">{allowed ? <PracticeRunner exercise={ex} /> : <UpgradePrompt required={ex.minTier} />}</CardBody></Card>
      {history.length > 0 && (
        <section aria-labelledby="hist" className="mt-8">
          <h2 id="hist" className="text-lg font-bold">Previous practice</h2>
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-white text-sm">
            {history.map((h) => (
              <li key={h.id} className="flex flex-wrap justify-between gap-2 p-4">
                <span>{formatDate(h.created_at)}</span>
                <span className="text-slate-text">
                  {h.words_per_minute ? `${h.words_per_minute} wpm · ` : ""}
                  {Object.entries(h.self_assessment).map(([k, v]) => `${k} ${v}/5`).join(" · ") || "No ratings"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
