import type { Tier } from "@/lib/db/types";

export interface InterviewQuestion {
  id: string;
  text: string;
  kind: "behavioural" | "motivation" | "general";
  tip: string;
}
export interface InterviewTrack {
  id: string;
  title: string;
  summary: string;
  minTier: Tier;
  questions: InterviewQuestion[];
}

export const INTERVIEW_TRACKS: InterviewTrack[] = [
  {
    id: "general",
    title: "General interview",
    summary: "Common questions that appear in most interviews.",
    minTier: "explorer",
    questions: [
      { id: "g1", kind: "general", text: "Tell me about yourself.", tip: "Present, past, future: what you do now, what led you here, and what you are looking for next. Aim for about a minute." },
      { id: "g2", kind: "behavioural", text: "Describe a time you worked in a team to solve a problem.", tip: "Use Situation, Task, Action, Result. Focus on what you did." },
      { id: "g3", kind: "general", text: "What is one strength you would bring, and how have you used it?", tip: "Name the strength, then prove it with a short example." },
      { id: "g4", kind: "behavioural", text: "Tell me about a mistake you made and what you learned.", tip: "Choose a real but manageable example, and spend most of the answer on what you changed." },
      { id: "g5", kind: "motivation", text: "Why are you interested in this opportunity?", tip: "Connect something specific about the opportunity to your experience and goals." },
    ],
  },
  {
    id: "university",
    title: "University admissions",
    summary: "Questions often asked in university or scholarship interviews.",
    minTier: "growth",
    questions: [
      { id: "u1", kind: "motivation", text: "Why do you want to study this subject?", tip: "Show where the interest started and how you have explored it." },
      { id: "u2", kind: "general", text: "Tell us about something you have read or learned outside the classroom.", tip: "Pick something you genuinely engaged with and share your own view on it." },
      { id: "u3", kind: "behavioural", text: "Describe a challenge you have overcome.", tip: "Focus on your actions and what you learned, not only the difficulty." },
      { id: "u4", kind: "motivation", text: "How would you contribute to our community?", tip: "Be specific about what you would join, start or bring." },
    ],
  },
  {
    id: "internship",
    title: "Internship and first job",
    summary: "Behavioural questions for early-career roles.",
    minTier: "opportunity",
    questions: [
      { id: "i1", kind: "behavioural", text: "Tell me about a time you had to learn something quickly.", tip: "Explain how you approached learning, not just that you did it." },
      { id: "i2", kind: "behavioural", text: "Describe a time you disagreed with someone. What happened?", tip: "Show respect for the other view and how you reached an outcome." },
      { id: "i3", kind: "behavioural", text: "Give an example of when you managed several priorities.", tip: "Describe how you decided what came first." },
      { id: "i4", kind: "motivation", text: "Where do you see yourself in a few years?", tip: "Show direction and curiosity rather than a fixed plan." },
    ],
  },
  {
    id: "cross-cultural",
    title: "International and cross-cultural roles",
    summary: "Questions about adaptability and working across cultures.",
    minTier: "opportunity",
    questions: [
      { id: "c1", kind: "behavioural", text: "Tell me about a time you adapted to an unfamiliar environment.", tip: "Describe what you noticed, what you changed and what you kept." },
      { id: "c2", kind: "behavioural", text: "Describe working with someone whose communication style was different from yours.", tip: "Avoid generalising about groups. Talk about the individual and the situation." },
      { id: "c3", kind: "general", text: "What does inclusion mean to you in practice?", tip: "Give a concrete example of something you did or would do." },
    ],
  },
];

export function getTrack(id: string) {
  return INTERVIEW_TRACKS.find((t) => t.id === id) ?? null;
}
