"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { SubmitButton } from "@/components/ui/submit-button";
import { IDENTITY_PROMPTS } from "@/content/personality";
import { addExerciseGoalAction, editInsightAction, editTraitAction, saveIdentityAction, type DiscoverState } from "../actions";

const idle: DiscoverState = { status: "idle" };

function StateNotice({ state }: { state: DiscoverState }) {
  if (state.status === "idle" || !state.message) return null;
  if (state.safety) {
    return (
      <Notice tone="warning" title="Before we go on">
        <p className="whitespace-pre-line">{state.message}</p>
      </Notice>
    );
  }
  return <Notice tone={state.status === "error" ? "error" : "success"}>{state.message}</Notice>;
}

/** "That's not me": the user's own words replace the generated description (P6). */
export function EditTraitForm({ snapshotId, dimension, label, current }: { snapshotId: string; dimension: string; label: string; current?: string }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(editTraitAction, idle);
  return (
    <div className="mt-3">
      <StateNotice state={state} />
      {!open ? (
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(true)} className="-ml-3 text-teal-700">
          {current ? "Edit my description" : "That's not quite me"}
        </Button>
      ) : (
        <form action={action} className="mt-2 space-y-2">
          <input type="hidden" name="snapshotId" value={snapshotId} />
          <input type="hidden" name="dimension" value={dimension} />
          <Label htmlFor={`desc-${dimension}`}>How would you describe yourself on {label.toLowerCase()}?</Label>
          <Textarea id={`desc-${dimension}`} name="description" maxLength={600} rows={3} defaultValue={current} placeholder="In your own words. Leave empty to go back to ours." />
          <div className="flex gap-2">
            <SubmitButton size="sm">Save</SubmitButton>
            <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)}>Close</Button>
          </div>
        </form>
      )}
    </div>
  );
}

export function EditInsightForm({ insightId, current }: { insightId: string; current: string }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(editInsightAction, idle);
  return (
    <div>
      <StateNotice state={state} />
      {!open ? (
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(true)} className="-ml-3 text-teal-700">Rewrite</Button>
      ) : (
        <form action={action} className="mt-2 space-y-2">
          <input type="hidden" name="insightId" value={insightId} />
          <Label htmlFor={`ins-${insightId}`} className="sr-only">Your wording</Label>
          <Textarea id={`ins-${insightId}`} name="text" maxLength={1000} rows={3} defaultValue={current} />
          <div className="flex gap-2">
            <SubmitButton size="sm">Save</SubmitButton>
            <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)}>Close</Button>
          </div>
        </form>
      )}
    </div>
  );
}

export function AddExerciseGoalForm({ exerciseId }: { exerciseId: string }) {
  const [state, action] = useActionState(addExerciseGoalAction, idle);
  return (
    <form action={action} className="mt-2 space-y-2">
      <input type="hidden" name="exerciseId" value={exerciseId} />
      {state.status === "success" ? <StateNotice state={state} /> : (
        <>
          <StateNotice state={state} />
          <SubmitButton variant="outline" size="sm" pendingLabel="Adding…">Add to my goals</SubmitButton>
        </>
      )}
    </form>
  );
}

export function IdentityForm({ snapshotId, initial }: { snapshotId: string; initial?: { values: string[]; interests: string[]; strengths: string[]; transition: string | null; freeText: string | null } }) {
  const [state, action] = useActionState(saveIdentityAction, idle);
  const defaults: Record<string, string> = {
    values: initial?.values.join(", ") ?? "",
    interests: initial?.interests.join(", ") ?? "",
    strengths: initial?.strengths.join(", ") ?? "",
    transition: initial?.transition ?? "",
    freeText: initial?.freeText ?? "",
  };
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="snapshotId" value={snapshotId} />
      {IDENTITY_PROMPTS.map((p) => (
        <div key={p.id}>
          <Label htmlFor={`id-${p.id}`}>{p.label}</Label>
          {p.id === "freeText" || p.id === "transition" ? (
            <Textarea id={`id-${p.id}`} name={p.id} rows={3} maxLength={p.id === "freeText" ? 4000 : 1000} defaultValue={defaults[p.id]} aria-describedby={`id-${p.id}-help`} />
          ) : (
            <Input id={`id-${p.id}`} name={p.id} maxLength={600} defaultValue={defaults[p.id]} aria-describedby={`id-${p.id}-help`} />
          )}
          <p id={`id-${p.id}-help`} className="mt-1 text-sm text-slate-text">{p.help}</p>
        </div>
      ))}
      <StateNotice state={state} />
      <SubmitButton size="sm">Save reflection</SubmitButton>
    </form>
  );
}
