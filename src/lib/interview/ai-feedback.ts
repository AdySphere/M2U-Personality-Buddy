import "server-only";
import { z } from "zod";
import type { InterviewQuestion } from "@/content/interview";
import { getAIProvider } from "@/lib/ai";
import type { InterviewFeedback } from "@/lib/db/types";
import { lintCopy } from "@/lib/personality";
import { checklistFeedback } from "./feedback";

const shape = z.object({
  strengths: z.array(z.string().max(300)).max(4),
  suggestions: z.array(z.string().max(300)).min(1).max(4),
});

const SYSTEM = `You give interview-practice feedback inside M2U Personality Buddy, a personal growth platform for young adults (18+).
Assess only clarity, structure and relevance to the question. Be encouraging, specific and practical.
Never comment on accent, grammar perfection, nationality or background, and never predict whether the person would be accepted or hired.
Reply with JSON only, no other text, in this exact shape:
{"strengths": ["..."], "suggestions": ["..."]}
Give 1 to 3 strengths and 1 to 3 suggestions, each one sentence in plain international English.`;

/** AI feedback when a provider is configured; falls back to the checklist on any failure. */
export async function generateFeedback(question: InterviewQuestion, answer: string, useAI: boolean): Promise<InterviewFeedback> {
  const base = checklistFeedback(question, answer);
  const provider = useAI ? getAIProvider() : null;
  if (!provider) return base;
  const res = await provider.generate({
    purpose: "interview-feedback",
    system: SYSTEM,
    messages: [{ role: "user", content: `Interview question: ${question.text}\n\nCandidate's answer:\n${answer}` }],
    maxTokens: 1200,
  });
  if (!res.ok) return base;
  try {
    const json = res.text.slice(res.text.indexOf("{"), res.text.lastIndexOf("}") + 1);
    const parsed = shape.parse(JSON.parse(json));
    // Language lint (§7.3): never show type labels; fall back to the checklist instead.
    if ([...parsed.strengths, ...parsed.suggestions].some((t) => lintCopy(t).length)) return base;
    return { ...base, source: "ai", strengths: parsed.strengths, suggestions: parsed.suggestions };
  } catch {
    return base;
  }
}
