-- STATIKS // CP OS — Supabase PostgreSQL Schema

create table if not exists user_profiles (
  id uuid primary key references auth.users(id),
  xp integer not null default 0,
  pie_coins integer not null default 150,
  streak_days integer not null default 1,
  last_active_date date default current_date,
  boost_remaining integer not null default 0,
  freeze_shields integer not null default 1,
  active_theme text not null default 'default',
  sound_enabled boolean not null default true,
  cf_handle text,
  lc_handle text,
  updated_at timestamptz default now()
);

create table if not exists dsa_topics (
  id text primary key,
  user_id uuid references auth.users(id),
  phase text not null,
  topic text not null,
  subtopics text not null,
  target_problems integer not null,
  solved_problems integer not null default 0,
  confidence smallint not null default 0,
  status text not null default 'Not Started',
  ref_label text,
  ref_url text,
  notes text
);

create table if not exists cs_core_modules (
  id text primary key,
  user_id uuid references auth.users(id),
  subject text not null,
  module_name text not null,
  concepts text not null,
  interview_weight text not null,
  status text not null default 'Not Started',
  confidence smallint not null default 0,
  last_revised date
);

create table if not exists problem_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  logged_date date not null default current_date,
  platform text not null,
  problem_name text not null,
  problem_url text,
  rating_difficulty text,
  primary_topic text,
  solve_type text not null,
  independent text not null,
  time_minutes integer default 0,
  bottleneck_tag text default 'None',
  key_insight text,
  resolve_due boolean default false,
  created_at timestamptz default now()
);

create table if not exists contest_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  contest_date date not null default current_date,
  platform text not null,
  contest_name text not null,
  format text not null,
  solved_count integer not null default 0,
  total_problems integer not null default 6,
  upsolved_count integer not null default 0,
  rank_achieved text,
  old_rating integer,
  new_rating integer,
  reflection text,
  created_at timestamptz default now()
);

create table if not exists career_opportunities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  company text not null,
  role text not null,
  season text,
  channel text,
  status text not null default 'Target',
  notes text,
  portal_url text,
  created_at timestamptz default now()
);

create table if not exists hackathons_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  name text not null,
  item_type text not null,
  track text,
  team text,
  dates text,
  status text not null default 'Upcoming',
  tech_stack text,
  url text,
  created_at timestamptz default now()
);
