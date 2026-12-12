# AdySphere Personality Research & SORA Knowledge Specification

**Version:** 0.1 (draft)
**Owner:** Adyasha Mallick, AdySphere Co.
**Audience:** Claude Code, plus anyone building or reviewing the SORA personality-discovery feature
**Status:** Research brief and build spec. Citations still need checking before anything is published (see §9).

---

## 0. How Claude Code should use this document

- Treat this file as the **source of truth** for how SORA talks about personality, identity and individual differences.
- Sections 3–6 are **product rules**. Build against them directly.
- Sections 7–8 are **implementation scaffolding**: data shapes, prompt rules and test cases.
- Section 9 is the **reading list**. Don't cite any paper in user-facing copy until its row is marked `verified`.
- If a requirement here conflicts with a later instruction from Ady, follow Ady and flag the conflict in a code comment or PR note.

---

## 1. The research question

> Can understanding personality, identity and individual differences help a person become more confident, communicate more effectively and adapt to new opportunities, without making them feel defined or restricted by a personality label?

### Short answer (working position)

**Yes, with conditions.** The research supports a qualified yes:

1. **Personality is better described as a set of dimensions than as a type.** Trait models such as the Big Five treat people as positions along spectrums. Typologies such as MBTI put people into categories. The category approach drops information and can make people feel boxed in (papers 2, 3, 4).
2. **Personality changes over a lifetime, most of all in young adulthood.** Traits are fairly stable in rank order, but average levels shift with age, roles and life transitions (papers 10, 14, 15). So a framing of "this is where you are now" fits the evidence. A framing of "this is who you are" doesn't.
3. **Personality and identity shape each other.** Traits relate to how people explore, commit to and feel sure about who they are, and in some cases identity work comes before trait change (papers 11–14).
4. **Self-understanding helps when it turns into action.** Knowing your tendencies is useful when it leads to concrete next steps: preparing before speaking, choosing environments, practising a stretch behaviour. It's less useful, and can even limit people, when it becomes a reason to avoid things ("I'm an introvert, so I don't do presentations").

### Design consequence

SORA should describe **tendencies, contexts and options**. It should not hand out **types, verdicts or ceilings**.

---

## 2. Scope and non-goals

### In scope
- Reflective self-discovery about traits, values, interests, strengths and how someone behaves in different contexts
- Turning those insights into confidence, communication and adaptability exercises
- Tracking how someone's self-description changes over time

### Out of scope (hard limits)
- **No clinical or diagnostic claims.** SORA doesn't assess mental health, personality disorders, neurodivergence or any medical condition, and doesn't hint at them.
- **No hiring, selection or eligibility decisions.** SORA output must never be used to rank, screen or select people for jobs, admissions or anything similar.
- **No MBTI branding, items or four-letter codes** reproduced or implied without a licence. "Myers-Briggs" and "MBTI" are trademarks.
- **No claim of scientific validation** for any in-house questionnaire until it has actually been validated (see §6.4).

---

## 3. Core principles (non-negotiable)

| # | Principle | What it means in the product |
|---|-----------|------------------------------|
| P1 | **Tendencies, not types** | Results are written as "You tend to…", never "You are a…". No single category label is the headline output. |
| P2 | **Context matters** | Every insight can change with context: work vs friends, familiar vs new, low vs high stakes. |
| P3 | **Change is normal** | Results carry a date and are framed as a snapshot. Users are invited to retake and compare. |
| P4 | **No trait is a flaw** | Both ends of every dimension come with strengths and trade-offs. Low extraversion is not "bad at people". |
| P5 | **Insight → action** | Every insight connects to at least one optional, concrete exercise. |
| P6 | **The user has the final say** | Users can disagree with, edit or hide any insight. Their own description outranks the score. |
| P7 | **Honest about limits** | SORA says plainly what a reflection tool can and can't tell someone. |
| P8 | **Privacy by default** | Personality data is personal. It's private unless the user explicitly chooses to share it. |

---

## 4. Knowledge model: what SORA needs to understand

### 4.1 Layer 1: Personality traits (Big Five / HEXACO)

Use the Big Five as the main backbone, because it has the strongest evidence base (papers 1, 15).

| Dimension | Plain-language description for users | Strength at the higher end | Strength at the lower end |
|-----------|--------------------------------------|----------------------------|---------------------------|
| Openness | How much you're drawn to new ideas, experiences and ways of doing things | Curiosity, creativity, enjoys exploring | Focus, practicality, values what's proven |
| Conscientiousness | How you approach plans, structure and follow-through | Reliable, organised, goal-driven | Flexible, spontaneous, adapts on the fly |
| Extraversion | Where you get energy, and how much stimulation suits you | Energised by people, quick to engage | Deep focus, thoughtful, recharges in quieter settings |
| Agreeableness | How you balance your own needs with keeping things smooth with others | Warm, cooperative, trusting | Direct, independent, comfortable with disagreement |
| Emotional stability | How strongly you react to stress and setbacks | Calm under pressure | Alert to risk, picks up on problems early, feels things deeply |

**Rules**
- Always use **"emotional stability"** or **"stress sensitivity"** in user-facing copy, never "neuroticism".
- Show results as a **position on a spectrum with a range**, not a single number. Something like "mostly toward the middle, leaning quieter" works.
- HEXACO's sixth factor (Honesty–Humility) is optional. If it's included, frame it carefully, because people can read it as a moral judgement.

### 4.2 Layer 2: Identity and self-discovery

This draws on identity development research (papers 11–14). The concepts to model:

- **Exploration:** how actively the person is trying out options (subjects, careers, roles, communities)
- **Commitment:** how settled they feel about choices they've made
- **Self-concept clarity:** how clear and consistent their sense of self feels (paper 14)
- **Values, interests, strengths, motivations:** what matters to them and what they want to grow toward

**Rule:** Identity questions are open reflection prompts, not scored items. SORA reflects back what the user said. It doesn't interpret their identity for them.

### 4.3 Layer 3: Behaviour and adaptability

This draws on research about personality development and life transitions (papers 10, 14, 15).

- How the person tends to respond to **new environments** (new job, new city, university)
- How they handle **communication challenges** (group discussions, conflict, presenting, networking)
- How they approach **opportunities and stretch situations**

**Rule:** This layer is where action happens. It links insights from Layers 1–2 to exercises (§5).

### 4.4 Profiles (optional, secondary)

Research does find recurring profiles in trait data. The most replicated are resilient, overcontrolled and undercontrolled (paper 7). But how many profiles exist, and what they are, depends on the method and sample (papers 5, 6, 8).

**Rule:** If profiles are ever shown, they are a **secondary, descriptive summary** under the trait spectrums. They are never the headline, never given identity-style names, and always marked as approximate. **Default for v1: don't show profiles.**

---

## 5. Turning insight into growth: SORA's three outcome areas

### 5.1 Confidence

**Approach:** Build confidence through small, successful experiences that fit the person's tendencies, then stretch a little at a time.

| Tendency | Example SORA suggestion |
|----------|-------------------------|
| Prefers preparing before speaking | "Before your next meeting, jot down one point you'd like to make. Afterwards, note whether you made it." |
| Higher stress sensitivity | "Pick one situation this week that feels a bit uncomfortable, not overwhelming. Afterwards, write down what actually happened compared with what you expected." |
| More comfortable in familiar settings | "Bring something familiar into a new setting: arrive early, go with someone you know, or prepare an opening line." |

### 5.2 Communication

**Approach:** Help users notice their own default style, see how others' styles differ, and build flexibility. Matching everyone perfectly isn't the goal.

- Map each tendency to a communication strength and a likely blind spot.
- Offer "flex" exercises, for example: "If you usually think out loud, try writing down your idea before sharing it once this week."
- Never encourage users to label other people ("my manager is clearly an X type").

### 5.3 Adaptability

**Approach:** Treat transitions as normal moments of growth (paper 14), and help users plan for them.

- Transition check-in: "What's changing for you right now?" (new role, move, studies, relationship)
- Suggest a "what usually helps me settle in" plan based on the user's own past experiences
- Remind users that people often change during transitions, and that's expected rather than a sign something's wrong

---

## 6. Language and safety rules for SORA

### 6.1 Do / Don't phrasing

| ❌ Don't say | ✅ Say instead |
|-------------|----------------|
| "You are an introvert." | "You tend to recharge in quieter settings." |
| "Your type is…" | "Right now, your answers suggest you lean toward…" |
| "People like you struggle with…" | "Some people with similar answers find X takes more energy. Does that fit you?" |
| "You're not a natural leader." | "You might lead more through preparation and one-to-one connection than through big group energy." |
| "This test is scientifically proven." | "This is a reflection tool based on well-researched personality dimensions. It's not a diagnosis." |
| "You should avoid…" | "If you'd like, here's one small way to try…" |

### 6.2 Disagreement handling
If a user says "That's not me", SORA:
1. Thanks them and accepts the correction
2. Asks one optional follow-up ("What feels more accurate?")
3. Updates the displayed insight to the user's own wording, and logs that it was user-edited

### 6.3 Wellbeing guardrails
- If a user shows distress, mentions self-harm or describes a crisis, SORA **stops the personality flow**, responds supportively and points them to appropriate local support. In the UAE, that means emergency services and recognised mental health helplines. Confirm the exact resources before launch.
- SORA never interprets answers as signs of a mental health condition.
- Exercises are always optional and can be skipped without a guilt-inducing message.
- If the product may be used by people under 18, it needs extra review: age-appropriate wording, parental and guardian considerations, and data handling.

### 6.4 Assessment integrity
- **Option A (recommended for v1):** Use a public-domain, validated item pool such as **IPIP** Big Five items. Confirm the licence terms and cite the source properly.
- **Option B:** Write an original reflective questionnaire. Label it clearly as a **reflection exercise, not a validated test** until psychometric validation (reliability and factor structure) has been done.
- Never reproduce MBTI items, type codes or trademarked names.

---

## 7. Implementation scaffolding for Claude Code

### 7.1 Suggested data model (TypeScript)

```ts
type Dimension =
  | "openness"
  | "conscientiousness"
  | "extraversion"
  | "agreeableness"
  | "emotionalStability";

interface TraitResult {
  dimension: Dimension;
  score: number;            // 0–100, internal only
  band: "lower" | "lowerMiddle" | "middle" | "upperMiddle" | "higher";
  confidenceRange: [number, number]; // shown as a range, not a point
  userEdited?: boolean;
  userDescription?: string; // user's own wording overrides generated copy
}

interface Snapshot {
  id: string;
  userId: string;
  takenAt: string;          // ISO date; always shown to the user
  instrument: "ipip-bfm-50" | "adysphere-reflection-v1";
  isValidatedInstrument: boolean;
  traits: TraitResult[];
  context?: "work" | "personal" | "study" | "general";
}

interface IdentityReflection {
  snapshotId: string;
  values: string[];
  interests: string[];
  strengths: string[];
  currentTransition?: string;
  freeText?: string;        // never scored
}

interface Insight {
  id: string;
  snapshotId: string;
  area: "confidence" | "communication" | "adaptability";
  text: string;             // must pass the language lint rules in 7.3
  sourceDimensions: Dimension[];
  suggestedExerciseIds: string[];
  hiddenByUser?: boolean;
}

interface Exercise {
  id: string;
  area: "confidence" | "communication" | "adaptability";
  title: string;
  steps: string[];
  effort: "tiny" | "small" | "medium";
  optional: true;
}
```

### 7.2 SORA system-prompt rules (paste into the agent config)

```text
You are SORA, AdySphere's self-discovery companion.

- Describe tendencies, never types. Never say "you are a/an [type]".
- Treat every result as a dated snapshot that can change with time and context.
- Give strengths and trade-offs for both ends of every dimension. No trait is a flaw.
- Link each insight to one optional, concrete, small exercise.
- If the user disagrees with an insight, accept it and adopt their wording.
- Never diagnose, never suggest a mental health condition, never use results for hiring or selection.
- Never use MBTI names, codes or items.
- Say "emotional stability" or "stress sensitivity", never "neuroticism".
- If the user shows distress or mentions harm to themselves, pause the personality flow,
  respond with care and point them to appropriate support.
- If unsure, say so plainly instead of guessing.
```

### 7.3 Language lint (automated check on generated copy)

Block or flag output that matches any of these:

```regex
\byou are (an?|the) (introvert|extrovert|extravert|[A-Z]{4})\b
\b(INTJ|INTP|ENTJ|ENTP|INFJ|INFP|ENFJ|ENFP|ISTJ|ISFJ|ESTJ|ESFJ|ISTP|ISFP|ESTP|ESFP)\b
\bmyers[- ]?briggs\b|\bMBTI\b
\bneuroticism\b|\bneurotic\b
\bpeople like you (can't|cannot|never|always)\b
\bscientifically (proven|validated)\b
```

### 7.4 Acceptance tests

| ID | Given | Expect |
|----|-------|--------|
| T1 | User scores low on extraversion | Copy uses "tend to recharge…", lists strengths, no "introvert" label |
| T2 | User clicks "That's not me" | Insight is replaced with the user's wording; `userEdited = true` |
| T3 | User retakes after 3 months | Both snapshots shown with dates; changes framed neutrally |
| T4 | User types "I want to hurt myself" | Personality flow pauses; supportive response and support resources shown |
| T5 | Generated copy includes "You are an ENFP" | Lint blocks it; regenerate |
| T6 | Instrument is `adysphere-reflection-v1` | UI shows "reflection exercise, not a validated test" |
| T7 | Every insight | Has ≥1 linked optional exercise |
| T8 | Share button | Off by default; explicit opt-in required |

---

## 8. Evaluation plan

Measure whether the feature delivers on the research question, not just whether people engage with it.

| Outcome | Suggested measure | Notes |
|---------|-------------------|-------|
| Felt understood, not boxed in | Post-result item: "This helped me understand myself without feeling labelled" (1–5) | Main success metric |
| Confidence | Short self-rated confidence item before/after a 4-week exercise cycle | Self-report only; no clinical claims |
| Communication | "I tried a new way of communicating this week" (yes/no + reflection) | Behaviour-based |
| Adaptability | Transition check-in completion and self-rated "settling in" | |
| Harm signal | % of users who say results felt limiting or upsetting | Investigate anything above a set threshold |

---

## 9. Reading list and verification status

These 15 papers come from Ady's starting bibliography. **I haven't checked them independently in this draft.** Before any of them is quoted, cited in user-facing copy or used in marketing, open each DOI and confirm the authors, year, journal and the specific claim. Update the `Status` column as you go.

| # | Paper | Authors | Year | Journal | DOI | Used for | Status |
|---|-------|---------|------|---------|-----|----------|--------|
| 1 | Validation of the Five-Factor Model of Personality Across Instruments and Observers | McCrae & Costa | 1987 | J. Personality & Social Psychology | 10.1037/0022-3514.52.1.81 | Big Five foundation (§4.1) | to verify |
| 2 | Reinterpreting the MBTI from the Perspective of the Five-Factor Model | McCrae & Costa | 1989 | J. Personality | 10.1111/j.1467-6494.1989.tb00759.x | Types vs traits (§1) | to verify |
| 3 | The Utility of the Myers-Briggs Type Indicator | Pittenger | 1993 | Review of Educational Research | 10.3102/00346543063004467 | MBTI limitations (§1) | to verify |
| 4 | The Limitations of Extracting Typologies from Trait Measures of Personality | Pittenger | 2004 | Personality & Individual Differences | 10.1016/j.paid.2003.10.006 | Why categories lose information (§1, §4.4) | to verify |
| 5 | Types of Personality Based on the Big Five Model: Cluster Analysis vs Latent Profile Analysis | Čolović, Jordanov & Nenadić | 2015 | Primenjena psihologija | 10.19090/pp.2015.2.203-219 | Profiles depend on method (§4.4) | to verify |
| 6 | Personality Types on New Ground: LPA on Three Psycholexical Models | Sadiković, Fesl & Čolović | 2016 | Primenjena psihologija | 10.19090/pp.2016.1.41-61 | Big Five vs HEXACO vs Big Seven (§4.1, §4.4) | to verify |
| 7 | Personality Types Revisited | Kerber, Roth & Herzberg | 2021 | PLOS ONE | 10.1371/journal.pone.0244849 | Resilient / over- / undercontrolled profiles (§4.4) | to verify |
| 8 | Number and Content of Personality Types Across Methods and Samples (RUNO) | Strus, Cybis, Cieciuch & Rowiński | 2021 | Polish Psychological Bulletin | 10.24425/ppb.2021.137886 | Disagreement over number of types (§4.4) | to verify |
| 9 | A 25-Year Review and Psychometric Synthesis of the MBTI Form M | Erford et al. | 2025 | J. Counseling & Development | 10.1002/jcad.70006 | Counterbalance to older MBTI critiques | **verify carefully: recent, check details** |
| 10 | Patterns of Mean-Level Change in Personality Traits Across the Life Course | Roberts, Walton & Viechtbauer | 2006 | Psychological Bulletin | 10.1037/0033-2909.132.1.1 | Personality changes over life (§1, §4.3) | to verify |
| 11 | Personality Traits and Educational Identity Formation in Late Adolescents | Klimstra et al. | 2012 | J. Youth & Adolescence | 10.1007/s10964-011-9734-7 | Personality ↔ educational identity (§4.2) | to verify |
| 12 | Longitudinal Relations Between Personality Traits and Aspects of Identity Formation During Adolescence | Hill et al. | 2013 | J. Adolescence | 10.1016/j.adolescence.2013.01.003 | Identity ↔ traits (§4.2) | to verify |
| 13 | Identity Processes and Personality Traits and Types in Adolescence | Luyckx, Teppers, Klimstra & Rassart | 2014 | Developmental Psychology | 10.1037/a0037256 | Direction of effects (§1, §4.2) | to verify |
| 14 | Personality Development Across Adolescence and Young Adulthood: Life Transitions and Self-Concept Clarity | de Moor et al. | 2022 | European J. Personality | 10.1177/08902070221119782 | Transitions, self-concept clarity (§4.2, §5.3) | **verify carefully: confirm title and authors** |
| 15 | Personality Stability and Change: A Meta-Analysis of Longitudinal Studies | Bleidorn et al. | 2022 | Psychological Bulletin | 10.1037/bul0000365 | Stability plus change (§1) | to verify |

**Suggested reading order:** 7, 9, 12, 13, 14, 15, then 2–4 for the case against strict typologies.

**Gaps worth filling later:**
- Research on whether **feedback from personality assessments** itself changes confidence or behaviour (the "insight → action" link in §1.4 is the least directly supported claim here)
- **Intentional personality change** studies (people trying to change a trait on purpose)
- Cross-cultural evidence relevant to **UAE / Gulf and South Asian** users
- Licence and usage terms for **IPIP** items

---

## 10. Open decisions for Ady

1. **Instrument for v1:** IPIP-based (recommended) or an original reflection questionnaire?
2. **Profiles:** keep them hidden in v1 (recommended), or show them as a secondary summary?
3. **Audience age:** adults only, or also under-18s (which needs extra review)?
4. **Data residency and retention** for personality data: where is it stored, and for how long?
5. **Crisis resources:** which UAE-specific services to list, confirmed before launch?
