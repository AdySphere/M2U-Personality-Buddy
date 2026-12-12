export const FOCUS_AREAS = [
  { id: "self-awareness", label: "Understanding myself better", world: "know-yourself" },
  { id: "communication", label: "Expressing myself clearly", world: "find-your-voice" },
  { id: "public-speaking", label: "Speaking in front of others", world: "find-your-voice" },
  { id: "new-environments", label: "Settling into new environments", world: "navigate-your-world" },
  { id: "cross-cultural", label: "Communicating across cultures", world: "navigate-your-world" },
  { id: "interviews", label: "Interviews and applications", world: "get-opportunity-ready" },
  { id: "planning", label: "Turning ambitions into a plan", world: "get-opportunity-ready" },
  { id: "resilience", label: "Building resilience", world: "become-yourself" },
] as const;

export const OPPORTUNITIES = [
  "University or college",
  "Studying abroad",
  "Scholarship",
  "Internship",
  "First job",
  "Career change",
  "Moving to a new country",
  "Starting a project or business",
  "Not sure yet",
] as const;

/** Situations used in onboarding and the confidence check-in. */
export const CONFIDENCE_SITUATIONS = [
  { id: "speaking-up", label: "Speaking up in a group" },
  { id: "meeting-new-people", label: "Meeting new people" },
  { id: "presenting", label: "Presenting or public speaking" },
  { id: "interviews", label: "Interviews" },
  { id: "unfamiliar-places", label: "Being in unfamiliar places" },
  { id: "talking-about-myself", label: "Talking about myself and my achievements" },
  { id: "asking-for-help", label: "Asking for help" },
] as const;

export const CONFIDENCE_SCALE = [
  { value: 1, label: "Not yet" },
  { value: 2, label: "A little" },
  { value: 3, label: "Somewhat" },
  { value: 4, label: "Mostly" },
  { value: 5, label: "Very" },
] as const;
