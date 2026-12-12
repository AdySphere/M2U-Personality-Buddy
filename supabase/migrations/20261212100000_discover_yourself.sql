-- M2U Personality Buddy — "Discover yourself" (personality snapshots)
-- Run after 20261212000000_initial_schema.sql. Safe to run once in the Supabase SQL editor.
-- Rules: docs/PERSONALITY_SPEC.md. Personality data is private to its owner (P8):
-- no admin or staff policy reads it; admins only see aggregates via admin_platform_stats().

alter table public.user_preferences
  add column if not exists sora_use_personality boolean not null default false;

create table if not exists public.personality_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  instrument text not null check (instrument in ('ipip-bfm-50', 'reflection-v1')),
  is_validated boolean not null default true,
  context text not null default 'general' check (context in ('general', 'study', 'work', 'personal')),
  answers jsonb not null default '{}'::jsonb,
  traits jsonb not null default '[]'::jsonb,
  feedback_rating int check (feedback_rating between 1 and 5),
  created_at timestamptz not null default now()
);
create index if not exists personality_snapshots_user_idx on public.personality_snapshots (user_id, created_at desc);

create table if not exists public.personality_insights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  snapshot_id uuid not null references public.personality_snapshots(id) on delete cascade,
  key text not null,
  area text not null check (area in ('confidence', 'communication', 'adaptability')),
  text text not null,
  user_text text check (char_length(user_text) <= 1000),
  user_edited boolean not null default false,
  hidden boolean not null default false,
  source_dimensions text[] not null default '{}',
  exercise_ids text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists personality_insights_snapshot_idx on public.personality_insights (snapshot_id);
create index if not exists personality_insights_user_idx on public.personality_insights (user_id);

create table if not exists public.identity_reflections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  snapshot_id uuid references public.personality_snapshots(id) on delete set null,
  personal_values text[] not null default '{}',
  interests text[] not null default '{}',
  strengths text[] not null default '{}',
  current_transition text check (char_length(current_transition) <= 1000),
  free_text text check (char_length(free_text) <= 4000),
  created_at timestamptz not null default now()
);
create index if not exists identity_reflections_user_idx on public.identity_reflections (user_id, created_at desc);

drop trigger if exists personality_insights_touch on public.personality_insights;
create trigger personality_insights_touch before update on public.personality_insights
  for each row execute function public.touch_updated_at();

-- Insights must belong to a snapshot owned by the same user.
create or replace function public.personality_insight_owner_check()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.personality_snapshots s where s.id = new.snapshot_id and s.user_id = new.user_id) then
    raise exception 'insight owner mismatch';
  end if;
  return new;
end $$;
drop trigger if exists personality_insights_owner on public.personality_insights;
create trigger personality_insights_owner before insert or update on public.personality_insights
  for each row execute function public.personality_insight_owner_check();

alter table public.personality_snapshots enable row level security;
alter table public.personality_insights enable row level security;
alter table public.identity_reflections enable row level security;

drop policy if exists "personality_snapshots: owner" on public.personality_snapshots;
create policy "personality_snapshots: owner" on public.personality_snapshots for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "personality_insights: owner" on public.personality_insights;
create policy "personality_insights: owner" on public.personality_insights for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "identity_reflections: owner" on public.identity_reflections;
create policy "identity_reflections: owner" on public.identity_reflections for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Admin stats: add Discover aggregates (counts and the "felt understood" rating only).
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
    'personalitySnapshots', (select count(*) from personality_snapshots),
    'feltUnderstoodRatings', (select count(*) from personality_snapshots where feedback_rating is not null),
    'feltUnderstoodAverage', (select round(avg(feedback_rating)::numeric, 2) from personality_snapshots where feedback_rating is not null),
    'feltLimitingCount', (select count(*) from personality_snapshots where feedback_rating <= 2),
    'insightsEditedByUsers', (select count(*) from personality_insights where user_edited),
    'planCounts', (
      select jsonb_build_object(
        'explorer', count(*) filter (where plan_id = 'explorer'),
        'growth', count(*) filter (where plan_id = 'growth'),
        'opportunity', count(*) filter (where plan_id = 'opportunity'))
      from memberships)
  );
end $$;
