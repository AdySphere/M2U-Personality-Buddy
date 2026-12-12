export type Tier = "explorer" | "growth" | "opportunity";
export type MembershipStatus = "active" | "trialing" | "past_due" | "canceled" | "expired";
export type BillingInterval = "month" | "year" | "none";
export type AdminRole = "admin" | "editor";
export type ActivityKind = "reflection" | "select" | "tool";
export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

interface Timestamps {
  created_at: string;
}

export interface Profile extends Timestamps {
  id: string;
  email: string;
  display_name: string | null;
  age_confirmed_at: string | null;
  focus_areas: string[];
  opportunities: string[];
  confidence_areas: string[];
  onboarding_completed_at: string | null;
  last_active_at: string | null;
  updated_at: string;
}

export interface UserPreferences {
  user_id: string;
  analytics_consent: boolean;
  product_emails: boolean;
  sora_save_history: boolean;
  /** Opt-in: let SORA see a summary of the user's latest Discover snapshot (spec P8). */
  sora_use_personality: boolean;
  updated_at: string;
}

export interface AdminUser extends Timestamps {
  user_id: string;
  role: AdminRole;
}

export interface PlanLimits {
  journalEntries: number | null;
  activeGoals: number | null;
  soraMessagesPerMonth: number;
  interviewTracks: string[] | "all";
  practiceExercises: number | null;
  advancedInsights: boolean;
}

export interface MembershipPlan {
  id: Tier;
  name: string;
  tagline: string;
  monthly_price_aed: number;
  annual_price_aed: number;
  features: string[];
  limits: PlanLimits;
  sort_order: number;
  is_active: boolean;
  updated_at: string;
}

export interface Membership extends Timestamps {
  id: string;
  user_id: string;
  plan_id: Tier;
  status: MembershipStatus;
  billing_interval: BillingInterval;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  provider: string;
  provider_customer_id: string | null;
  provider_subscription_id: string | null;
  updated_at: string;
}

export interface SubscriptionEvent extends Timestamps {
  id: string;
  user_id: string | null;
  membership_id: string | null;
  type: string;
  provider: string;
  payload: Json;
}

export interface GrowthWorld {
  id: string;
  number: number;
  title: string;
  theme: string;
  tagline: string;
  description: string;
  focus: string[];
  is_published: boolean;
  sort_order: number;
  updated_at: string;
}

export interface ReflectionContent {
  intro?: string;
  prompts: { id: string; label: string; help?: string }[];
}
export interface SelectContent {
  intro?: string;
  instruction: string;
  options: string[];
  min: number;
  max: number;
  followUp: { id: string; label: string; help?: string }[];
}
export interface ToolContent {
  intro?: string;
  href: string;
  cta: string;
}
export type ActivityContent = ReflectionContent | SelectContent | ToolContent;

export interface Activity {
  id: string;
  world_id: string;
  title: string;
  summary: string;
  kind: ActivityKind;
  min_tier: Tier;
  duration_minutes: number;
  content: ActivityContent;
  is_published: boolean;
  sort_order: number;
  updated_at: string;
}

export interface ActivityCompletion extends Timestamps {
  id: string;
  user_id: string;
  activity_id: string;
  world_id: string;
  responses: Record<string, string | string[]>;
}

export interface JournalEntry extends Timestamps {
  id: string;
  user_id: string;
  title: string;
  body: string;
  kind: "reflection" | "milestone";
  world_id: string | null;
  tags: string[];
  updated_at: string;
}

export interface Goal extends Timestamps {
  id: string;
  user_id: string;
  title: string;
  why: string;
  world_id: string | null;
  target_date: string | null;
  status: "active" | "completed" | "paused";
  reflection: string;
  completed_at: string | null;
  updated_at: string;
}

export interface GoalStep extends Timestamps {
  id: string;
  goal_id: string;
  user_id: string;
  title: string;
  due_date: string | null;
  done: boolean;
  sort_order: number;
  completed_at: string | null;
}

export interface ConfidenceCheckin extends Timestamps {
  id: string;
  user_id: string;
  ratings: Record<string, number>;
  note: string;
}

export interface InterviewAnswer {
  questionId: string;
  question: string;
  answer: string;
  feedback: InterviewFeedback | null;
}
export interface InterviewFeedback {
  source: "checklist" | "ai";
  strengths: string[];
  suggestions: string[];
  structure: { label: string; present: boolean }[];
  wordCount: number;
}
export interface InterviewSession extends Timestamps {
  id: string;
  user_id: string;
  track: string;
  answers: InterviewAnswer[];
  self_rating: number | null;
}

export interface PracticeSession extends Timestamps {
  id: string;
  user_id: string;
  exercise_id: string;
  duration_seconds: number | null;
  words_per_minute: number | null;
  self_assessment: Record<string, number>;
  notes: string;
}

export interface ScenarioSession extends Timestamps {
  id: string;
  user_id: string;
  scenario_id: string;
  path: { nodeId: string; choiceId: string }[];
  reflection: string;
}

export interface SoraConversation extends Timestamps {
  id: string;
  user_id: string;
  title: string;
  context: string | null;
  updated_at: string;
}

export interface SoraMessage extends Timestamps {
  id: string;
  conversation_id: string;
  user_id: string;
  role: "user" | "assistant";
  content: string;
}

export interface ContentCategory {
  id: string;
  name: string;
  description: string;
}

export interface Perspective extends Timestamps {
  id: string;
  slug: string;
  title: string;
  kind: "article" | "interview" | "conversation" | "story";
  summary: string;
  body: string;
  category_id: string | null;
  contributor_name: string | null;
  contributor_role: string | null;
  contributor_consent: boolean;
  media_url: string | null;
  is_sample: boolean;
  status: "draft" | "published";
  published_at: string | null;
  updated_at: string;
}

export interface ContactMessage extends Timestamps {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  status: "new" | "handled";
}

export interface PlatformSetting {
  key: string;
  value: Json;
  updated_at: string;
}

export interface AuditLog extends Timestamps {
  id: string;
  actor_id: string | null;
  action: string;
  target_type: string;
  target_id: string | null;
  metadata: Json;
}

export interface StoredTrait {
  dimension: "openness" | "conscientiousness" | "extraversion" | "agreeableness" | "emotionalStability";
  score: number;
  band: "lower" | "lowerMiddle" | "middle" | "upperMiddle" | "higher";
  confidenceRange: [number, number];
  userEdited?: boolean;
  userDescription?: string;
}

/** A dated Discover snapshot. Private to its owner. created_at is the "taken at" date shown to users. */
export interface PersonalitySnapshot extends Timestamps {
  id: string;
  user_id: string;
  instrument: "ipip-bfm-50" | "reflection-v1";
  is_validated: boolean;
  context: "general" | "study" | "work" | "personal";
  answers: Record<string, number>;
  traits: StoredTrait[];
  /** "This helped me understand myself without feeling labelled" (1–5), spec §8. */
  feedback_rating: number | null;
}

export interface PersonalityInsight extends Timestamps {
  id: string;
  user_id: string;
  snapshot_id: string;
  key: string;
  area: "confidence" | "communication" | "adaptability";
  text: string;
  user_text: string | null;
  user_edited: boolean;
  hidden: boolean;
  source_dimensions: string[];
  exercise_ids: string[];
  updated_at: string;
}

export interface IdentityReflection extends Timestamps {
  id: string;
  user_id: string;
  snapshot_id: string | null;
  personal_values: string[];
  interests: string[];
  strengths: string[];
  current_transition: string | null;
  free_text: string | null;
}

export interface UsageCounter {
  /** `${user_id}:${period}` where period is YYYY-MM (UTC). */
  id: string;
  user_id: string;
  period: string;
  sora_messages: number;
  ai_feedback: number;
  updated_at: string;
}

export interface Tables {
  profiles: Profile;
  user_preferences: UserPreferences;
  admin_users: AdminUser;
  membership_plans: MembershipPlan;
  memberships: Membership;
  subscription_events: SubscriptionEvent;
  growth_worlds: GrowthWorld;
  activities: Activity;
  activity_completions: ActivityCompletion;
  journal_entries: JournalEntry;
  goals: Goal;
  goal_steps: GoalStep;
  confidence_checkins: ConfidenceCheckin;
  interview_sessions: InterviewSession;
  communication_practice_sessions: PracticeSession;
  scenario_sessions: ScenarioSession;
  sora_conversations: SoraConversation;
  sora_messages: SoraMessage;
  content_categories: ContentCategory;
  perspectives: Perspective;
  contact_messages: ContactMessage;
  platform_settings: PlatformSetting;
  audit_logs: AuditLog;
  usage_counters: UsageCounter;
  personality_snapshots: PersonalitySnapshot;
  personality_insights: PersonalityInsight;
  identity_reflections: IdentityReflection;
}

export type TableName = keyof Tables;
export type Row<T extends TableName> = Tables[T];

/** Primary key column per table (used by upsert and the demo store). */
export const primaryKeys: { [K in TableName]: keyof Tables[K] & string } = {
  profiles: "id",
  user_preferences: "user_id",
  admin_users: "user_id",
  membership_plans: "id",
  memberships: "id",
  subscription_events: "id",
  growth_worlds: "id",
  activities: "id",
  activity_completions: "id",
  journal_entries: "id",
  goals: "id",
  goal_steps: "id",
  confidence_checkins: "id",
  interview_sessions: "id",
  communication_practice_sessions: "id",
  scenario_sessions: "id",
  sora_conversations: "id",
  sora_messages: "id",
  content_categories: "id",
  perspectives: "id",
  contact_messages: "id",
  platform_settings: "key",
  audit_logs: "id",
  usage_counters: "id",
  personality_snapshots: "id",
  personality_insights: "id",
  identity_reflections: "id",
};
