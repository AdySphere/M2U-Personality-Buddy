"use client";

import { useActionState } from "react";
import { Label, Textarea } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { SubmitButton } from "@/components/ui/submit-button";
import { CONFIDENCE_SCALE, CONFIDENCE_SITUATIONS } from "@/content/onboarding";
import { idle } from "@/lib/validation/forms";
import { saveCheckinAction } from "./actions";

export function CheckinForm({ highlight }: { highlight: string[] }) {
  const [state, action] = useActionState(saveCheckinAction, idle);
  if (state.status === "success") return <Notice tone="success" title="Saved">{state.message}</Notice>;
  const ordered = [...CONFIDENCE_SITUATIONS].sort((a, b) => Number(highlight.includes(b.id)) - Number(highlight.includes(a.id)));
  return (
    <form action={action} className="space-y-6">
      {state.status === "error" && <Notice tone="error">{state.message}</Notice>}
      {ordered.map((s) => (
        <fieldset key={s.id} className="rounded-2xl border border-line p-4">
          <legend className="px-1 text-sm font-bold text-navy-900">{s.label}</legend>
          <div className="mt-2 grid grid-cols-5 gap-1.5">
            {CONFIDENCE_SCALE.map((opt) => (
              <label key={opt.value} className="cursor-pointer">
                <input type="radio" name={s.id} value={opt.value} className="peer sr-only" />
                <span className="flex h-full flex-col items-center rounded-xl border border-line px-1 py-2 text-center text-xs font-semibold text-slate-text transition peer-checked:border-teal-700 peer-checked:bg-teal-700 peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-teal-500/30 hover:border-navy-900/30">
                  <span className="text-base font-extrabold">{opt.value}</span>
                  <span className="hidden sm:block">{opt.label}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div>
        <Label htmlFor="note">Anything you'd like to note? (optional)</Label>
        <Textarea id="note" name="note" rows={3} maxLength={2000} placeholder="What's influencing how you feel right now?" />
      </div>
      <SubmitButton size="lg">Save check-in</SubmitButton>
    </form>
  );
}
