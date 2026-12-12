-- M2U Personality Buddy — initial schema
-- Run with the Supabase CLI (`supabase db push`) or paste into the SQL editor.
-- Every table has Row Level Security enabled. Personal records are readable and
-- writable only by their owner. Admins get aggregate counts through
-- admin_platform_stats() and never read journal, SORA or practice content.

create extension if not exists pgcrypto;

-- ─── Helpers ───────────────────────────────────────────────────────────────

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ─── Membership plans (needed before memberships) ──────────────────────────

create table public.membership_plans (
  id text primary key check (id in ('explorer', 'growth', 'opportunity')),
  name text not null,
  tagline text not null default '',
  monthly_price_aed numeric(10,2) not null default 0 check (monthly_price_aed >= 0),
  annual_price_aed numeric(10,2) not null default 0 check (annual_price_aed >= 0),
  features jsonb not null default '[]'::jsonb,
  limits jsonb not null default '{}'::jsonb,
  sort_order int not null default 0,
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ─── People ────────────────────────────────────────────────────────────────

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text check (char_length(display_name) <= 80),
  age_confirmed_at timestamptz,
  focus_areas text[] not null default '{}',
  opportunities text[] not null default '{}',
  confidence_areas text[] not null default '{}',
  onboarding_completed_at timestamptz,
  last_active_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_last_active_idx on public.profiles (last_active_at);
create index profiles_created_idx on public.profiles (created_at);

create table public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  analytics_consent boolean not null default false,
  product_emails boolean not null default false,
  sora_save_history boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

create or replace function public.admin_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.admin_users where user_id = auth.uid()
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid() and role = 'admin')
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid())
$$;

-- ─── Memberships ───────────────────────────────────────────────────────────

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  plan_id text not null references public.membership_plans(id),
  status text not null default 'active' check (status in ('active', 'trialing', 'past_due', 'canceled', 'expired')),
  billing_interval text not null default 'none' check (billing_interval in ('month', 'year', 'none')),
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  provider text not null default 'none',
  provider_customer_id text,
  provider_subscription_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index memberships_plan_idx on public.memberships (plan_id, status);
create index memberships_provider_sub_idx on public.memberships (provider_subscription_id);

create table public.subscription_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  membership_id uuid references public.memberships(id) on delete set null,
  type text not null,
  provider text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index subscription_events_user_idx on public.subscription_events (user_id, created_at desc);

-- ─── Content ───────────────────────────────────────────────────────────────

create table public.growth_worlds (
  id text primary key,
  number int not null,
  title text not null,
  theme text not null default '',
  tagline text not null default '',
  description text not null default '',
  focus text[] not null default '{}',
  is_published boolean not null default true,
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

create table public.activities (
  id text primary key,
  world_id text not null references public.growth_worlds(id) on delete cascade,
  title text not null,
  summary text not null default '',
  kind text not null check (kind in ('reflection', 'select', 'tool')),
  min_tier text not null default 'explorer' references public.membership_plans(id),
  duration_minutes int not null default 10 check (duration_minutes between 1 and 240),
  content jsonb not null default '{}'::jsonb,
  is_published boolean not null default true,
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);
create index activities_world_idx on public.activities (world_id, sort_order);

create table public.content_categories (
  id text primary key,
  name text not null,
  description text not null default ''
);

create table public.perspectives (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title text not null,
  kind text not null check (kind in ('article', 'interview', 'conversation', 'story')),
  summary text not null default '',
  body text not null default '',
  category_id text references public.content_categories(id) on delete set null,
  contributor_name text,
  contributor_role text,
  contributor_consent boolean not null default false,
  media_url text,
  is_sample boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- A named contributor can only be published with recorded consent.
  constraint perspectives_consent check (status = 'draft' or contributor_name is null or contributor_consent)
);
create index perspectives_status_idx on public.perspectives (status, published_at desc);

-- ─── Personal growth records (owner only) ──────────────────────────────────

create table public.activity_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_id text not null references public.activities(id) on delete cascade,
  world_id text not null references public.growth_worlds(id) on delete cascade,
  responses jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index activity_completions_user_idx on public.activity_completions (user_id, created_at desc);

create table public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) <= 160),
  body text not null check (char_length(body) <= 20000),
  kind text not null default 'reflection' check (kind in ('reflection', 'milestone')),
  world_id text references public.growth_worlds(id) on delete set null,
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index journal_entries_user_idx on public.journal_entries (user_id, created_at desc);

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) <= 160),
  why text not null default '',
  world_id text references public.growth_worlds(id) on delete set null,
  target_date date,
  status text not null default 'active' check (status in ('active', 'completed', 'paused')),
  reflection text not null default '',
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index goals_user_idx on public.goals (user_id, status);

create table public.goal_steps (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.goals(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) <= 200),
  due_date date,
  done boolean not null default false,
  sort_order int not null default 0,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);
create index goal_steps_goal_idx on public.goal_steps (goal_id, sort_order);
create index goal_steps_user_idx on public.goal_steps (user_id);

create table public.confidence_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ratings jsonb not null default '{}'::jsonb,
  note text not null default '',
  created_at timestamptz not null default now()
);
create index confidence_checkins_user_idx on public.confidence_checkins (user_id, created_at desc);

create table public.interview_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  track text not null,
  answers jsonb not null default '[]'::jsonb,
  self_rating int check (self_rating between 1 and 5),
  created_at timestamptz not null default now()
);
create index interview_sessions_user_idx on public.interview_sessions (user_id, created_at desc);

-- Recordings are never uploaded: only timings and self-assessment are stored.
create table public.communication_practice_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exercise_id text not null,
  duration_seconds int check (duration_seconds >= 0),
  words_per_minute int check (words_per_minute >= 0),
  self_assessment jsonb not null default '{}'::jsonb,
  notes text not null default '',
  created_at timestamptz not null default now()
);
create index practice_sessions_user_idx on public.communication_practice_sessions (user_id, created_at desc);

create table public.scenario_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  scenario_id text not null,
  path jsonb not null default '[]'::jsonb,
  reflection text not null default '',
  created_at timestamptz not null default now()
);
create index scenario_sessions_user_idx on public.scenario_sessions (user_id, created_at desc);

create table public.sora_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Conversation',
  context text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index sora_conversations_user_idx on public.sora_conversations (user_id, updated_at desc);

create table public.sora_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.sora_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) <= 12000),
  created_at timestamptz not null default now()
);
create index sora_messages_conv_idx on public.sora_messages (conversation_id, created_at);

create table public.usage_counters (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  period text not null check (period ~ '^\d{4}-\d{2}$'),
  sora_messages int not null default 0,
  ai_feedback int not null default 0,
  updated_at timestamptz not null default now(),
  unique (user_id, period)
);

-- ─── Operations ────────────────────────────────────────────────────────────

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) <= 200),
  topic text not null check (char_length(topic) <= 60),
  message text not null check (char_length(message) between 1 and 5000),
  status text not null default 'new' check (status in ('new', 'handled')),
  created_at timestamptz not null default now()
);
create index contact_messages_status_idx on public.contact_messages (status, created_at desc);

create table public.platform_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  target_type text not null,
  target_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_created_idx on public.audit_logs (created_at desc);

-- ─── updated_at triggers ───────────────────────────────────────────────────

do $$
declare t text;
begin
  foreach t in array array['membership_plans','profiles','user_preferences','memberships','growth_worlds','activities',
                           'perspectives','journal_entries','goals','sora_conversations','usage_counters','platform_settings']
  loop
    execute format('create trigger %I_touch before update on public.%I for each row execute function public.touch_updated_at()', t, t);
  end loop;
end $$;

-- Goal steps must belong to a goal owned by the same user.
create or replace function public.goal_step_owner_check()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.goals g where g.id = new.goal_id and g.user_id = new.user_id) then
    raise exception 'goal step owner mismatch';
  end if;
  return new;
end $$;
create trigger goal_steps_owner before insert or update on public.goal_steps
  for each row execute function public.goal_step_owner_check();

-- SORA messages must belong to a conversation owned by the same user.
create or replace function public.sora_message_owner_check()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.sora_conversations c where c.id = new.conversation_id and c.user_id = new.user_id) then
    raise exception 'sora message owner mismatch';
  end if;
  return new;
end $$;
create trigger sora_messages_owner before insert or update on public.sora_messages
  for each row execute function public.sora_message_owner_check();

-- ─── New users: profile, preferences, Explorer membership ──────────────────
-- Sign-up passes { display_name, age_confirmed: true } as user metadata.
-- The app refuses sign-up without the 18+ confirmation; this trigger records it.

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, display_name, age_confirmed_at)
  values (
    new.id,
    coalesce(new.email, ''),
    nullif(left(coalesce(new.raw_user_meta_data->>'display_name', ''), 80), ''),
    case when (new.raw_user_meta_data->>'age_confirmed') = 'true' then now() else null end
  )
  on conflict (id) do nothing;
  insert into public.user_preferences (user_id) values (new.id) on conflict do nothing;
  insert into public.memberships (user_id, plan_id, status, billing_interval, provider)
  values (new.id, 'explorer', 'active', 'none', 'none') on conflict (user_id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep profile email in sync when a user changes it.
create or replace function public.handle_user_email_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.profiles set email = coalesce(new.email, '') where id = new.id;
  return new;
end $$;
create trigger on_auth_user_email_changed after update of email on auth.users
  for each row when (old.email is distinct from new.email) execute function public.handle_user_email_change();

-- ─── Usage counters (users can read, never write directly) ─────────────────

create or replace function public.increment_usage(field text)
returns void language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  p text := to_char(now() at time zone 'utc', 'YYYY-MM');
begin
  if uid is null then raise exception 'not signed in'; end if;
  if field not in ('sora_messages', 'ai_feedback') then raise exception 'unknown counter'; end if;
  insert into public.usage_counters (id, user_id, period) values (uid::text || ':' || p, uid, p)
    on conflict (id) do nothing;
  execute format('update public.usage_counters set %I = %I + 1 where id = $1', field, field) using uid::text || ':' || p;
end $$;
revoke all on function public.increment_usage(text) from public, anon;
grant execute on function public.increment_usage(text) to authenticated;

-- ─── Admin statistics (aggregates only) ────────────────────────────────────

create or replace function public.admin_platform_stats(since7 timestamptz, since30 timestamptz, period text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_staff() then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'users', (select count(*) from profiles),
    'activeLast7Days', (select count(*) from profiles where last_active_at >= since7),
    'newLast30Days', (select count(*) from profiles where created_at >= since30),
    'onboarded', (select count(*) from profiles where onboarding_completed_at is not null),
    'activityCompletions', (select count(*) from activity_completions),
    'journalEntries', (select count(*) from journal_entries),
    'goals', (select count(*) from goals),
    'interviewSessions', (select count(*) from interview_sessions),
    'practiceSessions', (select count(*) from communication_practice_sessions),
    'scenarioSessions', (select count(*) from scenario_sessions),
    'soraMessagesThisMonth', (select coalesce(sum(sora_messages), 0) from usage_counters where usage_counters.period = admin_platform_stats.period),
    'newContactMessages', (select count(*) from contact_messages where status = 'new'),
    'planCounts', (
      select jsonb_build_object(
        'explorer', count(*) filter (where plan_id = 'explorer'),
        'growth', count(*) filter (where plan_id = 'growth'),
        'opportunity', count(*) filter (where plan_id = 'opportunity'))
      from memberships)
  );
end $$;
revoke all on function public.admin_platform_stats(timestamptz, timestamptz, text) from public, anon;
grant execute on function public.admin_platform_stats(timestamptz, timestamptz, text) to authenticated;

-- ─── Row Level Security ────────────────────────────────────────────────────

alter table public.membership_plans enable row level security;
alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.admin_users enable row level security;
alter table public.memberships enable row level security;
alter table public.subscription_events enable row level security;
alter table public.growth_worlds enable row level security;
alter table public.activities enable row level security;
alter table public.content_categories enable row level security;
alter table public.perspectives enable row level security;
alter table public.activity_completions enable row level security;
alter table public.journal_entries enable row level security;
alter table public.goals enable row level security;
alter table public.goal_steps enable row level security;
alter table public.confidence_checkins enable row level security;
alter table public.interview_sessions enable row level security;
alter table public.communication_practice_sessions enable row level security;
alter table public.scenario_sessions enable row level security;
alter table public.sora_conversations enable row level security;
alter table public.sora_messages enable row level security;
alter table public.usage_counters enable row level security;
alter table public.contact_messages enable row level security;
alter table public.platform_settings enable row level security;
alter table public.audit_logs enable row level security;

-- Owner-only tables: one policy per table for select/insert/update/delete.
do $$
declare t text;
begin
  foreach t in array array['activity_completions','journal_entries','goals','goal_steps','confidence_checkins',
                           'interview_sessions','communication_practice_sessions','scenario_sessions',
                           'sora_conversations','sora_messages']
  loop
    execute format('create policy "%s: owner" on public.%I for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t, t);
  end loop;
end $$;

-- Profiles: owner reads/updates own; staff can read the directory (no private content lives here).
create policy "profiles: owner read" on public.profiles for select to authenticated using (id = auth.uid() or public.is_staff());
create policy "profiles: owner insert" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles: owner update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
-- Users may only change these columns; email and age confirmation are set by the server.
revoke update on public.profiles from authenticated;
grant update (display_name, focus_areas, opportunities, confidence_areas, onboarding_completed_at, last_active_at) on public.profiles to authenticated;

create policy "prefs: owner" on public.user_preferences for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Usage counters: read own; writes only through increment_usage().
create policy "usage: owner read" on public.usage_counters for select to authenticated using (user_id = auth.uid());

-- Admin roles: a user can see their own role; admins manage roles.
create policy "admin_users: self or admin read" on public.admin_users for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "admin_users: admin write" on public.admin_users for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Plans: public read of active plans; admins edit.
create policy "plans: public read" on public.membership_plans for select to anon, authenticated using (is_active or public.is_staff());
create policy "plans: admin write" on public.membership_plans for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Memberships: read own; only admins (or the service role via webhooks) write.
create policy "memberships: owner or admin read" on public.memberships for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "memberships: admin write" on public.memberships for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "sub events: owner or admin read" on public.subscription_events for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "sub events: admin insert" on public.subscription_events for insert to authenticated with check (public.is_admin());

-- Published content is public; editors and admins manage it.
create policy "worlds: public read" on public.growth_worlds for select to anon, authenticated using (is_published or public.is_staff());
create policy "worlds: staff write" on public.growth_worlds for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "activities: public read" on public.activities for select to anon, authenticated using (is_published or public.is_staff());
create policy "activities: staff write" on public.activities for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "categories: public read" on public.content_categories for select to anon, authenticated using (true);
create policy "categories: staff write" on public.content_categories for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "perspectives: public read" on public.perspectives for select to anon, authenticated using (status = 'published' or public.is_staff());
create policy "perspectives: staff write" on public.perspectives for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Contact form: anyone may submit; staff read and triage.
create policy "contact: anyone insert" on public.contact_messages for insert to anon, authenticated with check (status = 'new');
create policy "contact: staff read" on public.contact_messages for select to authenticated using (public.is_staff());
create policy "contact: staff update" on public.contact_messages for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "contact: admin delete" on public.contact_messages for delete to authenticated using (public.is_admin());

-- Platform settings (company details shown in the footer) are public; admins edit.
create policy "settings: public read" on public.platform_settings for select to anon, authenticated using (true);
create policy "settings: admin write" on public.platform_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Audit log: append-only for staff (as themselves); admins read. No update/delete policy.
create policy "audit: staff insert" on public.audit_logs for insert to authenticated with check (public.is_staff() and actor_id = auth.uid());
create policy "audit: admin read" on public.audit_logs for select to authenticated using (public.is_admin());

-- ─── Seed plans (commercial hypotheses; edit in Admin → Plans) ─────────────

insert into public.membership_plans (id, name, tagline, monthly_price_aed, annual_price_aed, features, limits, sort_order) values
('explorer', 'Explorer', 'Start wherever you are.', 0, 0,
  '["Your personal dashboard","Selected exercises in all five worlds","Journal (up to 30 entries)","Up to 2 active goals","Selected SORA conversations each month","General interview practice"]',
  '{"journalEntries":30,"activeGoals":2,"soraMessagesPerMonth":30,"interviewTracks":["general"],"practiceExercises":3,"advancedInsights":false}', 1),
('growth', 'Growth', 'Go deeper, at your own pace.', 49, 468,
  '["Expanded access across the five worlds","More interactive exercises","Unlimited journal entries","Personal goal tracking (up to 10 active goals)","Increased SORA usage","University interview practice"]',
  '{"journalEntries":null,"activeGoals":10,"soraMessagesPerMonth":300,"interviewTracks":["general","university"],"practiceExercises":null,"advancedInsights":false}', 2),
('opportunity', 'Opportunity', 'Prepare for what''s next.', 99, 948,
  '["Everything in Growth","All Interview Lab tracks","Application Studio tools","Full communication practice library","Advanced progress insights","Higher SORA usage limits"]',
  '{"journalEntries":null,"activeGoals":null,"soraMessagesPerMonth":1000,"interviewTracks":"all","practiceExercises":null,"advancedInsights":true}', 3)
on conflict (id) do nothing;
