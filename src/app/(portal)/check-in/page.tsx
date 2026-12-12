import type { Metadata } from "next";
import { PageHeader } from "@/components/portal/page-header";
import { Card, CardBody } from "@/components/ui/card";
import { CONFIDENCE_SITUATIONS } from "@/content/onboarding";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { CheckinForm } from "./checkin-form";

export const metadata: Metadata = { title: "Confidence check-in" };

export default async function CheckinPage() {
  const viewer = await requireViewer("/check-in");
  const db = await getDb();
  const history = await db.list("confidence_checkins", { eq: { user_id: viewer.id }, order: { column: "created_at", ascending: false }, limit: 8 });
  const first = history.at(-1);
  const latest = history[0];

  return (
    <>
      <PageHeader eyebrow="Become Yourself" title="Confidence check-in">
        A quick, private reflection on how confident you feel right now. It's for noticing change over time, not a test or diagnosis.
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card><CardBody className="sm:p-8"><CheckinForm highlight={viewer.profile.confidence_areas} /></CardBody></Card>
        <Card>
          <CardBody>
            <h2 className="text-lg font-bold">Your check-ins over time</h2>
            {history.length === 0 ? (
              <p className="mt-3 text-sm text-slate-text">After your first check-in, you'll see your ratings here and how they change.</p>
            ) : (
              <>
                {history.length > 1 && first && latest && (
                  <p className="mt-2 text-sm text-slate-text">Comparing your first ({formatDate(first.created_at)}) and latest ({formatDate(latest.created_at)}) check-ins.</p>
                )}
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <caption className="sr-only">Confidence ratings from 1 (not yet) to 5 (very)</caption>
                    <thead>
                      <tr className="border-b border-line text-xs uppercase tracking-wider text-slate-text">
                        <th scope="col" className="py-2 pr-3 font-semibold">Situation</th>
                        {history.length > 1 && <th scope="col" className="py-2 pr-3 font-semibold">First</th>}
                        <th scope="col" className="py-2 font-semibold">Latest</th>
                      </tr>
                    </thead>
                    <tbody>
                      {CONFIDENCE_SITUATIONS.map((s) => {
                        const a = first?.ratings[s.id];
                        const b = latest?.ratings[s.id];
                        const delta = a && b ? b - a : 0;
                        return (
                          <tr key={s.id} className="border-b border-line/60">
                            <th scope="row" className="py-2.5 pr-3 font-medium text-navy-900">{s.label}</th>
                            {history.length > 1 && <td className="py-2.5 pr-3 text-slate-text">{a ?? "–"}</td>}
                            <td className="py-2.5 font-bold text-navy-900">
                              {b ?? "–"}
                              {history.length > 1 && delta !== 0 && (
                                <span className={delta > 0 ? "ml-2 text-xs font-semibold text-teal-700" : "ml-2 text-xs font-semibold text-slate-text"}>
                                  {delta > 0 ? `+${delta}` : delta}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 text-xs text-slate-text">Confidence naturally goes up and down. Changes in either direction are useful information, not a judgement.</p>
                {latest?.note && <p className="mt-4 rounded-xl bg-mist p-3 text-sm text-slate-text"><span className="font-semibold text-navy-900">Latest note: </span>{latest.note}</p>}
              </>
            )}
          </CardBody>
        </Card>
      </div>
    </>
  );
}
