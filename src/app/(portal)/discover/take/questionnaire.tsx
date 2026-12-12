"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label, Select } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { Progress } from "@/components/ui/progress";
import { CONTEXTS, ITEMS, SCALE } from "@/content/personality";
import { submitSnapshotAction } from "../actions";

const PAGE = 10;
const PAGES = Math.ceil(ITEMS.length / PAGE);

export function Questionnaire() {
  const router = useRouter();
  const [page, setPage] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [context, setContext] = useState<string>("general");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const items = ITEMS.slice(page * PAGE, page * PAGE + PAGE);
  const answered = Object.keys(answers).length;
  const pageDone = items.every((i) => answers[i.n]);
  const last = page === PAGES - 1;

  function next() {
    if (!pageDone) {
      setError("Please choose an answer for each statement on this page.");
      return;
    }
    setError(null);
    if (!last) {
      setPage(page + 1);
      window.scrollTo({ top: 0 });
      return;
    }
    start(async () => {
      const res = await submitSnapshotAction({ context, answers });
      if (res.ok) router.push(`/discover/${res.id}`);
      else setError(res.error);
    });
  }

  return (
    <div className="max-w-3xl space-y-6">
      {page === 0 && (
        <div className="max-w-sm">
          <Label htmlFor="context">Which part of your life are you thinking about?</Label>
          <Select id="context" value={context} onChange={(e) => setContext(e.target.value)}>
            {CONTEXTS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </Select>
        </div>
      )}
      <div>
        <p className="mb-2 text-sm font-semibold text-slate-text">Page {page + 1} of {PAGES} · {answered} of {ITEMS.length} answered</p>
        <Progress value={answered} max={ITEMS.length} label="Questionnaire progress" />
      </div>
      <ol className="space-y-4">
        {items.map((item) => (
          <li key={item.n}>
            <fieldset className="rounded-2xl border border-line bg-white p-4">
              <legend className="sr-only">Statement {item.n}: I {lowerFirst(item.text)}</legend>
              <p aria-hidden className="font-semibold text-navy-900">
                <span className="mr-2 text-slate-text">{item.n}.</span>I {lowerFirst(item.text)}
              </p>
              {item.hint && <p className="mt-1 text-sm text-slate-text">In other words: {item.hint}</p>}
              <div className="mt-3 grid gap-2 sm:grid-cols-5">
                {SCALE.map((s) => (
                  <label key={s.value} className="flex cursor-pointer items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm transition has-[:checked]:border-teal-700 has-[:checked]:bg-teal-50 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-teal-500/20">
                    <input
                      type="radio"
                      name={`q${item.n}`}
                      value={s.value}
                      checked={answers[item.n] === s.value}
                      onChange={() => setAnswers((a) => ({ ...a, [item.n]: s.value }))}
                      className="h-4 w-4 accent-teal-700"
                    />
                    {s.label}
                  </label>
                ))}
              </div>
            </fieldset>
          </li>
        ))}
      </ol>
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex justify-between gap-3">
        <Button type="button" variant="outline" disabled={page === 0 || pending} onClick={() => { setError(null); setPage(page - 1); }}>
          <ArrowLeft aria-hidden className="h-4 w-4" /> Back
        </Button>
        <Button type="button" onClick={next} disabled={pending}>
          {pending ? <><Loader2 aria-hidden className="h-4 w-4 animate-spin" /> Preparing your snapshot…</> : last ? "See my snapshot" : <>Next <ArrowRight aria-hidden className="h-4 w-4" /></>}
        </Button>
      </div>
    </div>
  );
}

function lowerFirst(s: string) {
  return /^I\b/.test(s) ? s.slice(1).trim() : s.charAt(0).toLowerCase() + s.slice(1);
}
