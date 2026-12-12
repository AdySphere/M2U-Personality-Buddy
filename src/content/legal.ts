/**
 * INITIAL DRAFTS. These require review by a qualified legal professional
 * (including UAE data-protection requirements) before public launch.
 * Text in [square brackets] must be completed with verified details.
 */
export interface LegalDoc {
  slug: string;
  title: string;
  summary: string;
  sections: { heading: string; body: string[] }[];
}

export const LEGAL_DOCS: LegalDoc[] = [
  {
    slug: "privacy",
    title: "Privacy Policy",
    summary: "How M2U Personality Buddy collects, uses and protects your personal information.",
    sections: [
      { heading: "Who we are", body: ["M2U Personality Buddy is operated by AdySphere Co (“we”, “us”). [Registered address and contact details to be confirmed.]"] },
      { heading: "Who M2U Personality Buddy is for", body: ["M2U Personality Buddy is currently available only to people aged 18 and over. We do not knowingly collect personal information from anyone under 18. If you believe someone under 18 has created an account, please contact us so we can delete it."] },
      { heading: "Information we collect", body: [
        "Account information: your email address, the name you'd like us to use, and your confirmation that you are 18 or over.",
        "Content you create: journal entries, goals, reflections, exercise responses, confidence check-ins, interview practice answers and SORA conversations.",
        "Preferences: onboarding answers you choose to give (which you can skip or change), and your communication and privacy settings.",
        "Membership information: your plan and its status. If paid plans launch, payment details will be handled by our payment provider; we will not store full card numbers.",
        "Technical information: essential cookies to keep you signed in, and, only if you agree, privacy-conscious product analytics.",
        "Voice recordings: practice recordings stay in your browser and are not uploaded to our servers.",
      ] },
      { heading: "How we use your information", body: [
        "To provide your personal dashboard, tools and progress tracking.",
        "To generate SORA responses and feedback when you ask for them (see the AI Use Disclaimer).",
        "To manage your account and membership, respond to messages and keep the service secure.",
        "With your consent, to understand how features are used so we can improve them.",
        "We do not sell your personal information and do not use your private reflections for advertising.",
      ] },
      { heading: "AI processing", body: ["When you use SORA or AI feedback, the relevant text is sent to our AI provider [provider name and data-processing terms to be confirmed] to generate a response. We send only what is needed for that request. You can turn off saving of SORA history and delete your conversations at any time."] },
      { heading: "Sharing", body: ["We share information only with service providers who help us run M2U Personality Buddy (such as hosting, database, error monitoring, analytics with consent, AI and, in future, payments), under appropriate agreements, or where required by law. [List of sub-processors and their locations to be confirmed.]"] },
      { heading: "International transfers", body: ["Some providers may process data outside the United Arab Emirates. [Transfer safeguards to be confirmed by legal review.]"] },
      { heading: "Retention", body: ["We keep your information while your account is active. When you delete your account, we delete your personal content and account data, except where we must keep limited records for legal reasons. [Retention periods to be confirmed.]"] },
      { heading: "Your choices and rights", body: ["You can view and edit your information, export your data and delete your account from Settings. You can withdraw analytics consent through Cookie settings at any time. For other requests, contact us. [Applicable rights under UAE law to be confirmed.]"] },
      { heading: "Security", body: ["We use encryption in transit, access controls, row-level database security and other safeguards. No system is perfectly secure, so please use a strong, unique password."] },
      { heading: "Changes", body: ["We'll let you know about significant changes to this policy before they take effect."] },
    ],
  },
  {
    slug: "terms",
    title: "Terms of Use",
    summary: "The terms that apply when you use M2U Personality Buddy.",
    sections: [
      { heading: "About these terms", body: ["These terms apply to your use of M2U Personality Buddy, operated by AdySphere Co. By creating an account you agree to them."] },
      { heading: "Eligibility", body: ["You must be 18 or over to create an account."] },
      { heading: "What M2U Personality Buddy is, and isn't", body: [
        "M2U Personality Buddy is a personal development and practical preparation platform.",
        "It is not a mental-health treatment service, medical service, accredited educational institution, university admissions authority or employment-placement service.",
        "We don't promise any particular outcome, including confidence, admissions, jobs or career results.",
      ] },
      { heading: "Your account", body: ["Keep your login details secure and tell us if you think your account has been accessed without permission."] },
      { heading: "Your content", body: ["You own what you write. You give us permission to store and process it only to provide the service to you. Private content isn't shared publicly."] },
      { heading: "Acceptable use", body: ["Don't misuse the service, attempt to access other people's data, interfere with security, or use M2U Personality Buddy for anything unlawful or harmful. See also the Community Guidelines."] },
      { heading: "Memberships", body: ["Paid memberships are not yet available. When they launch, pricing, billing, renewal, cancellation and refund terms will be set out here before you can subscribe. [To be completed.]"] },
      { heading: "AI features", body: ["AI-generated responses may be inaccurate or incomplete. Use your own judgement. See the AI Use Disclaimer."] },
      { heading: "Ending your use", body: ["You can delete your account at any time. We may suspend accounts that breach these terms."] },
      { heading: "Liability", body: ["[Limitation of liability, governing law and dispute resolution to be drafted by legal counsel.]"] },
    ],
  },
  {
    slug: "cookies",
    title: "Cookie Policy",
    summary: "How M2U Personality Buddy uses cookies and similar technologies.",
    sections: [
      { heading: "Essential cookies", body: ["We use essential cookies to keep you signed in securely. These are always on because the service can't work without them."] },
      { heading: "Analytics (optional)", body: ["With your permission, we use privacy-conscious product analytics (PostHog) to understand which features are useful. Analytics is off until you choose “Allow analytics”, text on screen is masked, and session recording is disabled. You can change your choice at any time from “Cookie settings” in the footer."] },
      { heading: "No advertising cookies", body: ["We don't use advertising or cross-site tracking cookies."] },
      { heading: "Local storage", body: ["We store your cookie choice in your browser. Practice recordings are kept in your browser's memory only for the current session."] },
    ],
  },
  {
    slug: "ai-disclaimer",
    title: "AI Use Disclaimer",
    summary: "What SORA and AI feedback can and can't do.",
    sections: [
      { heading: "What SORA is", body: ["SORA is an AI companion that helps you reflect, practise communication and plan next steps. Its responses are generated automatically by an AI model."] },
      { heading: "What SORA is not", body: ["SORA is not a therapist, counsellor, doctor or other professional. It cannot diagnose anything, and it is not a guaranteed source of career, admissions, legal or financial advice."] },
      { heading: "Limits of AI feedback", body: [
        "AI responses can be wrong, incomplete or unsuitable for your situation. Please use your own judgement and check important information with a qualified person.",
        "Interview feedback focuses on structure, clarity and relevance. It doesn't predict how a real interviewer will assess you.",
        "We don't offer automatic accent scoring or speech analysis.",
      ] },
      { heading: "Your data", body: ["Your messages are sent to our AI provider to generate a reply. You can delete your SORA history at any time and choose not to save new conversations."] },
      { heading: "If you are struggling", body: ["If you're in distress or thinking about harming yourself, please reach out to someone you trust or a professional, and contact local emergency services if you are in danger (in the UAE, call 999 for police or 998 for an ambulance)."] },
    ],
  },
  {
    slug: "community",
    title: "Community Guidelines",
    summary: "How we keep M2U Personality Buddy respectful and safe.",
    sections: [
      { heading: "Respect every voice", body: ["M2U Personality Buddy celebrates different backgrounds, accents and ways of communicating. Content that mocks, shames or stereotypes people isn't allowed."] },
      { heading: "Contributions to Perspectives", body: ["Guest stories and conversations are published only with the contributor's explicit consent and after review. We don't publish invented testimonials or endorsements."] },
      { heading: "Be honest", body: ["Don't impersonate others or share content you don't have permission to share."] },
      { heading: "Reporting", body: ["If you see something that concerns you, contact us through the Contact page."] },
      { heading: "Note", body: ["M2U Personality Buddy doesn't currently include public user-to-user community features. These guidelines apply to contributions and will be expanded if community features are added."] },
    ],
  },
];
