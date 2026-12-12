import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, EyeOff, Eye, Info } from "lucide-react";
import { PageHeader } from "@/components/portal/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { AREA_LABEL, CONTEXTS, INSTRUMENT, type Area } from "@/content/personality";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { compareTraits, describeTrait, dimensionMeta, exercisesFor, rangeWords, sideOf, type TraitResult } from "@/lib/personality";
import { cn, formatDate } from "@/lib/utils";
import { deleteSnapshotAction, rateSnapshotAction, toggleInsightHiddenAction } from "../actions";
import { AddExerciseGoalForm, EditInsightForm, EditTraitForm, IdentityForm } from "./forms";

export const metadata: Metadata = { title: "Your snapshot · Discover yourself" };

const AREAS: Area[] = ["confidence", "communication", "adaptability"];

export default async function SnapshotPage({ params }: PageProps<"/discover/[id]">) {
  const { id } = await params;
  const viewer = await requireViewer(`/discover/${id}`);
  const db = await getDb();
  const snap = await db.first("personality_snapshots", { eq: { id, user_id: viewer.id } });
  if (!snap) notFound();
  const [insights, allSnaps, reflections] = await Promise.all([
    db.list("personality_insights", { eq: { snapshot_id: id, user_id: viewer.id }, order: { column: "created_at", ascending: true } }),
    db.list("personality_snapshots", { eq: { user_id: viewer.id }, order: { column: "created_at", ascending: false } }),
    db.list("identity_reflections", { eq: { snapshot_id: id, user_id: viewer.id }, order: { column: "created_at", ascending: false } }),
  ]);
  const traits = snap.traits as TraitResult[];
  const previous = allSnaps.find((s) => s.created_at < snap.created_at);
  const comparison = previous ? compareTraits(previous.traits as TraitResult[], traits) : null;
  const reflection = reflections[0];
  const context = CONTEXTS.find((c) => c.id === snap.context)?.label ?? "In general";

  return (
    <>
      <Link href="/discover" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:underline">
        <ArrowLeft aria-hidden className="h-4 w-4" /> All snapshots
      </Link>
      <PageHeader eyebrow={`Snapshot from ${formatDate(snap.created_at)} · ${context}`} title="Your snapshot">
        This is how your answers looked on {formatDate(snap.created_at)}. People change, especially during new roles and
        transitions, so treat it as a starting point for reflection. You have the final say on what fits.
      </PageHeader>

      <div className="mb-8 flex gap-3 rounded-2xl border border-line bg-mist/60 p-4 text-sm leading-relaxed text-navy-900">
        <Info aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
        <p>
          A reflection tool based on well-researched personality dimensions, not a diagnosis. Each bar shows where your
          answers place you on that scale, as a range rather than an exact point. It isn&apos;t a comparison with other people,
          and neither end of any scale is better than the other.
        </p>
      </div>

      <section aria-labelledby="traits-h" className="mb-10">
        <h2 id="traits-h" className="mb-4 text-xl font-bold">Your tendencies right now</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          {traits.map((t) => {
            const meta = dimensionMeta(t.dimension);
            const side = sideOf(t.band);
            const [lo, hi] = t.confidenceRange;
            return (
              <Card key={t.dimension}>
                <CardBody>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold">{meta.label}</h3>
                    {t.userEdited && <Badge tone="teal">In your words</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-slate-text">{meta.description}</p>
                  <div className="mt-4" role="img" aria-label={`${meta.label}: ${rangeWords(t)}, between ${meta.lower.lean} and ${meta.higher.lean}.`}>
                    <div className="relative h-3 rounded-full bg-gradient-to-r from-navy-900/10 via-mist to-teal-700/15">
                      <div className="absolute inset-y-0 rounded-full bg-teal-700/80" style={{ left: `${lo}%`, width: `${Math.max(hi - lo, 4)}%` }} />
                    </div>
                    <div className="mt-1.5 flex justify-between gap-4 text-xs font-semibold text-slate-text">
                      <span>{cap(meta.lower.lean)}</span>
                      <span className="text-right">{cap(meta.higher.lean)}</span>
                    </div>
                  </div>
                  <p className="mt-4 leading-relaxed text-navy-900">{describeTrait(t)}</p>
                  <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    {(["lower", "higher"] as const).map((end) => (
                      <div key={end} className={cn("rounded-xl border p-3", side === end ? "border-teal-700/30 bg-teal-50/60" : "border-line")}>
                        <p className="font-semibold text-navy-900">Strengths toward {meta[end].lean}</p>
                        <p className="mt-1 text-slate-text">{meta[end].strengths.join(" · ")}</p>
                        <p className="mt-2 text-slate-text"><span className="font-semibold text-navy-900">Trade-off: </span>{meta[end].tradeOff}</p>
                      </div>
                    ))}
                  </div>
                  <EditTraitForm snapshotId={snap.id} dimension={t.dimension} label={meta.label} current={t.userEdited ? t.userDescription : undefined} />
                </CardBody>
              </Card>
            );
          })}
        </div>
      </section>

      {comparison && previous && (
        <section aria-labelledby="compare-h" className="mb-10">
          <h2 id="compare-h" className="mb-1 text-xl font-bold">Compared with {formatDate(previous.created_at)}</h2>
          <p className="mb-4 text-sm text-slate-text">Neither direction is better or worse. It&apos;s simply what shifted.</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {comparison.map((c) => (
              <li key={c.dimension} className="rounded-xl border border-line bg-white p-3 text-sm"><span className="font-semibold text-navy-900">{c.label}: </span>{c.text}</li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="insights-h" className="mb-10">
        <h2 id="insights-h" className="mb-1 text-xl font-bold">What this could mean for you</h2>
        <p className="mb-4 text-sm text-slate-text">Each idea comes with a small, optional exercise. Rewrite or hide anything that doesn&apos;t fit.</p>
        <div className="space-y-6">
          {AREAS.map((area) => {
            const list = insights.filter((i) => i.area === area);
            if (!list.length) return null;
            return (
              <div key={area}>
                <h3 className="mb-3 text-lg font-bold">{AREA_LABEL[area]}</h3>
                <ul className="space-y-3">
                  {list.map((ins) => (
                    <li key={ins.id}>
                      <Card className={cn(ins.hidden && "opacity-70")}>
                        <CardBody className="space-y-3">
                          {ins.hidden ? (
                            <p className="text-sm italic text-slate-text">You hid this insight.</p>
                          ) : (
                            <>
                              <p className="leading-relaxed text-navy-900">{ins.user_edited && ins.user_text ? ins.user_text : ins.text}</p>
                              {ins.user_edited && <Badge tone="teal">In your words</Badge>}
                              {exercisesFor(ins.exercise_ids).map((ex) => (
                                <div key={ex.id} className="rounded-xl border border-line bg-mist/50 p-3 text-sm">
                                  <p className="font-semibold text-navy-900">Try this: {ex.title}</p>
                                  <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-slate-text">
                                    {ex.steps.map((s) => <li key={s}>{s}</li>)}
                                  </ol>
                                  <AddExerciseGoalForm exerciseId={ex.id} />
                                </div>
                              ))}
                            </>
                          )}
                          <div className="flex flex-wrap items-center gap-2">
                            {!ins.hidden && <EditInsightForm insightId={ins.id} current={ins.user_text ?? ins.text} />}
                            <form action={toggleInsightHiddenAction}>
                              <input type="hidden" name="insightId" value={ins.id} />
                              <button className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-slate-text")}>
                                {ins.hidden ? <><Eye aria-hidden className="h-4 w-4" /> Show again</> : <><EyeOff aria-hidden className="h-4 w-4" /> Hide</>}
                              </button>
                            </form>
                          </div>
                        </CardBody>
                      </Card>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="feedback-h" className="mb-10">
        <Card>
          <CardBody>
            <h2 id="feedback-h" className="text-lg font-bold">How did this feel?</h2>
            <p className="mt-1 text-sm text-slate-text">&ldquo;This helped me understand myself without feeling labelled.&rdquo; How much do you agree? (1 = not at all, 5 = completely)</p>
            <form action={rateSnapshotAction} className="mt-3 flex flex-wrap gap-2">
              <input type="hidden" name="snapshotId" value={snap.id} />
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} name="rating" value={n} aria-pressed={snap.feedback_rating === n} className={cn(buttonVariants({ variant: snap.feedback_rating === n ? "teal" : "outline", size: "sm" }), "w-11")}>
                  {n}
                </button>
              ))}
            </form>
            {snap.feedback_rating && <p className="mt-2 text-sm text-slate-text">Thanks. You can change your rating any time.</p>}
          </CardBody>
        </Card>
      </section>

      <section aria-labelledby="identity-h" className="mb-10">
        <Card>
          <CardBody>
            <h2 id="identity-h" className="text-lg font-bold">Beyond the scales</h2>
            <p className="mb-4 mt-1 text-sm text-slate-text">
              Personality is only part of who you are. These questions are optional and never scored. Only you can see your answers.
            </p>
            <IdentityForm
              snapshotId={snap.id}
              initial={reflection ? { values: reflection.personal_values, interests: reflection.interests, strengths: reflection.strengths, transition: reflection.current_transition, freeText: reflection.free_text } : undefined}
            />
          </CardBody>
        </Card>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-sm text-slate-text">
        <p>Questions: {INSTRUMENT.source}. Insights and exercises are written by M2U Personality Buddy.</p>
        <form action={deleteSnapshotAction}>
          <input type="hidden" name="snapshotId" value={snap.id} />
          <ConfirmSubmit title="Delete this snapshot?" description="Your answers, results and insights for this snapshot will be permanently deleted. Goals you added stay.">Delete snapshot</ConfirmSubmit>
        </form>
      </div>
    </>
  );
}

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
