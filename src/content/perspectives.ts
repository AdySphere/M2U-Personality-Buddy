import type { ContentCategory, Perspective } from "@/lib/db/types";

export const DEFAULT_CATEGORIES: ContentCategory[] = [
  { id: "confidence", name: "Confidence", description: "Different ways of building and understanding confidence." },
  { id: "communication", name: "Communication", description: "Expression, language and being understood." },
  { id: "new-environments", name: "New environments", description: "Moving, adapting and belonging." },
  { id: "opportunity", name: "Opportunity", description: "Careers, study and taking the next step." },
];

/**
 * SAMPLE CONTENT FOR DEVELOPMENT ONLY. Not real people or testimonials.
 * is_sample rows are hidden from the public site in production builds.
 */
export const SAMPLE_PERSPECTIVES: Omit<Perspective, "id" | "created_at" | "updated_at">[] = [
  {
    slug: "sample-what-a-perspective-looks-like",
    title: "Sample: what a Perspectives article will look like",
    kind: "article",
    summary: "Placeholder text showing the layout for future approved articles. This is not a real story.",
    body:
      "This is sample content used during development to preview the Perspectives layout.\n\nApproved articles, personal stories and conversations will appear here once contributors have given consent and the content has been reviewed.\n\nNo names, quotes or experiences on this page are real.",
    category_id: "confidence",
    contributor_name: null,
    contributor_role: null,
    contributor_consent: false,
    media_url: null,
    is_sample: true,
    status: "published",
    published_at: new Date("2026-01-01").toISOString(),
  },
  {
    slug: "sample-conversation-format",
    title: "Sample: conversation format preview",
    kind: "conversation",
    summary: "Placeholder showing how recorded conversations will be presented. Not a real conversation.",
    body:
      "This sample demonstrates the conversation layout, which supports a short introduction, an embedded recording and key takeaways.\n\nReal conversations will only be published with the guest's written approval.",
    category_id: "communication",
    contributor_name: null,
    contributor_role: null,
    contributor_consent: false,
    media_url: null,
    is_sample: true,
    status: "published",
    published_at: new Date("2026-01-02").toISOString(),
  },
];
