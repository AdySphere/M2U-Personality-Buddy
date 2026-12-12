"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, Loader2, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label, Textarea } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import type { InterviewQuestion } from "@/content/interview";
import type { InterviewFeedback } from "@/lib/db/types";
import { cn, wordCount } from "@/lib/utils";
import { getFeedbackAction, saveInterviewSessionAction } from "../actions";
import { FeedbackView } from "../feedback-view";

export function InterviewRunner({ trackId, questions, aiAvailable }: { trackId: string; questions: InterviewQuestion[]; aiAvailable: boolean }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, InterviewFeedback>>({});
  const [useAI, setUseAI] = useState(aiAvailable);
  const [error, setError] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const [rating, setRating] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [timing, setTiming] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const q = questions[index];

  useEffect(() => {
    if (!timing) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [timing]);

  const askFeedback = () => {
    setError(null);
    start(async () => {
      const res = await getFeedbackAction({ trackId, questionId: q.id, answer: answers[q.id] ?? "", useAI });
      if (res.ok) setFeedback((f) => ({ ...f, [q.id]: res.feedback }));
      else setError(res.error);
    });
  };

  const save = () => {
    setError(null);
    start(async () => {
      const res = await saveInterviewSessionAction({
        trackId,
        selfRating: rating,
        answers: questions.filter((x) => answers[x.id]?.trim()).map((x) => ({ questionId: x.id, answer: answers[x.id], feedback: feedback[x.id] ?? null })),
      });
      if (res.ok) router.push(`/interview/session/${res.id}?saved=1`);
      else setError(res.error);
    });
  };

  if (finished) {
    const answered = questions.filter((x) => answers[x.id]?.trim()).length;
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-extrabold">Nice work. You answered {answered} of {questions.length} questions.</h2>
        <fieldset>
          <legend className="font-semibold text-navy-900">How confident did you feel overall?</legend>
          <div className="mt-3 flex gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" aria-pressed={rating === n} onClick={() => setRating(n)} className={cn("h-11 w-11 rounded-full border text-sm font-bold", rating === n ? "border-teal-700 bg-teal-700 text-white" : "border-line hover:bg-mist")}>{n}</button>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-text">1 = not yet, 5 = very confident</p>
        </fieldset>
        {error && <Notice tone="error">{error}</Notice>}
        <div className="flex flex-wrap gap-2">
          <Button onClick={save} disabled={pending || answered === 0}>{pending && <Loader2 aria-hidden className="h-4 w-4 animate-spin" />} Save session</Button>
          <Button variant="outline" onClick={() => setFinished(false)}>Back to questions</Button>
          <Link href="/interview" className="inline-flex h-11 items-center px-3 text-sm font-semibold text-slate-text underline">Leave without saving</Link>
        </div>
      </div>
    );
  }

  const words = wordCount(answers[q.id] ?? "");
  return (
    <div>
      <div className="mb-6 flex items-center gap-2" aria-hidden>
        {questions.map((x, i) => <span key={x.id} className={cn("h-1.5 flex-1 rounded-full", i === index ? "bg-navy-900" : answers[x.id] ? "bg-teal-700" : "bg-mist")} />)}
      </div>
      <p className="text-sm font-semibold text-slate-text">Question {index + 1} of {questions.length} · {q.kind}</p>
      <h2 className="mt-2 text-2xl font-extrabold leading-snug">{q.text}</h2>
      <p className="mt-3 rounded-xl bg-mist p-3 text-sm text-slate-text"><span className="font-semibold text-navy-900">Tip: </span>{q.tip}</p>
      <div className="mt-6">
        <div className="flex items-center justify-between">
          <Label htmlFor="answer">Your answer</Label>
          <button type="button" onClick={() => setTiming((t) => !t)} className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700" aria-pressed={timing}>
            <Timer aria-hidden className="h-3.5 w-3.5" /> {timing ? "Pause timer" : "Start timer"} · {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
          </button>
        </div>
        <Textarea id="answer" rows={9} maxLength={6000} value={answers[q.id] ?? ""} onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))} placeholder="Write your answer as you'd say it. You can also say it aloud first, then note the key points here." aria-describedby="answer-count" />
        <p id="answer-count" className="mt-1 text-xs text-slate-text">{words} words · about {Math.max(0, Math.round(words / 130 * 60))} seconds spoken</p>
      </div>
      {aiAvailable && (
        <label className="mt-4 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={useAI} onChange={(e) => setUseAI(e.target.checked)} className="h-4 w-4 accent-teal-700" />
          Include AI feedback (your answer is sent to our AI provider)
        </label>
      )}
      {error && <Notice tone="error" className="mt-4">{error}</Notice>}
      <div className="mt-5">
        <Button variant="teal" onClick={askFeedback} disabled={pending || words < 5}>
          {pending && <Loader2 aria-hidden className="h-4 w-4 animate-spin" />} {feedback[q.id] ? "Refresh feedback" : "Get feedback"}
        </Button>
      </div>
      {feedback[q.id] && <div className="mt-6" aria-live="polite"><FeedbackView feedback={feedback[q.id]} /></div>}
      <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
        <Button variant="ghost" onClick={() => { setIndex((i) => i - 1); setError(null); }} disabled={index === 0}><ArrowLeft aria-hidden className="h-4 w-4" /> Previous</Button>
        {index < questions.length - 1 ? (
          <Button onClick={() => { setIndex((i) => i + 1); setError(null); }}>Next question <ArrowRight aria-hidden className="h-4 w-4" /></Button>
        ) : (
          <Button onClick={() => setFinished(true)}>Finish</Button>
        )}
      </div>
    </div>
  );
}
