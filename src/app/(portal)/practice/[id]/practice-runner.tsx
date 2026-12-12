"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { Loader2, Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label, Textarea } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { SELF_ASSESSMENT_DIMENSIONS, type PracticeExercise } from "@/content/practice";
import { cn } from "@/lib/utils";
import { savePracticeAction } from "../actions";
import { Recorder } from "./recorder";

export function PracticeRunner({ exercise }: { exercise: PracticeExercise }) {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  const words = exercise.passage ? exercise.passage.split(/\s+/).length : 0;
  const wpm = words && seconds >= 5 && !running ? Math.round(words / (seconds / 60)) : null;

  const save = () => {
    setError(null);
    start(async () => {
      const res = await savePracticeAction({ exerciseId: exercise.id, durationSeconds: seconds || null, selfAssessment: ratings as never, notes });
      if (res.ok) setSaved(true);
      else setError(res.error ?? "Couldn't save.");
    });
  };

  if (saved) {
    return (
      <Notice tone="success" title="Practice saved">
        Well done for practising out loud. <Link href="/practice" className="font-semibold underline">Choose another exercise</Link> or{" "}
        <button className="font-semibold underline" onClick={() => { setSaved(false); setSeconds(0); setRatings({}); setNotes(""); }}>try this one again</button>.
      </Notice>
    );
  }

  return (
    <div className="space-y-8">
      <ol className="space-y-2">
        {exercise.steps.map((s, i) => (
          <li key={i} className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-navy-900 text-xs font-bold text-white">{i + 1}</span><span className="text-ink/85">{s}</span></li>
        ))}
      </ol>
      {exercise.passage && (
        <blockquote className="rounded-2xl border-l-4 border-teal-700 bg-mist p-5 text-lg leading-relaxed text-navy-900">{exercise.passage}</blockquote>
      )}
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-line p-4">
        <p className="font-mono text-3xl font-bold tabular-nums text-navy-900" aria-live="off">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</p>
        <div className="flex gap-2">
          <Button size="sm" variant={running ? "outline" : "primary"} onClick={() => setRunning((r) => !r)}>
            {running ? <><Pause aria-hidden className="h-4 w-4" /> Stop timer</> : <><Play aria-hidden className="h-4 w-4" /> Start timer</>}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => { setRunning(false); setSeconds(0); }}><RotateCcw aria-hidden className="h-4 w-4" /> Reset</Button>
        </div>
        {wpm && (
          <p className="text-sm text-slate-text" role="status">
            About <span className="font-bold text-navy-900">{wpm} words per minute</span>. Many people find 120–160 comfortable for listeners, but there's no single right pace.
          </p>
        )}
      </div>
      <Recorder onDuration={(d) => { if (!seconds) setSeconds(d); }} />
      <fieldset className="space-y-4">
        <legend className="font-bold text-navy-900">How did it feel? (self-reflection)</legend>
        {SELF_ASSESSMENT_DIMENSIONS.map((d) => (
          <div key={d.key}>
            <p id={`dim-${d.key}`} className="text-sm font-semibold">{d.label}</p>
            <div role="radiogroup" aria-labelledby={`dim-${d.key}`} className="mt-1.5 flex items-center gap-1.5">
              <span className="hidden w-28 text-xs text-slate-text sm:block">{d.low}</span>
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" role="radio" aria-checked={ratings[d.key] === n} aria-label={`${n} of 5`} onClick={() => setRatings((r) => ({ ...r, [d.key]: n }))}
                  className={cn("h-10 w-10 rounded-full border text-sm font-bold", ratings[d.key] === n ? "border-teal-700 bg-teal-700 text-white" : "border-line hover:bg-mist")}>{n}</button>
              ))}
              <span className="hidden text-xs text-slate-text sm:block">{d.high}</span>
            </div>
          </div>
        ))}
      </fieldset>
      <div>
        <Label htmlFor="notes">Notes for next time (optional)</Label>
        <Textarea id="notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={3000} placeholder="One thing to keep, one thing to try differently." />
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      <Button size="lg" onClick={save} disabled={pending}>{pending && <Loader2 aria-hidden className="h-4 w-4 animate-spin" />} Save practice</Button>
      <p className="text-xs text-slate-text">M2U Personality Buddy doesn't score accents or analyse speech automatically. Only your timer, self-reflection and notes are saved.</p>
    </div>
  );
}
