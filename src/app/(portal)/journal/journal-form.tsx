"use client";

import { useActionState } from "react";
import { FieldError, Input, Label, Select, Textarea } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { SubmitButton } from "@/components/ui/submit-button";
import type { JournalEntry } from "@/lib/db/types";
import { idle } from "@/lib/validation/forms";
import { saveJournalEntryAction } from "./actions";

export function JournalForm({ entry, worlds, prompt }: { entry?: JournalEntry; worlds: { id: string; title: string }[]; prompt?: string }) {
  const [state, action] = useActionState(saveJournalEntryAction, idle);
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-5">
      {entry && <input type="hidden" name="id" value={entry.id} />}
      {state.status === "error" && state.message && <Notice tone="error">{state.message}</Notice>}
      <div>
        <Label htmlFor="title">Title (optional)</Label>
        <Input id="title" name="title" maxLength={140} defaultValue={entry?.title} />
      </div>
      <div>
        <Label htmlFor="body">{prompt ?? "What's on your mind?"}</Label>
        <Textarea id="body" name="body" rows={12} maxLength={20000} defaultValue={entry?.body} aria-invalid={!!fe.body} aria-describedby="body-error" />
        <FieldError id="body-error" messages={fe.body} />
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <Label htmlFor="kind">Type</Label>
          <Select id="kind" name="kind" defaultValue={entry?.kind ?? "reflection"}>
            <option value="reflection">Reflection</option>
            <option value="milestone">Milestone</option>
          </Select>
        </div>
        <div>
          <Label htmlFor="world_id">Growth world (optional)</Label>
          <Select id="world_id" name="world_id" defaultValue={entry?.world_id ?? ""}>
            <option value="">None</option>
            {worlds.map((w) => <option key={w.id} value={w.id}>{w.title}</option>)}
          </Select>
        </div>
        <div>
          <Label htmlFor="tags">Tags (comma separated)</Label>
          <Input id="tags" name="tags" defaultValue={entry?.tags.join(", ")} placeholder="e.g. seminar, speaking" />
        </div>
      </div>
      <SubmitButton size="lg">{entry ? "Save changes" : "Save entry"}</SubmitButton>
    </form>
  );
}
