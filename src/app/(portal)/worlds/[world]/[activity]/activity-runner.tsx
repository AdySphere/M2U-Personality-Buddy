"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Hint, Label, Textarea } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { SubmitButton } from "@/components/ui/submit-button";
import type { ReflectionContent, SelectContent } from "@/lib/db/types";
import { cn } from "@/lib/utils";
import { idle } from "@/lib/validation/forms";
import { completeActivityAction } from "./actions";

export function ActivityRunner({ activityId, kind, content, worldId }: { activityId: string; kind: "reflection" | "select"; content: ReflectionContent | SelectContent; worldId: string }) {
  const [state, action] = useActionState(completeActivityAction, idle);
  const [selected, setSelected] = useState<string[]>([]);
  const prompts = kind === "select" ? (content as SelectContent).followUp : (content as ReflectionContent).prompts;

  if (state.status === "success") {
    return (
      <div className="space-y-4">
        <Notice tone="success" title="Reflection saved">{state.message} Only you can see your responses.</Notice>
        <div className="flex flex-wrap gap-3 text-sm font-semibold">
          <Link href={`/worlds/${worldId}`} className="text-teal-700 hover:underline">Back to this world</Link>
          <Link href="/dashboard" className="text-teal-700 hover:underline">Go to dashboard</Link>
          <button type="button" className="text-teal-700 hover:underline" onClick={() => window.location.reload()}>Do it again</button>
        </div>
      </div>
    );
  }

  const sc = kind === "select" ? (content as SelectContent) : null;
  return (
    <form action={action} className="space-y-7">
      <input type="hidden" name="activityId" value={activityId} />
      {state.status === "error" && <Notice tone="error">{state.message}</Notice>}
      {sc && (
        <fieldset>
          <legend className="font-bold text-navy-900">{sc.instruction}</legend>
          <p className="mt-1 text-sm text-slate-text" aria-live="polite">{selected.length} selected (choose {sc.min}–{sc.max})</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {sc.options.map((o) => {
              const on = selected.includes(o);
              const disabled = !on && selected.length >= sc.max;
              return (
                <label key={o} className={cn("cursor-pointer", disabled && "cursor-not-allowed opacity-50")}>
                  <input
                    type="checkbox"
                    name="selected"
                    value={o}
                    checked={on}
                    disabled={disabled}
                    onChange={() => setSelected((s) => (on ? s.filter((x) => x !== o) : [...s, o]))}
                    className="peer sr-only"
                  />
                  <span className="block rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold transition peer-checked:border-teal-700 peer-checked:bg-teal-700 peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-teal-500/30">
                    {o}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}
      {prompts.map((p, i) => (
        <div key={p.id}>
          <Label htmlFor={`r_${p.id}`}><span className="mr-2 text-teal-700">{i + 1}.</span>{p.label}</Label>
          {p.help && <Hint className="mt-0 mb-2">{p.help}</Hint>}
          <Textarea id={`r_${p.id}`} name={`r_${p.id}`} rows={4} maxLength={5000} />
        </div>
      ))}
      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" name="saveToJournal" defaultChecked className="h-4 w-4 accent-teal-700" />
        Also save this to my journal
      </label>
      <SubmitButton size="lg" pendingLabel="Saving…">Save reflection</SubmitButton>
    </form>
  );
}
