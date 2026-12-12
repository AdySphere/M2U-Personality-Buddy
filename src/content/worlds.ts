import type { GrowthWorld } from "@/lib/db/types";

export const DEFAULT_WORLDS: Omit<GrowthWorld, "updated_at">[] = [
  {
    id: "know-yourself",
    number: 1,
    title: "Know Yourself",
    theme: "Self-awareness and personal identity",
    tagline: "Notice what matters to you, and why.",
    description:
      "Explore your strengths, values, interests and the areas you would like to grow. These are reflections, not labels: you decide what fits.",
    focus: ["Strengths", "Values", "Interests", "Identity", "Ambitions"],
    is_published: true,
    sort_order: 1,
  },
  {
    id: "find-your-voice",
    number: 2,
    title: "Find Your Voice",
    theme: "Communication, expression and confidence",
    tagline: "Say what you mean, in your own voice.",
    description:
      "Practise clarity, pace, structure and confidence. Every accent is welcome here: the aim is to be understood and to feel comfortable, never to sound like someone else.",
    focus: ["Clarity", "Pace", "Structure", "Listening", "Presenting"],
    is_published: true,
    sort_order: 2,
  },
  {
    id: "navigate-your-world",
    number: 3,
    title: "Navigate Your World",
    theme: "Cultural adaptability and social confidence",
    tagline: "Find your footing in unfamiliar places.",
    description:
      "Work through real-life situations such as a new country, campus or workplace. Consider context and other perspectives, and choose how you want to show up.",
    focus: ["New environments", "Cross-cultural communication", "Belonging", "Uncertainty"],
    is_published: true,
    sort_order: 3,
  },
  {
    id: "get-opportunity-ready",
    number: 4,
    title: "Get Opportunity Ready",
    theme: "Turning ambition into practical action",
    tagline: "Turn what you want into what you do next.",
    description:
      "Prepare for interviews, applications and professional conversations, and break your ambitions into steps you can actually take.",
    focus: ["Interview Lab", "Application Studio", "Professional communication", "Opportunity planning"],
    is_published: true,
    sort_order: 4,
  },
  {
    id: "become-yourself",
    number: 5,
    title: "Become Yourself",
    theme: "Personal growth and ownership of your journey",
    tagline: "Your path, your pace, your version of success.",
    description:
      "Reflect on progress, learn from setbacks, build resilience and celebrate the steps you take. There is no single correct version of success.",
    focus: ["Reflection", "Resilience", "Milestones", "Future self"],
    is_published: true,
    sort_order: 5,
  },
];
