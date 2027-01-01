-- Lexi. Supabase Cloud Sync Schema (Optional Phase 3+)
-- Designed for offline-first sync with conflict-safe append-only review_logs.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text default 'Học viên',
  selected_level text not null default 'B1' check (selected_level in ('A1','A2','B1','B2','C1','C2')),
  accent text not null default 'US' check (accent in ('UK','US')),
  daily_goal integer not null default 15 check (daily_goal between 5 and 200),
  updated_at timestamptz not null default now()
);

create table if not exists public.bookmarks (
  user_id uuid not null references auth.users (id) on delete cascade,
  word_id text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_deleted boolean not null default false,
  primary key (user_id, word_id)
);

-- Append-only log prevents losing SRS history across multiple offline devices
create table if not exists public.review_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  word_id text not null,
  rating text not null check (rating in ('again','hard','good','easy')),
  ease_factor numeric(4,2) not null,
  interval_days integer not null,
  repetitions integer not null,
  reviewed_at timestamptz not null default now()
);

create table if not exists public.daily_stats (
  user_id uuid not null references auth.users (id) on delete cascade,
  study_date date not null,
  words_reviewed integer not null default 0,
  minutes_spent integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, study_date)
);

create table if not exists public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  endpoint text not null,
  tokens_used integer default 0,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.bookmarks enable row level security;
alter table public.review_logs enable row level security;
alter table public.daily_stats enable row level security;
alter table public.ai_usage_logs enable row level security;

create policy "Users own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "Users own bookmarks" on public.bookmarks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users own review logs" on public.review_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users own daily stats" on public.daily_stats
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users read own ai usage" on public.ai_usage_logs
  for select using (auth.uid() = user_id);
