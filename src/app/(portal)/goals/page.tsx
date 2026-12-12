import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Target } from "lucide-react";
import { PageHeader } from "@/components/portal/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import { Progress } from "@/components/ui/progress";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Goals" };

const STATUS_LABEL = { active: "Active", paused: "Paused", completed: "Completed" } as const;

export default async function GoalsPage({ searchParams }: PageProps<"/goals">) {
  const viewer = await requireViewer("/goals");
  const sp = await searchParams;
  const db = await getDb();
  const [goals, steps] = await Promise.all([
    db.list("goals", { eq: { user_id: viewer.id }, order: { column: "created_at", ascending: false } }),
    db.list("goal_steps", { eq: { user_id: viewer.id } }),
  ]);
  const groups = (["active", "paused", "completed"] as const).map((s) => ({ status: s, goals: goals.filter((g) => g.status === s) }));
  const limit = viewer.limits.activeGoals;

  return (
    <>
      <PageHeader eyebrow="Goal planner" title="Your goals" actions={<Link href="/goals/new" className={cn(buttonVariants())}><Plus aria-hidden className="h-4 w-4" /> New goal</Link>}>
        Break ambitions into achievable steps.{limit !== null && ` Your plan includes up to ${limit} active goals.`}
      </PageHeader>
      {sp.deleted && <Notice tone="success" className="mb-6">Goal deleted.</Notice>}
      {goals.length === 0 ? (
        <EmptyState icon={Target} title="No goals yet" action={<Link href="/goals/new" className={cn(buttonVariants())}>Set your first goal</Link>}>
          A goal can be big or small: an application, a conversation you want to have, or a habit you want to build.
        </EmptyState>
      ) : (
        <div className="space-y-10">
          {groups.filter((g) => g.goals.length).map((group) => (
            <section key={group.status} aria-labelledby={`g-${group.status}`}>
              <h2 id={`g-${group.status}`} className="mb-3 text-sm font-bold uppercase tracking-widest text-slate-text">{STATUS_LABEL[group.status]}</h2>
              <ul className="grid gap-3 md:grid-cols-2">
                {group.goals.map((g) => {
                  const gs = steps.filter((s) => s.goal_id === g.id);
                  const done = gs.filter((s) => s.done).length;
                  return (
                    <li key={g.id}>
                      <Link href={`/goals/${g.id}`} className="block h-full rounded-2xl border border-line bg-white p-5 shadow-soft transition hover:shadow-lift">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-bold text-navy-900">{g.title}</h3>
                          {g.status === "completed" && <Badge tone="teal">Done</Badge>}
                        </div>
                        <Progress className="mt-4" value={done} max={Math.max(gs.length, 1)} label={`${g.title} progress`} tone={g.status === "completed" ? "maroon" : "teal"} />
                        <p className="mt-2 text-xs text-slate-text">{done} of {gs.length} steps{g.target_date && ` · target ${formatDate(g.target_date)}`}</p>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
