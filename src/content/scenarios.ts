import type { Tier } from "@/lib/db/types";

export interface ScenarioChoice {
  id: string;
  label: string;
  /** What might happen next. Framed as one possibility, not a verdict. */
  outcome: string;
  /** A perspective to consider. */
  perspective: string;
  next: string | null;
}
export interface ScenarioNode {
  id: string;
  text: string;
  choices: ScenarioChoice[];
}
export interface Scenario {
  id: string;
  title: string;
  setting: string;
  summary: string;
  minTier: Tier;
  start: string;
  nodes: Record<string, ScenarioNode>;
  closingPrompt: string;
}

export const SCENARIOS: Scenario[] = [
  {
    id: "group-project",
    title: "The first group project",
    setting: "New university",
    summary: "Your first group meeting moves fast and you haven't had a chance to speak.",
    minTier: "explorer",
    start: "s1",
    closingPrompt: "What would help you contribute in the next meeting, in a way that still feels like you?",
    nodes: {
      s1: {
        id: "s1",
        text: "It is your second week at a university in a new country. Your project group meets for the first time. Three people are talking quickly, finishing each other's sentences and assigning tasks. You have an idea about the topic, but there hasn't been a pause.",
        choices: [
          { id: "wait", label: "Wait for a natural pause before speaking", outcome: "The meeting moves on and tasks are assigned before a clear pause comes. You leave with a task you didn't choose.", perspective: "In some groups, waiting for a pause is the respectful norm. In faster-paced groups, people may assume silence means agreement. Neither style is wrong; they are different expectations.", next: "s2" },
          { id: "signal", label: "Raise a hand slightly and say, “Can I add something?”", outcome: "The group pauses. One person says, “Of course, go ahead,” and your idea is added to the plan.", perspective: "A short signal phrase gives others a clear cue without needing to interrupt. Many people are glad to make space once they notice it is needed.", next: "s2" },
          { id: "message", label: "Stay quiet, then message the group afterwards", outcome: "Two people reply positively to your message, and one suggests discussing it next time.", perspective: "Written follow-ups suit many people and can be very effective. It may also help to say one sentence in the meeting next time, so the group hears your voice early.", next: "s2" },
        ],
      },
      s2: {
        id: "s2",
        text: "At the next meeting, a group member describes your idea as if it were theirs. They may not have noticed it came from you.",
        choices: [
          { id: "build", label: "“Thanks for picking up my idea. I'd like to build on it…”", outcome: "The group acknowledges your contribution and you lead that part of the discussion.", perspective: "Naming your contribution calmly and moving forward keeps the focus on the work, not the conflict.", next: null },
          { id: "private", label: "Mention it privately to them after the meeting", outcome: "They apologise and say they didn't realise. Next meeting, they credit you.", perspective: "A private conversation can protect relationships, especially if you believe it was unintentional.", next: null },
          { id: "let-go", label: "Let it go this time", outcome: "The project moves on. You notice it still bothers you a little later.", perspective: "Choosing your moments is valid. It can help to decide what you'll do if it happens again.", next: null },
        ],
      },
    },
  },
  {
    id: "indirect-feedback",
    title: "Reading between the lines",
    setting: "New workplace",
    summary: "Your manager's feedback is polite, but you're not sure what it means.",
    minTier: "explorer",
    start: "s1",
    closingPrompt: "How do you prefer to receive feedback, and how could you ask for it in that way?",
    nodes: {
      s1: {
        id: "s1",
        text: "You've just started an internship. Your manager reviews your first report and says, “This is a good start. You might want to look at the structure again when you have time.”",
        choices: [
          { id: "fine", label: "Take it as positive and move on", outcome: "A week later, your manager asks whether you've had a chance to restructure the report.", perspective: "Some people express important requests softly. “When you have time” can sometimes mean “please do this soon.”", next: "s2" },
          { id: "clarify", label: "Ask: “Could you tell me which parts of the structure to focus on, and by when?”", outcome: "Your manager points to two sections and suggests Thursday. You now know exactly what is expected.", perspective: "Clarifying questions are a professional skill, not a sign of weakness. Most managers appreciate them.", next: "s2" },
          { id: "worry", label: "Worry that they're unhappy, but say nothing", outcome: "You spend the evening rewriting everything, including parts that were already good.", perspective: "When feedback is ambiguous, our imagination often fills the gap with the worst case. A short question can save a lot of energy.", next: "s2" },
        ],
      },
      s2: {
        id: "s2",
        text: "On Friday, colleagues invite you to lunch. You don't know anyone well and you're tired after a long week.",
        choices: [
          { id: "join", label: "Join for a short while", outcome: "You learn a few useful things about the team and feel a bit more connected.", perspective: "Informal moments often help relationships at work. Going for part of the time is a reasonable option.", next: null },
          { id: "decline-warmly", label: "Decline warmly and suggest another day", outcome: "Your colleague says, “Sure, next Friday then,” and remembers to invite you.", perspective: "Saying no while showing interest keeps the door open.", next: null },
          { id: "decline", label: "Say you're busy", outcome: "Nobody minds, but the invitation isn't repeated for a while.", perspective: "Rest matters too. If you'd like future invitations, a brief signal of interest can help.", next: null },
        ],
      },
    },
  },
  {
    id: "the-joke",
    title: "The joke that didn't land",
    setting: "Meeting new people",
    summary: "A light comment you make is taken differently than you meant it.",
    minTier: "explorer",
    start: "s1",
    closingPrompt: "What helps you repair a small misunderstanding without losing confidence?",
    nodes: {
      s1: {
        id: "s1",
        text: "At a welcome event, you're chatting with a small group from several different countries. You make a light-hearted comment that would be funny among your friends at home. One person goes quiet and looks uncomfortable.",
        choices: [
          { id: "check", label: "“I think that came out wrong. I meant…”", outcome: "The person smiles and says they misunderstood at first. The conversation relaxes.", perspective: "Humour depends heavily on shared context. A quick, light repair shows awareness and care.", next: "s2" },
          { id: "continue", label: "Carry on as if nothing happened", outcome: "The conversation continues, but the person drifts away from the group soon after.", perspective: "Sometimes moving on is fine, but unacknowledged discomfort can linger.", next: "s2" },
          { id: "over-apologise", label: "Apologise several times", outcome: "The person reassures you, but the attention makes the moment feel bigger than it was.", perspective: "A single, sincere acknowledgement is usually enough. You can be kind to yourself too.", next: "s2" },
        ],
      },
      s2: {
        id: "s2",
        text: "Later, someone asks where you're from and then says, “Oh, you don't sound like it.” You're not sure how they meant it.",
        choices: [
          { id: "curious", label: "Ask: “What did you expect?” with curiosity", outcome: "They pause, then explain they had a narrow idea. You both talk about the many ways people from one place can sound.", perspective: "A curious question can open a real conversation without accusing anyone.", next: null },
          { id: "share", label: "Share a little about the places that shaped how you speak", outcome: "They're interested and the conversation becomes more personal.", perspective: "You get to tell your own story. You don't owe anyone an explanation, but you can offer one if you want to.", next: null },
          { id: "redirect", label: "Smile and change the subject", outcome: "The moment passes. You make a note of how it felt.", perspective: "Not every comment needs a response. Protecting your energy is a valid choice.", next: null },
        ],
      },
    },
  },
  {
    id: "new-country-admin",
    title: "Asking for help in a new country",
    setting: "Moving abroad",
    summary: "You need to sort out paperwork in an office where the process is unfamiliar.",
    minTier: "growth",
    start: "s1",
    closingPrompt: "What preparation would make you feel more confident in a situation like this?",
    nodes: {
      s1: {
        id: "s1",
        text: "You've recently moved and need to register at a local office. The signs are in a language you're still learning, and there seem to be several queues.",
        choices: [
          { id: "ask-staff", label: "Ask a staff member, using simple phrases and a translation app", outcome: "They point you to the right queue and write down the form number for you.", perspective: "Most people respond well to a polite attempt in their language, however imperfect. Tools are there to help.", next: "s2" },
          { id: "observe", label: "Watch what others do for a few minutes first", outcome: "You notice people take a ticket from a machine by the door, and you do the same.", perspective: "Observation is a powerful way to learn unwritten rules quietly.", next: "s2" },
          { id: "leave", label: "Leave and plan to come back with someone who speaks the language", outcome: "You return two days later with a friend. It works, but takes longer.", perspective: "Asking for support is sensible. Over time, it can help to try small steps on your own as well.", next: "s2" },
        ],
      },
      s2: {
        id: "s2",
        text: "At the counter, the official speaks quickly and you only catch part of it.",
        choices: [
          { id: "slower", label: "“Sorry, could you say that more slowly, please?”", outcome: "They slow down and repeat the key points.", perspective: "Asking someone to slow down is a reasonable request in any language.", next: null },
          { id: "write", label: "Ask them to write down the next steps", outcome: "You leave with a clear written list.", perspective: "Writing reduces pressure on listening and gives you something to check later.", next: null },
          { id: "nod", label: "Nod and hope to work it out later", outcome: "At home, you realise you missed a required document.", perspective: "Nodding along is a common response under pressure. Preparing one or two phrases in advance can help next time.", next: null },
        ],
      },
    },
  },
];

export function getScenario(id: string) {
  return SCENARIOS.find((s) => s.id === id) ?? null;
}
