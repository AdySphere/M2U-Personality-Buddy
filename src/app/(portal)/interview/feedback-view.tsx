import { CheckCircle2, Circle, Lightbulb, Sparkles } from "lucide-react";
import type { InterviewFeedback } from "@/lib/db/types";

export function FeedbackView({ feedback }: { feedback: InterviewFeedback }) {
  return (
    <div className="space-y-4 rounded-2xl border border-teal-700/20 bg-teal-50/60 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-navy-900">Feedback on clarity and relevance</p>
        <span className="text-xs text-slate-text">{feedback.source === "ai" ? "AI-generated · may be imperfect" : "Automated structure checklist"} · {feedback.wordCount} words</span>
      </div>
      {feedback.structure.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Structure">
          {feedback.structure.map((s) => (
            <li key={s.label} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-navy-900">
              {s.present ? <CheckCircle2 aria-hidden className="h-3.5 w-3.5 text-teal-700" /> : <Circle aria-hidden className="h-3.5 w-3.5 text-slate-text/60" />}
              {s.label}<span className="sr-only">{s.present ? ": present" : ": not detected"}</span>
            </li>
          ))}
        </ul>
      )}
      {feedback.strengths.length > 0 && (
        <div>
          <p className="flex items-center gap-1.5 text-sm font-semibold text-teal-700"><Sparkles aria-hidden className="h-4 w-4" /> What's working</p>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-ink/85">{feedback.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </div>
      )}
      <div>
        <p className="flex items-center gap-1.5 text-sm font-semibold text-maroon-800"><Lightbulb aria-hidden className="h-4 w-4" /> To try next time</p>
        <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-ink/85">{feedback.suggestions.map((s, i) => <li key={i}>{s}</li>)}</ul>
      </div>
      <p className="text-xs text-slate-text">Feedback looks at structure and clarity only. It can't predict how a real interviewer will respond.</p>
    </div>
  );
}
