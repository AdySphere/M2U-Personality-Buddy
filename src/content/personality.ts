/**
 * "Discover yourself" content. Source of truth for rules: docs/PERSONALITY_SPEC.md.
 *
 * Questionnaire: the IPIP 50-item Big-Five factor markers (https://ipip.ori.org/New_IPIP-50-item-scale.htm).
 * IPIP items are in the public domain ("use them for any purpose without asking permission").
 * Developer note (not shown to users until verified per spec §9): the scales were developed to
 * measure the markers in Goldberg (1992), Psychological Assessment, 4, 26–42.
 *
 * Item wording is kept verbatim so the scales behave as published. Plain-English hints are
 * shown alongside a few idiomatic items for readers whose first language isn't English.
 */

export type Dimension = "openness" | "conscientiousness" | "extraversion" | "agreeableness" | "emotionalStability";
export type Area = "confidence" | "communication" | "adaptability";
export type Band = "lower" | "lowerMiddle" | "middle" | "upperMiddle" | "higher";

export const INSTRUMENT = {
  id: "ipip-bfm-50" as const,
  name: "IPIP 50-item Big Five factor markers",
  validated: true,
  source: "International Personality Item Pool (ipip.ori.org), public domain",
};

export const SCALE = [
  { value: 1, label: "Very inaccurate" },
  { value: 2, label: "Moderately inaccurate" },
  { value: 3, label: "Neither accurate nor inaccurate" },
  { value: 4, label: "Moderately accurate" },
  { value: 5, label: "Very accurate" },
] as const;

export interface Item {
  n: number;
  text: string;
  dimension: Dimension;
  keyed: 1 | -1;
  hint?: string;
}

const E: Dimension = "extraversion";
const A: Dimension = "agreeableness";
const C: Dimension = "conscientiousness";
const S: Dimension = "emotionalStability";
const O: Dimension = "openness";

// [text, dimension, keyed, hint?] in published order 1–50.
const RAW: [string, Dimension, 1 | -1, string?][] = [
  ["Am the life of the party.", E, 1, "Often the person who brings energy to social gatherings."],
  ["Feel little concern for others.", A, -1],
  ["Am always prepared.", C, 1],
  ["Get stressed out easily.", S, -1],
  ["Have a rich vocabulary.", O, 1, "Know and use many different words."],
  ["Don't talk a lot.", E, -1],
  ["Am interested in people.", A, 1],
  ["Leave my belongings around.", C, -1],
  ["Am relaxed most of the time.", S, 1],
  ["Have difficulty understanding abstract ideas.", O, -1, "Abstract ideas: concepts and theories rather than concrete things."],
  ["Feel comfortable around people.", E, 1],
  ["Insult people.", A, -1],
  ["Pay attention to details.", C, 1],
  ["Worry about things.", S, -1],
  ["Have a vivid imagination.", O, 1, "Vivid: strong and detailed."],
  ["Keep in the background.", E, -1, "Prefer not to be noticed in a group."],
  ["Sympathize with others' feelings.", A, 1],
  ["Make a mess of things.", C, -1],
  ["Seldom feel blue.", S, 1, "Seldom: rarely. Feel blue: feel sad or low."],
  ["Am not interested in abstract ideas.", O, -1],
  ["Start conversations.", E, 1],
  ["Am not interested in other people's problems.", A, -1],
  ["Get chores done right away.", C, 1, "Chores: everyday tasks such as tidying or errands."],
  ["Am easily disturbed.", S, -1, "Easily unsettled or bothered."],
  ["Have excellent ideas.", O, 1],
  ["Have little to say.", E, -1],
  ["Have a soft heart.", A, 1, "Feel kindly and gently towards others."],
  ["Often forget to put things back in their proper place.", C, -1],
  ["Get upset easily.", S, -1],
  ["Do not have a good imagination.", O, -1],
  ["Talk to a lot of different people at parties.", E, 1],
  ["Am not really interested in others.", A, -1],
  ["Like order.", C, 1, "Like things to be organised and tidy."],
  ["Change my mood a lot.", S, -1],
  ["Am quick to understand things.", O, 1],
  ["Don't like to draw attention to myself.", E, -1],
  ["Take time out for others.", A, 1, "Make time to help or listen to others."],
  ["Shirk my duties.", C, -1, "Shirk: avoid doing what I'm responsible for."],
  ["Have frequent mood swings.", S, -1, "My mood changes quickly and often."],
  ["Use difficult words.", O, 1],
  ["Don't mind being the center of attention.", E, 1],
  ["Feel others' emotions.", A, 1],
  ["Follow a schedule.", C, 1],
  ["Get irritated easily.", S, -1, "Irritated: annoyed."],
  ["Spend time reflecting on things.", O, 1],
  ["Am quiet around strangers.", E, -1],
  ["Make people feel at ease.", A, 1, "Help people feel relaxed and comfortable."],
  ["Am exacting in my work.", C, 1, "Exacting: careful and demanding about getting things exactly right."],
  ["Often feel blue.", S, -1, "Feel blue: feel sad or low."],
  ["Am full of ideas.", O, 1],
];

export const ITEMS: Item[] = RAW.map(([text, dimension, keyed, hint], i) => ({ n: i + 1, text, dimension, keyed, hint }));

export const DIMENSIONS: {
  id: Dimension;
  label: string;
  description: string;
  higher: { lean: string; strengths: string[]; tradeOff: string };
  lower: { lean: string; strengths: string[]; tradeOff: string };
}[] = [
  {
    id: "openness",
    label: "Openness",
    description: "How much you're drawn to new ideas, experiences and ways of doing things.",
    higher: { lean: "exploring new ideas", strengths: ["Curiosity", "Creativity", "Enjoys exploring"], tradeOff: "Routine tasks may take more energy to stay with." },
    lower: { lean: "what's proven and practical", strengths: ["Focus", "Practicality", "Values what works"], tradeOff: "Very open-ended tasks may feel less comfortable at first." },
  },
  {
    id: "conscientiousness",
    label: "Conscientiousness",
    description: "How you approach plans, structure and follow-through.",
    higher: { lean: "structure and planning", strengths: ["Reliable", "Organised", "Goal-driven"], tradeOff: "Sudden changes of plan may feel frustrating." },
    lower: { lean: "flexibility and spontaneity", strengths: ["Flexible", "Spontaneous", "Adapts on the fly"], tradeOff: "Long projects may need a little extra structure to finish." },
  },
  {
    id: "extraversion",
    label: "Extraversion",
    description: "Where you get energy, and how much stimulation suits you.",
    higher: { lean: "getting energy from people", strengths: ["Energised by people", "Quick to engage", "Comfortable speaking up"], tradeOff: "Quiet, solo work may take more effort to stay with." },
    lower: { lean: "recharging in quieter settings", strengths: ["Deep focus", "Thoughtful", "Listens closely"], tradeOff: "Busy group settings may take more energy, so recovery time helps." },
  },
  {
    id: "agreeableness",
    label: "Agreeableness",
    description: "How you balance your own needs with keeping things smooth with others.",
    higher: { lean: "warmth and cooperation", strengths: ["Warm", "Cooperative", "Trusting"], tradeOff: "Saying no or disagreeing may take more effort." },
    lower: { lean: "directness and independence", strengths: ["Direct", "Independent", "Comfortable with disagreement"], tradeOff: "Others may sometimes read directness as more critical than you intend." },
  },
  {
    id: "emotionalStability",
    label: "Emotional stability",
    description: "How strongly you react to stress and setbacks.",
    higher: { lean: "staying calm under pressure", strengths: ["Calm under pressure", "Steady", "Recovers quickly"], tradeOff: "You may sometimes notice risks later than others do." },
    lower: { lean: "feeling things deeply and noticing risks early", strengths: ["Alert to risk", "Picks up on problems early", "Feels things deeply"], tradeOff: "Stressful moments may take more energy, so small recovery habits help." },
  },
];

export interface Exercise {
  id: string;
  area: Area;
  title: string;
  steps: string[];
  effort: "tiny" | "small" | "medium";
}

export const EXERCISES: Exercise[] = [
  { id: "one-point", area: "confidence", effort: "tiny", title: "One point, prepared", steps: ["Before your next meeting or class, jot down one point you'd like to make.", "Afterwards, note whether you made it and how it went."] },
  { id: "expected-vs-actual", area: "confidence", effort: "small", title: "Expected vs what happened", steps: ["Pick one situation this week that feels a bit uncomfortable, not overwhelming.", "Before it, write what you expect will happen.", "Afterwards, write down what actually happened compared with what you expected."] },
  { id: "bring-familiar", area: "confidence", effort: "tiny", title: "Bring something familiar", steps: ["Choose one new setting you'll be in soon.", "Bring something familiar into it: arrive early, go with someone you know, or prepare an opening line."] },
  { id: "small-win-log", area: "confidence", effort: "tiny", title: "Small wins log", steps: ["At the end of three days this week, write one thing you did that took a little courage.", "At the end of the week, read them back."] },
  { id: "write-then-speak", area: "communication", effort: "tiny", title: "Write it, then say it", steps: ["If you usually think out loud, try writing your idea down before sharing it once this week.", "Notice whether it changed how you said it."] },
  { id: "speak-early", area: "communication", effort: "small", title: "Speak in the first ten minutes", steps: ["In one group discussion this week, aim to say one thing in the first ten minutes.", "It can be a question or building on someone else's point."] },
  { id: "pause-and-ask", area: "communication", effort: "tiny", title: "Pause and ask", steps: ["In one conversation this week, before giving your view, ask one question about the other person's view.", "Afterwards, note what you learned."] },
  { id: "kind-and-clear", area: "communication", effort: "small", title: "Kind and clear", steps: ["Think of a small disagreement or request you've been putting off.", "Write it in two sentences: what you notice, and what you'd like.", "Say it, or decide it can wait. Both are fine."] },
  { id: "settling-plan", area: "adaptability", effort: "small", title: "What helps me settle in", steps: ["Think of a past time you settled into somewhere new.", "Write down two or three things that helped.", "Choose one to repeat in your current change."] },
  { id: "transition-check", area: "adaptability", effort: "tiny", title: "Transition check-in", steps: ["Write one sentence: what's changing for you right now?", "Write one sentence: what would make next week a little easier?"] },
  { id: "one-new-thing", area: "adaptability", effort: "small", title: "One small unfamiliar thing", steps: ["Pick one small unfamiliar thing to try this week: a new route, a new club, a new kind of task.", "Afterwards, note one thing it taught you."] },
  { id: "plan-b", area: "adaptability", effort: "tiny", title: "A gentle plan B", steps: ["For one plan this week, write a simple plan B in case things change.", "Notice whether having it changes how you feel about the plan."] },
];

export const AREA_LABEL: Record<Area, string> = { confidence: "Confidence", communication: "Communication", adaptability: "Adaptability" };

/** Identity reflection prompts (spec §4.2): open prompts, never scored or interpreted. */
export const IDENTITY_PROMPTS = [
  { id: "values", label: "What matters most to you right now?", help: "A few words or phrases, separated by commas." },
  { id: "interests", label: "What are you curious about or drawn to?", help: "Subjects, activities, causes, anything." },
  { id: "strengths", label: "What do people come to you for?", help: "Things you do well, in your own words." },
  { id: "transition", label: "Is anything changing for you at the moment?", help: "A new role, a move, studies, anything. Optional." },
  { id: "freeText", label: "Anything else you'd like to note about who you are becoming?", help: "Optional. This is never scored." },
] as const;

export const CONTEXTS = [
  { id: "general", label: "In general" },
  { id: "study", label: "At university or school" },
  { id: "work", label: "At work" },
  { id: "personal", label: "With friends and family" },
] as const;
export type SnapshotContext = (typeof CONTEXTS)[number]["id"];
