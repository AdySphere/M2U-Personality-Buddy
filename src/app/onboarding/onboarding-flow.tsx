"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { CONFIDENCE_SITUATIONS, FOCUS_AREAS, OPPORTUNITIES } from "@/content/onboarding";
import { cn } from "@/lib/utils";
import { saveOnboardingAction } from "./actions";

const STEPS = [
  { title: "What would you like to work on?", hint: "Choose as many as you like." },
  { title: "What are you preparing for?", hint: "Pick anything that applies, or add your own." },
  { title: "Where would you like to feel more confident?", hint: "This helps us suggest where to begin." },
];

function Chip({ name, value, label, defaultChecked }: { name: string; value: string; label: string; defaultChecked: boolean }) {
  return (
    <label className="cursor-pointer">
      <input type="checkbox" name={name} value={value} defaultChecked={defaultChecked} className="peer sr-only" />
      <span className="block rounded-2xl border border-line bg-white px-4 py-3 text-sm font-semibold text-navy-900 transition peer-checked:border-teal-700 peer-checked:bg-teal-50 peer-checked:text-teal-700 peer-focus-visible:ring-4 peer-focus-visible:ring-teal-500/30 hover:border-navy-900/30">
        {label}
      </span>
    </label>
  );
}

export function OnboardingFlow({ initial, mode }: { initial: { focus: string[]; opps: string[]; conf: string[] }; mode: "first" | "settings" }) {
  const [step, setStep] = useState(0);
  const last = step === STEPS.length - 1;
  const otherInitial = initial.opps.find((o) => !(OPPORTUNITIES as readonly string[]).includes(o)) ?? "";
  return (
    <form action={saveOnboardingAction} className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-soft sm:p-10">
      <input type="hidden" name="return" value={mode} />
      <div className="mb-8 flex items-center gap-2" aria-hidden>
        {STEPS.map((_, i) => <span key={i} className={cn("h-1.5 flex-1 rounded-full", i <= step ? "bg-teal-700" : "bg-mist")} />)}
      </div>
      <p className="text-sm font-semibold text-slate-text">Step {step + 1} of {STEPS.length}</p>
      {STEPS.map((s, i) => (
        <fieldset key={i} hidden={i !== step} className="mt-2">
          <legend className="text-2xl font-extrabold text-navy-900">{s.title}</legend>
          <p className="mt-1 text-slate-text">{s.hint} You can skip this and change it later.</p>
          <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
            {i === 0 && FOCUS_AREAS.map((f) => <Chip key={f.id} name="focus_areas" value={f.id} label={f.label} defaultChecked={initial.focus.includes(f.id)} />)}
            {i === 1 && OPPORTUNITIES.map((o) => <Chip key={o} name="opportunities" value={o} label={o} defaultChecked={initial.opps.includes(o)} />)}
            {i === 2 && CONFIDENCE_SITUATIONS.map((c) => <Chip key={c.id} name="confidence_areas" value={c.id} label={c.label} defaultChecked={initial.conf.includes(c.id)} />)}
          </div>
          {i === 1 && (
            <div className="mt-4">
              <Label htmlFor="opportunity_other">Something else (optional)</Label>
              <Input id="opportunity_other" name="opportunity_other" maxLength={80} defaultValue={otherInitial} />
            </div>
          )}
        </fieldset>
      ))}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <Button type="button" variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
          <ArrowLeft aria-hidden className="h-4 w-4" /> Back
        </Button>
        <div className="flex gap-2">
          {!last && <Button type="button" variant="outline" onClick={() => setStep((s) => s + 1)}>Skip</Button>}
          {last ? (
            <SubmitButton pendingLabel="Saving…">{mode === "first" ? "Go to my dashboard" : "Save answers"}</SubmitButton>
          ) : (
            <Button type="button" onClick={() => setStep((s) => s + 1)}>Next <ArrowRight aria-hidden className="h-4 w-4" /></Button>
          )}
        </div>
      </div>
    </form>
  );
}
