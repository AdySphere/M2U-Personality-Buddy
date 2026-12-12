import type { Activity } from "@/lib/db/types";

type Seed = Omit<Activity, "updated_at" | "is_published"> & { is_published?: boolean };

const p = (id: string, label: string, help?: string) => ({ id, label, ...(help ? { help } : {}) });

const seeds: Seed[] = [
  // ── World 1: Know Yourself ─────────────────────────────────────────────
  {
    id: "strengths-in-action", world_id: "know-yourself", sort_order: 1, kind: "reflection", min_tier: "explorer", duration_minutes: 10,
    title: "Strengths in action",
    summary: "Look back at moments when things went well to notice the strengths you already use.",
    content: {
      intro: "Strengths often show up in ordinary moments. Think of specific times rather than general qualities.",
      prompts: [
        p("moment", "Describe a recent moment when you felt capable or proud. What happened?", "Keep it small and specific: a conversation, a task, a decision."),
        p("strength", "What did you do in that moment that made the difference?"),
        p("others", "What do friends, family or colleagues tend to ask you for help with?"),
        p("use-more", "Where could you use one of these strengths more often in the next month?"),
      ],
    },
  },
  {
    id: "values-compass", world_id: "know-yourself", sort_order: 2, kind: "select", min_tier: "explorer", duration_minutes: 12,
    title: "Your values compass",
    summary: "Choose the values that guide you, then reflect on how they show up in your choices.",
    content: {
      intro: "Values are not right or wrong. They are what you care about most when you have to choose.",
      instruction: "Choose between 3 and 5 values that feel most like you right now.",
      options: ["Family", "Curiosity", "Independence", "Faith or spirituality", "Achievement", "Kindness", "Creativity", "Security", "Adventure", "Fairness", "Learning", "Community", "Honesty", "Freedom", "Health", "Recognition", "Service", "Tradition", "Growth", "Balance"],
      min: 3, max: 5,
      followUp: [
        p("why", "Why do these values matter to you? Where did they come from?"),
        p("tension", "Is there a time when two of your values pulled you in different directions?"),
        p("live", "What is one small way you could live one of these values this week?"),
      ],
    },
  },
  {
    id: "interest-map", world_id: "know-yourself", sort_order: 3, kind: "reflection", min_tier: "explorer", duration_minutes: 8,
    title: "Interest map",
    summary: "Map what draws your attention, so your next steps can follow your curiosity.",
    content: {
      prompts: [
        p("lose-time", "What could you spend hours on without noticing the time?"),
        p("curious", "What topics do you find yourself reading or watching about, even when no one asks you to?"),
        p("problem", "What problem in the world would you most like to help solve?"),
      ],
    },
  },
  {
    id: "identity-layers", world_id: "know-yourself", sort_order: 4, kind: "reflection", min_tier: "growth", duration_minutes: 15,
    title: "Layers of who you are",
    summary: "Reflect on the places, languages and communities that have shaped you.",
    content: {
      intro: "Many people carry more than one place, language or community with them. All of them can be part of who you are.",
      prompts: [
        p("places", "Which places have shaped you most, and how?"),
        p("languages", "Which languages or ways of speaking do you use, and with whom?"),
        p("adapt", "When do you feel you change how you present yourself? What do you notice about that?"),
        p("keep", "What parts of yourself do you want to keep, wherever you go?"),
      ],
    },
  },
  {
    id: "growth-edges", world_id: "know-yourself", sort_order: 5, kind: "reflection", min_tier: "growth", duration_minutes: 10,
    title: "Your growth edges",
    summary: "Name the areas you want to develop, framed as next steps rather than weaknesses.",
    content: {
      prompts: [
        p("area", "What is one area you would like to feel more confident in?"),
        p("looks-like", "If you made progress here, what would look different in six months?"),
        p("first", "What is the smallest first step you could take?"),
      ],
    },
  },
  // ── World 2: Find Your Voice ───────────────────────────────────────────
  {
    id: "practice-studio", world_id: "find-your-voice", sort_order: 1, kind: "tool", min_tier: "explorer", duration_minutes: 10,
    title: "Communication Practice Studio",
    summary: "Guided speaking exercises on clarity, pace, intonation and structure, with optional private recording.",
    content: { intro: "Practise out loud at your own pace. Recordings stay on your device unless you choose otherwise.", href: "/practice", cta: "Open the Practice Studio" },
  },
  {
    id: "say-it-in-three", world_id: "find-your-voice", sort_order: 2, kind: "reflection", min_tier: "explorer", duration_minutes: 8,
    title: "Say it in three",
    summary: "Structure a thought in three clear parts: point, reason, example.",
    content: {
      intro: "A clear structure helps listeners follow you, whatever your accent or language. Try the Point, Reason, Example pattern.",
      prompts: [
        p("topic", "Pick a question you have opinions about (for example: should university be free?)."),
        p("point", "Your point, in one sentence."),
        p("reason", "Your main reason, in one or two sentences."),
        p("example", "A specific example that supports it."),
      ],
    },
  },
  {
    id: "confident-introduction", world_id: "find-your-voice", sort_order: 3, kind: "reflection", min_tier: "explorer", duration_minutes: 10,
    title: "Your confident introduction",
    summary: "Write a 30-second introduction you can adapt for classes, events and interviews.",
    content: {
      prompts: [
        p("who", "Who you are, in a sentence that feels natural to say."),
        p("what", "What you are doing or interested in right now."),
        p("hook", "One detail people might remember you by."),
        p("ask", "A question or invitation that keeps the conversation going."),
      ],
    },
  },
  {
    id: "listening-reflection", world_id: "find-your-voice", sort_order: 4, kind: "reflection", min_tier: "growth", duration_minutes: 10,
    title: "Listening well",
    summary: "Notice how you listen, and practise reflecting back what you heard.",
    content: {
      prompts: [
        p("recent", "Think of a recent conversation. How much of it were you listening, and how much planning your reply?"),
        p("reflect", "Write how you might summarise the other person's main point in one sentence."),
        p("question", "Write one open question you could have asked to understand them better."),
      ],
    },
  },
  {
    id: "presentation-plan", world_id: "find-your-voice", sort_order: 5, kind: "reflection", min_tier: "growth", duration_minutes: 15,
    title: "Presentation planner",
    summary: "Plan a short talk with a clear message, structure and opening.",
    content: {
      prompts: [
        p("audience", "Who is your audience, and what do they already know?"),
        p("message", "If they remember one thing, what should it be?"),
        p("structure", "List your three main sections."),
        p("opening", "Write your first two sentences."),
        p("nerves", "What helps you feel steadier before speaking?"),
      ],
    },
  },
  // ── World 3: Navigate Your World ───────────────────────────────────────
  {
    id: "scenario-simulator", world_id: "navigate-your-world", sort_order: 1, kind: "tool", min_tier: "explorer", duration_minutes: 10,
    title: "Cultural Scenario Simulator",
    summary: "Step into realistic situations, choose your response and explore different perspectives.",
    content: { href: "/scenarios", cta: "Open the Scenario Simulator" },
  },
  {
    id: "new-place-reflection", world_id: "navigate-your-world", sort_order: 2, kind: "reflection", min_tier: "explorer", duration_minutes: 10,
    title: "Arriving somewhere new",
    summary: "Reflect on a time you were new, and what helped you settle.",
    content: {
      prompts: [
        p("when", "Describe a time you were new somewhere: a school, city, job or group."),
        p("hard", "What felt unfamiliar or hard at first?"),
        p("helped", "What or who helped you feel more at home?"),
        p("next", "What would you tell yourself if you were arriving somewhere new tomorrow?"),
      ],
    },
  },
  {
    id: "unwritten-rules", world_id: "navigate-your-world", sort_order: 3, kind: "reflection", min_tier: "growth", duration_minutes: 12,
    title: "Noticing unwritten rules",
    summary: "Practise observing the norms of a new environment without judging them.",
    content: {
      intro: "Every environment has unwritten rules: how people greet each other, disagree, use time or ask for help. Noticing them is a skill.",
      prompts: [
        p("environment", "Choose an environment you are in or about to enter."),
        p("observe", "What unwritten rules have you noticed (or would you look out for)?"),
        p("compare", "How are these similar to or different from places you know well?"),
        p("ask", "Who could you ask if you are unsure what is expected?"),
      ],
    },
  },
  {
    id: "handling-uncertainty", world_id: "navigate-your-world", sort_order: 4, kind: "reflection", min_tier: "growth", duration_minutes: 10,
    title: "Steady in uncertainty",
    summary: "Separate what you can control from what you can't when things feel unclear.",
    content: {
      prompts: [
        p("situation", "What feels uncertain for you right now?"),
        p("control", "What parts of it can you influence?"),
        p("let-go", "What parts are outside your control?"),
        p("step", "What is one action you can take this week on the part you control?"),
      ],
    },
  },
  // ── World 4: Get Opportunity Ready ─────────────────────────────────────
  {
    id: "interview-lab", world_id: "get-opportunity-ready", sort_order: 1, kind: "tool", min_tier: "explorer", duration_minutes: 20,
    title: "Interview Lab",
    summary: "Answer real interview questions and get structured feedback on clarity and relevance.",
    content: { href: "/interview", cta: "Open the Interview Lab" },
  },
  {
    id: "opportunity-planner", world_id: "get-opportunity-ready", sort_order: 2, kind: "tool", min_tier: "explorer", duration_minutes: 15,
    title: "Opportunity Planner",
    summary: "Define an ambition, break it into steps and track your progress.",
    content: { href: "/goals/new", cta: "Plan an opportunity" },
  },
  {
    id: "achievement-stories", world_id: "get-opportunity-ready", sort_order: 3, kind: "reflection", min_tier: "growth", duration_minutes: 15,
    title: "Application Studio: achievement stories",
    summary: "Turn your experiences into clear achievement stories for applications and CVs.",
    content: {
      intro: "Use Situation, Task, Action, Result. Focus on what you did and what changed.",
      prompts: [
        p("situation", "Situation: where were you and what was happening?"),
        p("task", "Task: what needed to be done, and what was your role?"),
        p("action", "Action: what did you do? Use “I” and specific verbs."),
        p("result", "Result: what changed? Include numbers or feedback if you have them."),
        p("learned", "What did you learn that you would bring to the next opportunity?"),
      ],
    },
  },
  {
    id: "personal-statement", world_id: "get-opportunity-ready", sort_order: 4, kind: "reflection", min_tier: "opportunity", duration_minutes: 25,
    title: "Application Studio: personal statement builder",
    summary: "Build the core of a personal statement from your motivations, experiences and goals.",
    content: {
      prompts: [
        p("motivation", "What draws you to this course, role or programme? Be specific."),
        p("evidence", "Which experiences show this interest in action?"),
        p("skills", "Which skills have you developed that will help you succeed?"),
        p("perspective", "What perspective or background do you bring?"),
        p("future", "Where do you hope this opportunity will lead?"),
      ],
    },
  },
  {
    id: "professional-email", world_id: "get-opportunity-ready", sort_order: 5, kind: "reflection", min_tier: "growth", duration_minutes: 10,
    title: "Professional communication: the clear email",
    summary: "Draft a professional email with a clear purpose, context and request.",
    content: {
      intro: "A clear email states its purpose early, gives only the context needed and makes the request easy to answer.",
      prompts: [
        p("purpose", "Subject line that states the purpose."),
        p("greeting", "Greeting and one-line introduction of who you are."),
        p("context", "The context, in two or three sentences."),
        p("request", "Your specific request, including any timing."),
        p("close", "A polite close."),
      ],
    },
  },
  {
    id: "networking-conversation", world_id: "get-opportunity-ready", sort_order: 6, kind: "reflection", min_tier: "opportunity", duration_minutes: 10,
    title: "Networking conversations",
    summary: "Prepare openers, questions and a graceful follow-up for professional events.",
    content: {
      prompts: [
        p("opener", "Two ways you could start a conversation at an event."),
        p("questions", "Three questions you could ask someone about their work."),
        p("share", "How you would describe what you are looking for, in one sentence."),
        p("follow-up", "A short follow-up message you could send afterwards."),
      ],
    },
  },
  // ── World 5: Become Yourself ───────────────────────────────────────────
  {
    id: "confidence-checkin", world_id: "become-yourself", sort_order: 1, kind: "tool", min_tier: "explorer", duration_minutes: 3,
    title: "Confidence check-in",
    summary: "Record how confident you feel in different situations and see how it changes over time.",
    content: { href: "/check-in", cta: "Start a check-in" },
  },
  {
    id: "learning-from-setbacks", world_id: "become-yourself", sort_order: 2, kind: "reflection", min_tier: "explorer", duration_minutes: 10,
    title: "Learning from a setback",
    summary: "Look at something that didn't go to plan with curiosity rather than criticism.",
    content: {
      prompts: [
        p("what", "What happened, described as plainly as you can?"),
        p("felt", "How did it feel at the time, and how does it feel now?"),
        p("learned", "What did it teach you about yourself or the situation?"),
        p("friend", "What would you say to a friend in the same position?"),
      ],
    },
  },
  {
    id: "future-self-letter", world_id: "become-yourself", sort_order: 3, kind: "reflection", min_tier: "explorer", duration_minutes: 15,
    title: "A letter from your future self",
    summary: "Write from the perspective of yourself, a year from now.",
    content: {
      prompts: [
        p("letter", "Write a short letter from yourself one year from now. What has changed? What are you proud of?", "There is no right answer. Write what feels true and hopeful to you."),
        p("advice", "What advice does your future self give you for this month?"),
      ],
    },
  },
  {
    id: "celebrate-progress", world_id: "become-yourself", sort_order: 4, kind: "reflection", min_tier: "growth", duration_minutes: 8,
    title: "Celebrating progress",
    summary: "Notice the progress you have made, including the quiet kind.",
    content: {
      prompts: [
        p("then-now", "What can you do now that you couldn't (or wouldn't) do a year ago?"),
        p("quiet", "What is a quiet win that no one else may have noticed?"),
        p("celebrate", "How will you acknowledge it?"),
      ],
    },
  },
  {
    id: "resilience-toolkit", world_id: "become-yourself", sort_order: 5, kind: "reflection", min_tier: "growth", duration_minutes: 12,
    title: "Your resilience toolkit",
    summary: "Gather the people, habits and reminders that help you recover when things get hard.",
    content: {
      prompts: [
        p("people", "Who can you turn to when things feel difficult?"),
        p("habits", "Which habits help you feel steadier?"),
        p("reminder", "What reminder would you like to read on a hard day?"),
      ],
    },
  },
];

export const DEFAULT_ACTIVITIES: Omit<Activity, "updated_at">[] = seeds.map((s) => ({ is_published: true, ...s }));
