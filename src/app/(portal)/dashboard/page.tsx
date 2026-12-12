import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Circle, MessageCircle, Plus, Target } from "lucide-react";
import { PageHeader } from "@/components/portal/page-header";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { Progress } from "@/components/ui/progress";
import { WorldIcon } from "@/components/worlds/world-meta";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import type { Activity } from "@/lib/db/types";
import { getProgress } from "@/lib/repos/progress";
import { getActivities, getWorlds } from "@/lib/repos/content";
import { cn, excerpt, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const viewer = await requireViewer("/dashboard");
  const sp = await searchParams;
  const db = await getDb();
  const [worlds, activities, journal] = await Promise.all([
    getWorlds(),
    getActivities(),
    db.list("journal_entries", { eq: { user_id: viewer.id }, order: { column: "created_at", ascending: false }, limit: 3 }),
  ]);
  const progress = await getProgress(viewer, worlds, activities);
  const activeGoal = progress.goals.find((g) => g.status === "active");
  const goalSteps = activeGoal ? progress.steps.filter((s) => s.goal_id === activeGoal.id).sort((a, b) => a.sort_order - b.sort_order) : [];
  const worldTitle = (id: string) => worlds.find((w) => w.id === id)?.title ?? "";
  const name = viewer.profile.display_name;

  return (
    <>
      {sp.welcome && <Notice tone="success" className="mb-6">You're all set. Start anywhere: there's no fixed path.</Notice>}
      <PageHeader eyebrow={name ? `Hello, ${name}` : "Hello"} title="Welcome to your M2U space.">
        This is your space to explore, practise, reflect and grow. There is no fixed path. Start wherever you are.
      </PageHeader>
      {!viewer.profile.onboarding_completed_at && (
        <Notice className="mb-6" title="Personalise your suggestions">
          Answer three optional questions so we can suggest where to begin. <Link href="/onboarding" className="font-semibold underline">Start now</Link>
        </Notice>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Current goal */}
        <Card className="lg:col-span-2">
          <CardBody>
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-lg font-bold"><Target aria-hidden className="h-5 w-5 text-teal-700" /> Current goal</h2>
              <Link href="/goals" className="text-sm font-semibold text-teal-700 hover:underline">All goals</Link>
            </div>
            {activeGoal ? (
              <div className="mt-4">
                <Link href={`/goals/${activeGoal.id}`} className="text-xl font-extrabold text-navy-900 hover:underline">{activeGoal.title}</Link>
                {activeGoal.why && <p className="mt-1 text-sm text-slate-text">{excerpt(activeGoal.why, 140)}</p>}
                <Progress className="mt-4" value={goalSteps.filter((s) => s.done).length} max={Math.max(goalSteps.length, 1)} label="Goal progress" />
                <p className="mt-2 text-xs text-slate-text">{goalSteps.filter((s) => s.done).length} of {goalSteps.length} steps{activeGoal.target_date && ` · aiming for ${formatDate(activeGoal.target_date)}`}</p>
                <ul className="mt-4 space-y-2">
                  {goalSteps.filter((s) => !s.done).slice(0, 3).map((s) => (
                    <li key={s.id} className="flex items-center gap-2 text-sm"><Circle aria-hidden className="h-4 w-4 text-line" />{s.title}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl bg-mist p-5">
                <p className="text-slate-text">You haven't set a goal yet. Turning an ambition into steps is a great place to start.</p>
                <Link href="/goals/new" className={cn(buttonVariants({ size: "sm" }), "mt-4")}><Plus aria-hidden className="h-4 w-4" /> Set a goal</Link>
              </div>
            )}
          </CardBody>
        </Card>

        {/* SORA */}
        <Card className="bg-navy-900 text-white">
          <CardBody className="flex h-full flex-col">
            <h2 className="flex items-center gap-2 text-lg font-bold text-white"><MessageCircle aria-hidden className="h-5 w-5 text-teal-500" /> SORA</h2>
            <p className="mt-2 flex-1 text-sm text-white/70">Think something through, prepare for a conversation or break a big idea into steps.</p>
            <Link href="/sora" className={cn(buttonVariants({ variant: "teal", size: "sm" }), "mt-5 self-start")}>Talk to SORA</Link>
          </CardBody>
        </Card>

        {/* Continue + Suggested */}
        <ActivityCard label="Continue where you left off" activity={progress.continueActivity} worldTitle={worldTitle} empty="Complete an activity and we'll help you pick up where you left off." />
        <ActivityCard label="Suggested for you" activity={progress.suggested} worldTitle={worldTitle} empty={
            activities.length === 0
              ? viewer.adminRole
                ? "No activities are loaded yet. Install the default content from Admin → Settings."
                : "Activities are being prepared. In the meantime, try Discover yourself, a goal or your journal."
              : "You've explored everything available on your plan. Try Discover yourself, a new goal or a SORA conversation."
          } />

        {/* Recent reflections */}
        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold"><BookOpen aria-hidden className="h-5 w-5 text-maroon-800" /> Recent reflections</h2>
              <Link href="/journal/new" className="text-sm font-semibold text-teal-700 hover:underline">Write</Link>
            </div>
            {journal.length ? (
              <ul className="mt-4 space-y-3">
                {journal.map((j) => (
                  <li key={j.id}>
                    <Link href={`/journal/${j.id}`} className="block rounded-xl p-2 -m-2 hover:bg-mist">
                      <p className="text-sm font-semibold text-navy-900">{j.title || "Untitled"}</p>
                      <p className="text-xs text-slate-text">{formatDate(j.created_at)}{j.kind === "milestone" && " · Milestone"}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-slate-text">Your reflections will appear here. Only you can see them.</p>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Worlds */}
      <section aria-labelledby="worlds-heading" className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="worlds-heading" className="text-xl font-extrabold">Your five worlds</h2>
          <Link href="/worlds" className="text-sm font-semibold text-teal-700 hover:underline">View all</Link>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {progress.perWorld.map(({ world, done, total }) => (
            <li key={world.id}>
              <Link href={`/worlds/${world.id}`} className="block h-full rounded-2xl border border-line bg-white p-4 shadow-soft transition hover:shadow-lift">
                <WorldIcon worldId={world.id} size="sm" />
                <p className="mt-3 text-sm font-bold text-navy-900">{world.title}</p>
                <Progress className="mt-3" value={done} max={total} label={`${world.title} activities explored`} />
                <p className="mt-1.5 text-xs text-slate-text">{done} of {total} explored</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Progress overview */}
      <section aria-labelledby="progress-heading" className="mt-10 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardBody>
            <h2 id="progress-heading" className="text-lg font-bold">Progress overview</h2>
            <p className="text-sm text-slate-text">Everything you've practised so far. Progress is personal, not a competition.</p>
            <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                ["Activities", progress.counts.completions],
                ["Reflections", progress.counts.journal],
                ["Goal steps done", progress.counts.stepsDone],
                ["Interview sessions", progress.counts.interviews],
                ["Speaking practice", progress.counts.practice],
                ["Scenarios explored", progress.counts.scenarios],
              ].map(([label, value]) => (
                <div key={label as string} className="rounded-2xl bg-mist p-4">
                  <dt className="text-xs font-semibold text-slate-text">{label}</dt>
                  <dd className="mt-1 text-2xl font-extrabold text-navy-900">{value}</dd>
                </div>
              ))}
            </dl>
            <Link href="/check-in" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:underline">
              {progress.checkins.length ? "Record a new confidence check-in" : "Record your first confidence check-in"} <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <h2 className="text-lg font-bold">Personal milestones</h2>
            <ul className="mt-4 space-y-2.5">
              {progress.milestones.map((m) => (
                <li key={m.id} className={cn("flex items-center gap-2.5 text-sm", m.achieved ? "text-navy-900" : "text-slate-text")}>
                  {m.achieved ? <CheckCircle2 aria-hidden className="h-4 w-4 text-teal-700" /> : <Circle aria-hidden className="h-4 w-4 text-line" />}
                  {m.label}
                  <span className="sr-only">{m.achieved ? "(achieved)" : "(not yet)"}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </section>
    </>
  );
}

function ActivityCard({ label, activity, worldTitle, empty }: { label: string; activity: Activity | null; worldTitle: (id: string) => string; empty: string }) {
  return (
    <Card>
      <CardBody className="flex h-full flex-col">
        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-text">{label}</h2>
        {activity ? (
          <>
            <div className="mt-4 flex items-start gap-3">
              <WorldIcon worldId={activity.world_id} size="sm" />
              <div>
                <p className="font-bold text-navy-900">{activity.title}</p>
                <p className="text-xs text-slate-text">{worldTitle(activity.world_id)} · {activity.duration_minutes} min</p>
              </div>
            </div>
            <p className="mt-3 flex-1 text-sm text-slate-text">{activity.summary}</p>
            <Link href={`/worlds/${activity.world_id}/${activity.id}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-4 self-start")}>Open</Link>
          </>
        ) : (
          <p className="mt-4 text-sm text-slate-text">{empty}</p>
        )}
      </CardBody>
    </Card>
  );
}
