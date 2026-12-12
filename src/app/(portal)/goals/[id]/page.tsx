import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Circle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { Input, Label, Textarea } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { Progress } from "@/components/ui/progress";
import { SubmitButton } from "@/components/ui/submit-button";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { cn, formatDate } from "@/lib/utils";
import { addStepAction, deleteGoalAction, deleteStepAction, saveGoalReflectionAction, setGoalStatusAction, toggleStepAction } from "../actions";

export const metadata: Metadata = { title: "Goal" };

export default async function GoalPage({ params, searchParams }: PageProps<"/goals/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const viewer = await requireViewer(`/goals/${id}`);
  const db = await getDb();
  const goal = await db.first("goals", { eq: { id, user_id: viewer.id } });
  if (!goal) notFound();
  const steps = (await db.list("goal_steps", { eq: { goal_id: id, user_id: viewer.id } })).sort((a, b) => a.sort_order - b.sort_order);
  const done = steps.filter((s) => s.done).length;
  const world = goal.world_id ? await db.first("growth_worlds", { eq: { id: goal.world_id } }) : null;

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/goals" className="text-sm font-semibold text-teal-700 hover:underline">← Goals</Link>
      {sp.created && <Notice tone="success" className="mt-4">Goal created. Tick off steps as you go.</Notice>}
      {sp.limit && <Notice tone="warning" className="mt-4">You've reached the number of active goals on your plan. Pause or complete another goal first.</Notice>}
      {sp.reflected && <Notice tone="success" className="mt-4">Reflection saved.</Notice>}
      <div className="mt-6">
        <p className="eyebrow">{goal.status === "completed" ? "Completed goal" : goal.status === "paused" ? "Paused goal" : "Active goal"}{world && ` · ${world.title}`}</p>
        <h1 className="mt-1 text-3xl font-extrabold">{goal.title}</h1>
        {goal.why && <p className="mt-3 text-lg text-slate-text"><span className="font-semibold text-navy-900">Why it matters: </span>{goal.why}</p>}
        <p className="mt-2 text-sm text-slate-text">Created {formatDate(goal.created_at)}{goal.target_date && ` · target ${formatDate(goal.target_date)}`}</p>
      </div>

      <Card className="mt-8">
        <CardBody>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Steps</h2>
            <p className="text-sm text-slate-text">{done} of {steps.length} done</p>
          </div>
          <Progress className="mt-3" value={done} max={Math.max(steps.length, 1)} label="Steps completed" />
          <ul className="mt-5 divide-y divide-line">
            {steps.map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-3">
                <form action={toggleStepAction}>
                  <input type="hidden" name="stepId" value={s.id} />
                  <button aria-label={s.done ? `Mark “${s.title}” as not done` : `Mark “${s.title}” as done`} className="grid h-8 w-8 place-items-center rounded-full hover:bg-mist">
                    {s.done ? <CheckCircle2 className="h-5 w-5 text-teal-700" /> : <Circle className="h-5 w-5 text-slate-text/50" />}
                  </button>
                </form>
                <div className="min-w-0 flex-1">
                  <p className={cn("text-sm", s.done ? "text-slate-text line-through" : "text-navy-900")}>{s.title}</p>
                  {s.due_date && <p className="text-xs text-slate-text">By {formatDate(s.due_date)}</p>}
                </div>
                <form action={deleteStepAction}>
                  <input type="hidden" name="stepId" value={s.id} />
                  <button aria-label={`Delete step “${s.title}”`} className="grid h-8 w-8 place-items-center rounded-full text-slate-text hover:bg-maroon-50 hover:text-maroon-800"><Trash2 className="h-4 w-4" /></button>
                </form>
              </li>
            ))}
            {steps.length === 0 && <li className="py-3 text-sm text-slate-text">No steps yet. What's the smallest thing you could do first?</li>}
          </ul>
          <form action={addStepAction} className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
            <input type="hidden" name="goalId" value={goal.id} />
            <label className="sr-only" htmlFor="new-step">New step</label>
            <Input id="new-step" name="title" placeholder="Add a step" required maxLength={200} />
            <label className="sr-only" htmlFor="due">Due date</label>
            <Input id="due" name="due_date" type="date" className="sm:w-44" />
            <SubmitButton variant="outline" pendingLabel="Adding…">Add step</SubmitButton>
          </form>
        </CardBody>
      </Card>

      <Card className="mt-5">
        <CardBody>
          <h2 className="text-lg font-bold">Reflect on this goal</h2>
          <p className="text-sm text-slate-text">What's helping? What's getting in the way? What have you learned?</p>
          <form action={saveGoalReflectionAction} className="mt-4 space-y-3">
            <input type="hidden" name="goalId" value={goal.id} />
            <Label htmlFor="reflection" className="sr-only">Reflection</Label>
            <Textarea id="reflection" name="reflection" rows={4} defaultValue={goal.reflection} maxLength={5000} />
            <SubmitButton variant="outline" size="sm">Save reflection</SubmitButton>
          </form>
        </CardBody>
      </Card>

      <div className="mt-8 flex flex-wrap items-center gap-2">
        {goal.status !== "completed" && <StatusButton goalId={goal.id} status="completed" label="Mark goal complete" variant="teal" />}
        {goal.status === "active" && <StatusButton goalId={goal.id} status="paused" label="Pause" variant="outline" />}
        {goal.status !== "active" && <StatusButton goalId={goal.id} status="active" label="Make active" variant="outline" />}
        <form action={deleteGoalAction} className="ml-auto">
          <input type="hidden" name="goalId" value={goal.id} />
          <ConfirmSubmit title="Delete this goal?" description="The goal and all its steps will be permanently deleted.">Delete goal</ConfirmSubmit>
        </form>
      </div>
    </div>
  );
}

function StatusButton({ goalId, status, label, variant }: { goalId: string; status: string; label: string; variant: "teal" | "outline" }) {
  return (
    <form action={setGoalStatusAction}>
      <input type="hidden" name="goalId" value={goalId} />
      <input type="hidden" name="status" value={status} />
      <Button variant={variant} size="sm">{label}</Button>
    </form>
  );
}
