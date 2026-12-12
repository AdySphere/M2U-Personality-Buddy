"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowRight, Eye, Loader2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label, Textarea } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import type { Scenario, ScenarioChoice } from "@/content/scenarios";
import { cn } from "@/lib/utils";
import { saveScenarioAction } from "../actions";

export function ScenarioRunner({ scenario }: { scenario: Scenario }) {
  const [nodeId, setNodeId] = useState<string | null>(scenario.start);
  const [chosen, setChosen] = useState<ScenarioChoice | null>(null);
  const [path, setPath] = useState<{ nodeId: string; choiceId: string }[]>([]);
  const [reflection, setReflection] = useState("");
  const [showOthers, setShowOthers] = useState(false);
  const [status, setStatus] = useState<"playing" | "saved">("playing");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const node = nodeId ? scenario.nodes[nodeId] : null;

  const choose = (c: ScenarioChoice) => {
    if (!node || chosen) return;
    setChosen(c);
    setPath((p) => [...p, { nodeId: node.id, choiceId: c.id }]);
  };
  const next = () => {
    setNodeId(chosen?.next ?? null);
    setChosen(null);
    setShowOthers(false);
  };
  const restart = () => {
    setNodeId(scenario.start);
    setChosen(null);
    setPath([]);
    setReflection("");
    setStatus("playing");
    setShowOthers(false);
  };
  const save = () =>
    start(async () => {
      const res = await saveScenarioAction({ scenarioId: scenario.id, path, reflection });
      if (res.ok) setStatus("saved");
      else setError(res.error ?? "Couldn't save.");
    });

  if (status === "saved") {
    return (
      <Notice tone="success" title="Saved to your progress">
        <div className="mt-2 flex flex-wrap gap-4 font-semibold">
          <button onClick={restart} className="underline">Try different choices</button>
          <Link href="/scenarios" className="underline">More scenarios</Link>
        </div>
      </Notice>
    );
  }

  if (!node) {
    return (
      <div className="space-y-5">
        <h2 className="text-2xl font-extrabold">Pause and reflect</h2>
        <p className="text-slate-text">There's rarely one right answer in situations like this. Context, relationships and your own values all matter.</p>
        <div>
          <Label htmlFor="reflection">{scenario.closingPrompt}</Label>
          <Textarea id="reflection" rows={5} value={reflection} onChange={(e) => setReflection(e.target.value)} maxLength={4000} />
        </div>
        {error && <Notice tone="error">{error}</Notice>}
        <div className="flex flex-wrap gap-2">
          <Button onClick={save} disabled={pending}>{pending && <Loader2 aria-hidden className="h-4 w-4 animate-spin" />} Save reflection</Button>
          <Button variant="outline" onClick={restart}><RotateCcw aria-hidden className="h-4 w-4" /> Start again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-lg leading-relaxed text-navy-900">{node.text}</p>
      <fieldset>
        <legend className="mb-3 text-sm font-bold uppercase tracking-widest text-slate-text">What would you do?</legend>
        <ul className="space-y-2">
          {node.choices.map((c) => {
            const isChosen = chosen?.id === c.id;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => choose(c)}
                  disabled={!!chosen}
                  aria-pressed={isChosen}
                  className={cn(
                    "w-full rounded-2xl border p-4 text-left font-semibold transition",
                    isChosen ? "border-teal-700 bg-teal-50 text-teal-700" : chosen ? "border-line text-slate-text opacity-60" : "border-line text-navy-900 hover:border-teal-700 hover:bg-teal-50/50",
                  )}
                >
                  {c.label}
                </button>
              </li>
            );
          })}
        </ul>
      </fieldset>
      {chosen && (
        <div className="space-y-4 animate-rise" aria-live="polite">
          <div className="rounded-2xl bg-mist p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-text">One way it might go</p>
            <p className="mt-1 text-navy-900">{chosen.outcome}</p>
          </div>
          <div className="rounded-2xl border border-maroon-800/20 bg-maroon-50 p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-maroon-800">A perspective to consider</p>
            <p className="mt-1 text-navy-900">{chosen.perspective}</p>
          </div>
          <button type="button" onClick={() => setShowOthers((v) => !v)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700" aria-expanded={showOthers}>
            <Eye aria-hidden className="h-4 w-4" /> {showOthers ? "Hide" : "See"} the other approaches
          </button>
          {showOthers && (
            <ul className="space-y-2">
              {node.choices.filter((c) => c.id !== chosen.id).map((c) => (
                <li key={c.id} className="rounded-xl border border-line p-4 text-sm">
                  <p className="font-semibold text-navy-900">{c.label}</p>
                  <p className="mt-1 text-slate-text">{c.perspective}</p>
                </li>
              ))}
            </ul>
          )}
          <Button onClick={next}>{chosen.next ? "Continue" : "Reflect"} <ArrowRight aria-hidden className="h-4 w-4" /></Button>
        </div>
      )}
    </div>
  );
}
