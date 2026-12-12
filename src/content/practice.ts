import type { Tier } from "@/lib/db/types";

export interface PracticeExercise {
  id: string;
  title: string;
  focus: "Clarity" | "Pace" | "Pronunciation" | "Intonation" | "Structure" | "Confidence" | "Listening";
  minTier: Tier;
  minutes: number;
  summary: string;
  steps: string[];
  /** Optional passage for read-aloud exercises; enables a pace estimate from recording length. */
  passage?: string;
}

export const PRACTICE_EXERCISES: PracticeExercise[] = [
  {
    id: "steady-pace", title: "Finding a steady pace", focus: "Pace", minTier: "explorer", minutes: 5,
    summary: "Read a short passage aloud and notice your natural speed.",
    steps: [
      "Read the passage silently once.",
      "Start the timer (and recording, if you like) and read it aloud at a comfortable pace.",
      "Pause briefly at each full stop.",
      "Stop the timer and look at your estimated words per minute.",
    ],
    passage:
      "Every journey begins somewhere familiar. When I moved to a new place, the hardest part was not the language or the weather. It was learning when to speak, when to listen and how to ask for help. Over time, I realised that being understood was less about sounding a certain way and more about being clear, patient and willing to try again.",
  },
  {
    id: "pause-power", title: "The power of the pause", focus: "Clarity", minTier: "explorer", minutes: 5,
    summary: "Use short pauses to make your key points land.",
    steps: [
      "Choose a topic you know well, such as your home town.",
      "Speak about it for one minute.",
      "Before each important point, pause for one breath.",
      "Notice whether the pauses made you feel calmer or more in control.",
    ],
  },
  {
    id: "point-first", title: "Point first", focus: "Structure", minTier: "explorer", minutes: 5,
    summary: "Practise starting with your main point, then explaining.",
    steps: [
      "Pick a simple question: “What makes a good friend?”",
      "Answer in one sentence first.",
      "Then give one reason and one example.",
      "Repeat with a new question, aiming to finish in under a minute.",
    ],
  },
  {
    id: "rise-and-fall", title: "Rise and fall", focus: "Intonation", minTier: "growth", minutes: 8,
    summary: "Explore how pitch changes meaning in questions and statements.",
    steps: [
      "Say “You're coming tomorrow.” as a statement.",
      "Now say it as a surprised question.",
      "Say “That's interesting.” sounding curious, then sounding unsure.",
      "Notice how your voice carries meaning beyond the words.",
    ],
  },
  {
    id: "chosen-sounds", title: "Sounds you choose to practise", focus: "Pronunciation", minTier: "growth", minutes: 8,
    summary: "Practise specific words you want to say more comfortably. Your accent is welcome; this is about your goals.",
    steps: [
      "Write down three words you sometimes avoid or find tricky.",
      "Say each one slowly three times, then at normal speed.",
      "Use each in a short sentence.",
      "Only practise sounds you want to work on. There is no “correct” accent.",
    ],
  },
  {
    id: "confident-close", title: "A confident close", focus: "Confidence", minTier: "growth", minutes: 5,
    summary: "End what you say clearly instead of trailing off.",
    steps: [
      "Speak for 30 seconds about something you enjoy.",
      "End with a clear closing sentence, such as “That's why it matters to me.”",
      "Keep your voice steady on the last words.",
      "Repeat once, noticing how it feels to finish deliberately.",
    ],
  },
  {
    id: "listen-and-summarise", title: "Listen and summarise", focus: "Listening", minTier: "opportunity", minutes: 10,
    summary: "Build listening skills by summarising what you hear.",
    steps: [
      "Listen to a short podcast segment or talk (two to three minutes).",
      "Summarise the main point aloud in two sentences.",
      "Add one question you would ask the speaker.",
      "Note anything you'd like to listen for next time.",
    ],
  },
  {
    id: "one-minute-pitch", title: "One-minute pitch", focus: "Structure", minTier: "opportunity", minutes: 10,
    summary: "Present an idea, project or yourself in one clear minute.",
    steps: [
      "Write three bullet points: what, why it matters, what you need.",
      "Start the timer and speak for one minute using only those bullets.",
      "Listen back if you recorded, and note one thing to keep and one to change.",
      "Try once more.",
    ],
  },
];

export const SELF_ASSESSMENT_DIMENSIONS = [
  { key: "clarity", label: "Clarity", low: "Hard to follow", high: "Very clear" },
  { key: "pace", label: "Pace", low: "Rushed or very slow", high: "Comfortable" },
  { key: "confidence", label: "How confident I felt", low: "Not at all", high: "Very" },
] as const;

export function getExercise(id: string) {
  return PRACTICE_EXERCISES.find((e) => e.id === id) ?? null;
}
