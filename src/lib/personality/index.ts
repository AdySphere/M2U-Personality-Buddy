import {
  DIMENSIONS, EXERCISES, ITEMS,
  type Area, type Band, type Dimension, type Exercise,
} from "@/content/personality";

/** Spec §7.1 TraitResult. `score` stays internal; users see a band and a range. */
export interface TraitResult {
  dimension: Dimension;
  score: number;
  band: Band;
  confidenceRange: [number, number];
  userEdited?: boolean;
  userDescription?: string;
}

export interface GeneratedInsight {
  key: string;
  area: Area;
  text: string;
  sourceDimensions: Dimension[];
  suggestedExerciseIds: string[];
}

export type Answers = Record<string, number>;

const RANGE = 10;

export function bandFor(score: number): Band {
  if (score < 20) return "lower";
  if (score < 40) return "lowerMiddle";
  if (score <= 60) return "middle";
  if (score <= 80) return "upperMiddle";
  return "higher";
}

/** Returns null unless every item has an answer from 1 to 5. */
export function scoreAnswers(answers: Answers): TraitResult[] | null {
  for (const item of ITEMS) {
    const v = answers[String(item.n)];
    if (!Number.isInteger(v) || v < 1 || v > 5) return null;
  }
  return DIMENSIONS.map(({ id }) => {
    const items = ITEMS.filter((i) => i.dimension === id);
    const raw = items.reduce((sum, i) => sum + (i.keyed === 1 ? answers[String(i.n)] : 6 - answers[String(i.n)]), 0);
    const min = items.length;
    const score = Math.round(((raw - min) / (items.length * 4)) * 100);
    return {
      dimension: id,
      score,
      band: bandFor(score),
      confidenceRange: [Math.max(0, score - RANGE), Math.min(100, score + RANGE)] as [number, number],
    };
  });
}

export function dimensionMeta(d: Dimension) {
  return DIMENSIONS.find((x) => x.id === d)!;
}

type Side = "higher" | "lower" | "middle";
export function sideOf(band: Band): Side {
  if (band === "higher" || band === "upperMiddle") return "higher";
  if (band === "lower" || band === "lowerMiddle") return "lower";
  return "middle";
}

/** Plain-language position on a spectrum, never a type (P1, §4.1). */
export function describeTrait(t: TraitResult): string {
  if (t.userEdited && t.userDescription) return t.userDescription;
  const meta = dimensionMeta(t.dimension);
  const side = sideOf(t.band);
  const strength = t.band === "higher" || t.band === "lower" ? "lean clearly toward" : "lean a little toward";
  if (side === "middle") {
    return `Right now, your answers sit around the middle. You may draw on both ${meta.higher.lean} and ${meta.lower.lean}, depending on the situation.`;
  }
  return `Right now, your answers suggest you ${strength} ${meta[side].lean}.`;
}

/** Position words for the range bar, e.g. "mostly toward the middle, leaning higher". */
export function rangeWords(t: TraitResult): string {
  const [lo, hi] = t.confidenceRange;
  const where = (n: number) => (n < 34 ? "lower" : n <= 66 ? "middle" : "higher");
  return where(lo) === where(hi) ? `mostly toward the ${where(lo)} of this scale` : `somewhere between the ${where(lo)} and the ${where(hi)} of this scale`;
}

/* ── Insights (spec §5) ─────────────────────────────────────────────────── */

type Template = { text: string; exercises: string[] };
const T: Partial<Record<Area, Partial<Record<Dimension, Record<Side, Template>>>>> = {
  confidence: {
    extraversion: {
      higher: { text: "You tend to build confidence by jumping in and talking things through. A little preparation can make that energy land even better.", exercises: ["one-point", "small-win-log"] },
      lower: { text: "You tend to feel more confident when you've had time to prepare. Small, prepared contributions are a strong way to build from there.", exercises: ["one-point", "bring-familiar"] },
      middle: { text: "You may feel confident in some groups and quieter in others. Noticing which settings help you is a good place to start.", exercises: ["small-win-log"] },
    },
    emotionalStability: {
      higher: { text: "You tend to stay steady when things get stressful. You might use that calm to try one slightly bigger stretch this month.", exercises: ["expected-vs-actual"] },
      lower: { text: "You tend to feel pressure strongly and notice what could go wrong. Comparing what you expected with what actually happened can make new situations feel more manageable.", exercises: ["expected-vs-actual", "small-win-log"] },
      middle: { text: "Stress may affect you more in some situations than others. Tracking a few small wins can show you where your confidence is already growing.", exercises: ["small-win-log"] },
    },
    conscientiousness: {
      higher: { text: "You tend to feel ready when you have a plan. Turning a stretch goal into small planned steps fits the way you work.", exercises: ["one-point"] },
      lower: { text: "You tend to do well when you can respond in the moment. Short, low-pressure experiments may suit you more than long plans.", exercises: ["small-win-log"] },
      middle: { text: "You may like a plan for some things and freedom for others. A tiny prepared step can be enough to get started.", exercises: ["one-point"] },
    },
  },
  communication: {
    extraversion: {
      higher: { text: "You tend to think out loud and engage quickly. A strength in groups; trying to write an idea down first now and then can add another option.", exercises: ["write-then-speak", "pause-and-ask"] },
      lower: { text: "You tend to listen closely and think before you speak. Joining a discussion early, even with a question, can help others hear your ideas.", exercises: ["speak-early", "one-point"] },
      middle: { text: "You may switch between speaking up and listening, depending on the group. Noticing your default in each setting can help you choose.", exercises: ["pause-and-ask"] },
    },
    agreeableness: {
      higher: { text: "You tend to keep conversations warm and cooperative. Practising a short, kind and clear request can make it easier to voice your own view too.", exercises: ["kind-and-clear"] },
      lower: { text: "You tend to say what you think directly. Asking one question about the other person's view first can help your point be heard the way you mean it.", exercises: ["pause-and-ask", "kind-and-clear"] },
      middle: { text: "You may balance directness and harmony depending on who you're with. Writing a two-sentence version of a request can help in harder moments.", exercises: ["kind-and-clear"] },
    },
    openness: {
      higher: { text: "You tend to enjoy ideas and possibilities. Sharing one concrete example alongside a big idea can help others follow your thinking.", exercises: ["write-then-speak"] },
      lower: { text: "You tend to focus on what's practical and proven. That clarity is valuable, and asking about other people's ideas can add new angles.", exercises: ["pause-and-ask"] },
      middle: { text: "You may move between big ideas and practical details. Checking which one a conversation needs can make you easier to follow.", exercises: ["pause-and-ask"] },
    },
  },
  adaptability: {
    openness: {
      higher: { text: "You tend to enjoy new experiences, which can help in transitions. A simple settling-in plan can keep the excitement from becoming tiring.", exercises: ["settling-plan", "transition-check"] },
      lower: { text: "You tend to prefer what's familiar and proven. Trying one small unfamiliar thing at a time can make change feel more manageable.", exercises: ["one-new-thing", "bring-familiar"] },
      middle: { text: "You may welcome some changes and prefer stability in others. A quick transition check-in can help you notice which is which.", exercises: ["transition-check"] },
    },
    emotionalStability: {
      higher: { text: "You tend to take change in your stride. Noticing what helps you settle can make it easier to support others going through change too.", exercises: ["settling-plan"] },
      lower: { text: "You tend to feel change strongly, which is common and expected during transitions. Planning what usually helps you settle in can make the first weeks easier.", exercises: ["settling-plan", "plan-b"] },
      middle: { text: "Some changes may feel easy and others heavier. A gentle plan B can take some pressure off.", exercises: ["plan-b"] },
    },
    conscientiousness: {
      higher: { text: "You tend to like structure, so sudden changes may feel frustrating. A simple plan B can help you stay steady when plans shift.", exercises: ["plan-b"] },
      lower: { text: "You tend to adapt on the fly. A short settling-in plan can help in longer transitions where a little structure pays off.", exercises: ["settling-plan"] },
      middle: { text: "You may like some structure during change and some room to improvise. Choosing one settling-in habit can be enough.", exercises: ["settling-plan"] },
    },
  },
};

/** One insight per relevant dimension, most distinctive first, up to two per area. Every insight links ≥1 exercise (T7). */
export function generateInsights(traits: TraitResult[]): GeneratedInsight[] {
  const out: GeneratedInsight[] = [];
  for (const area of Object.keys(T) as Area[]) {
    const dims = Object.keys(T[area]!) as Dimension[];
    const ranked = dims
      .map((d) => traits.find((t) => t.dimension === d)!)
      .filter(Boolean)
      .sort((a, b) => Math.abs(b.score - 50) - Math.abs(a.score - 50))
      .slice(0, 2);
    for (const t of ranked) {
      const tpl = T[area]![t.dimension]![sideOf(t.band)];
      out.push({ key: `${area}:${t.dimension}`, area, text: tpl.text, sourceDimensions: [t.dimension], suggestedExerciseIds: tpl.exercises });
    }
  }
  return out;
}

export function exercisesFor(ids: string[]): Exercise[] {
  return ids.map((id) => EXERCISES.find((e) => e.id === id)).filter(Boolean) as Exercise[];
}

/* ── Snapshots over time (P3, T3) ───────────────────────────────────────── */

export function compareTraits(previous: TraitResult[], current: TraitResult[]) {
  return current.map((c) => {
    const p = previous.find((x) => x.dimension === c.dimension);
    const meta = dimensionMeta(c.dimension);
    if (!p) return { dimension: c.dimension, label: meta.label, text: "No earlier snapshot to compare with." };
    const delta = c.score - p.score;
    if (Math.abs(delta) < 10) return { dimension: c.dimension, label: meta.label, text: "About the same as last time." };
    const toward = delta > 0 ? meta.higher.lean : meta.lower.lean;
    return { dimension: c.dimension, label: meta.label, text: `Moved a little toward ${toward}. Changes like this are normal, especially during new roles and transitions.` };
  });
}

/* ── Language lint (spec §7.3) ──────────────────────────────────────────── */

const LINT_RULES: { id: string; re: RegExp }[] = [
  { id: "type-label", re: /\byou(?:'re| are) (?:an?|the) (?:introvert|extrovert|extravert)\b/i },
  { id: "type-code", re: /\b[Yy]ou(?:'re| are) (?:an?|the) [A-Z]{4}\b/ },
  { id: "mbti-code", re: /\b(INTJ|INTP|ENTJ|ENTP|INFJ|INFP|ENFJ|ENFP|ISTJ|ISFJ|ESTJ|ESFJ|ISTP|ISFP|ESTP|ESFP)\b/ },
  { id: "mbti-name", re: /\bmyers[- ]?briggs\b|\bMBTI\b/i },
  { id: "neuroticism", re: /\bneuroticism\b|\bneurotic\b/i },
  { id: "people-like-you", re: /\bpeople like you (can't|cannot|never|always)\b/i },
  { id: "validity-claim", re: /\bscientifically (proven|validated)\b/i },
];

export function lintCopy(text: string): string[] {
  return LINT_RULES.filter((r) => r.re.test(text)).map((r) => r.id);
}
