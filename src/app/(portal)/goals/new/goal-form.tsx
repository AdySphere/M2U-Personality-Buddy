"use client";

import { useActionState } from "react";
import { FieldError, Hint, Input, Label, Select, Textarea } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { SubmitButton } from "@/components/ui/submit-button";
import { idle } from "@/lib/validation/forms";
import { createGoalAction } from "../actions";

export function GoalForm({ worlds }: { worlds: { id: string; title: string }[] }) {
  const [state, action] = useActionState(createGoalAction, idle);
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-6">
      {state.status === "error" && state.message && <Notice tone="error">{state.message}</Notice>}
      <div>
        <Label htmlFor="title">What do you want to achieve?</Label>
        <Input id="title" name="title" maxLength={140} placeholder="e.g. Apply for a summer internship" aria-invalid={!!fe.title} aria-describedby="title-error" />
        <FieldError id="title-error" messages={fe.title} />
      </div>
      <div>
        <Label htmlFor="why">Why does it matter to you?</Label>
        <Textarea id="why" name="why" rows={3} maxLength={2000} />
        <Hint>Your reason is useful to come back to when motivation dips.</Hint>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="target_date">Target date (optional)</Label>
          <Input id="target_date" name="target_date" type="date" />
        </div>
        <div>
          <Label htmlFor="world_id">Related world (optional)</Label>
          <Select id="world_id" name="world_id" defaultValue="">
            <option value="">None</option>
            {worlds.map((w) => <option key={w.id} value={w.id}>{w.title}</option>)}
          </Select>
        </div>
      </div>
      <div>
        <Label htmlFor="steps">First steps (one per line)</Label>
        <Textarea id="steps" name="steps" rows={5} placeholder={"Research three programmes\nUpdate my CV\nAsk a teacher for a reference"} />
        <Hint>Small, specific steps work best. You can add more later.</Hint>
      </div>
      <SubmitButton size="lg" pendingLabel="Creating…">Create goal</SubmitButton>
    </form>
  );
}
