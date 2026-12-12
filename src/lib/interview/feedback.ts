import type { InterviewQuestion } from "@/content/interview";
import type { InterviewFeedback } from "@/lib/db/types";

const FILLERS = ["um", "uh", "erm", "basically", "actually", "literally", "you know", "kind of", "sort of"];
const STOP = new Set("a an the and or but of to in on at for with about your you me my i is are was were be been do does did tell describe what why how when where which who this that time".split(" "));

const has = (text: string, patterns: RegExp[]) => patterns.some((p) => p.test(text));

/**
 * Transparent, rule-based feedback on a written answer. It looks at structure,
 * length and specificity only. It does not judge content quality, language or accent.
 */
export function checklistFeedback(question: InterviewQuestion, answer: string): InterviewFeedback {
  const text = answer.trim();
  const lower = text.toLowerCase();
  const words = text ? text.split(/\s+/).length : 0;
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
  const strengths: string[] = [];
  const suggestions: string[] = [];

  // Length (roughly 130 spoken words per minute).
  if (words < 40) suggestions.push("Your answer is quite short. Aim for around 100–250 words (about one to two minutes spoken) so you have room for an example.");
  else if (words > 350) suggestions.push("Your answer is long for a spoken reply. Try trimming to the most important points, aiming for about two minutes.");
  else strengths.push("A good length for a spoken answer of about one to two minutes.");

  // Relevance: overlap with the question's key words.
  const keyWords = question.text.toLowerCase().replace(/[^a-z\s]/g, "").split(/\s+/).filter((w) => w.length > 3 && !STOP.has(w));
  const overlap = keyWords.filter((w) => lower.includes(w.slice(0, Math.max(4, w.length - 2))));
  if (keyWords.length && overlap.length === 0) suggestions.push("Link your answer clearly back to the question, for example by echoing its key words in your opening sentence.");
  else if (overlap.length) strengths.push("Your answer connects to the question's key idea.");

  // Specificity.
  const specific = /\d/.test(text) || has(lower, [/\bfor example\b/, /\bfor instance\b/, /\bspecifically\b/, /\bonce\b/, /\blast (year|month|summer|term)\b/]);
  if (specific) strengths.push("You include specific detail, which makes answers memorable.");
  else suggestions.push("Add one concrete detail: a number, a timeframe, or a specific moment.");

  // Ownership.
  const iCount = (text.match(/\bI\b/g) ?? []).length;
  const weCount = (lower.match(/\bwe\b/g) ?? []).length;
  if (question.kind === "behavioural" && weCount > iCount * 2 && weCount >= 3) suggestions.push("You say “we” a lot. Interviewers want to understand your part, so describe what you did with “I”.");

  // Fillers (in writing these often signal hedging).
  const fillerHits = FILLERS.filter((f) => new RegExp(`\\b${f}\\b`, "i").test(lower));
  if (fillerHits.length >= 2) suggestions.push(`Words like “${fillerHits.slice(0, 2).join("”, “")}” can soften your message. Try removing them when you practise aloud.`);

  // Structure.
  const structure: InterviewFeedback["structure"] = [];
  if (question.kind === "behavioural") {
    const situation = has(lower, [/\bwhen\b/, /\bduring\b/, /\bat (my|our|the)\b/, /\bin (my|our) (school|university|job|internship|team|class|role)\b/, /\blast (year|month|summer|term)\b/]);
    const task = has(lower, [/\b(needed|had) to\b/, /\bresponsib/, /\bmy role\b/, /\bthe goal\b/, /\bchallenge was\b/, /\btask\b/]);
    const action = iCount >= 2 && has(lower, [/\bi (decided|organi[sz]ed|led|created|spoke|asked|started|built|planned|suggested|worked|talked|set up|took|made|wrote|practi[sc]ed)\b/]);
    const result = has(lower, [/\bresult\b/, /\boutcome\b/, /\bin the end\b/, /\bas a result\b/, /\b(improved|increased|reduced|achieved|learn(ed|t)|finished|won|helped)\b/, /%/]);
    structure.push({ label: "Situation", present: situation }, { label: "Task", present: task }, { label: "Action (what you did)", present: action }, { label: "Result or learning", present: result });
    const missing = structure.filter((s) => !s.present).map((s) => s.label.split(" ")[0].toLowerCase());
    if (missing.length === 0) strengths.push("Your answer covers situation, task, action and result.");
    else suggestions.push(`Try the STAR structure. It looks like the ${missing.join(", ")} part${missing.length > 1 ? "s are" : " is"} missing or brief.`);
  } else if (question.kind === "motivation") {
    const why = has(lower, [/\bbecause\b/, /\bwhy\b/, /\bthat'?s what\b/, /\bdraws me\b/, /\binterest/]);
    const evidence = has(lower, [/\bi (have|did|started|joined|read|worked|volunteered|studied|took)\b/]);
    const future = has(lower, [/\b(hope|want|would like|plan|aim|goal|future|next)\b/]);
    structure.push({ label: "Your reason", present: why }, { label: "Evidence from experience", present: evidence }, { label: "Where it leads", present: future });
    if (!evidence) suggestions.push("Back up your motivation with something you've already done that shows the interest.");
    if (!future) suggestions.push("End by connecting the opportunity to where you hope it leads.");
    if (why && evidence && future) strengths.push("You explain your reason, show evidence and look ahead.");
  } else {
    const opening = sentences > 0 && text.split(/[.!?]/)[0].split(/\s+/).length <= 25;
    const example = specific;
    const close = sentences >= 3;
    structure.push({ label: "Clear opening sentence", present: opening }, { label: "Supporting example", present: example }, { label: "A closing point", present: close });
    if (!opening) suggestions.push("Start with a short, direct sentence that answers the question, then expand.");
  }

  if (!suggestions.length) suggestions.push("Practise saying this aloud a couple of times so it feels natural rather than memorised.");
  return { source: "checklist", strengths: strengths.slice(0, 4), suggestions: suggestions.slice(0, 4), structure, wordCount: words };
}
