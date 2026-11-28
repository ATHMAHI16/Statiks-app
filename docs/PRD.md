# STATIKS // CP OS — Product Requirements Document (Antigravity 2.0 Build Spec)

Drop this file into `docs/PRD.md` inside your Google Antigravity 2.0 workspace to build **STATIKS**, your full-stack, production-grade **Matiks-inspired Competitive Programming, DSA, CS Core, Placement & Hackathon OS**.

## 1. Product Vision & Core Goals

**STATIKS** transforms placement, internship, hackathon, and competitive programming preparation into a high-retention esports arena. Instead of passive spreadsheets, every problem solved, contest upsolved, CS core module revised, and hackathon milestone shipped triggers immediate **XP**, **Pie Coins (`π`)**, rank progression, streak protection, tactile audio-visual feedback, and spendable rewards.

| Pillar | Target Outcome | Gamification Loop |
| :--- | :--- | :--- |
| **Complete DSA & Pure CP** | Master 28 topics across 5 phases (Foundations → Pure CP & Quant-Edge) | `+15 XP / +5 π` per solve; `+150 XP / +50 π` on Topic Mastery |
| **CS Core & Subjects** | Interview-ready coverage across 26 modules (OS, DBMS, CN, OOP, COA, System Design, Math/Quant, SWE) | `+40 XP / +15 π` on Revised; `+85 XP / +30 π` on Interview-Ready |
| **Multi-Platform Problem Log** | Unified tracking for Codeforces, LeetCode, CSES, AtCoder, CodeChef with bottleneck tagging | `+40 XP / +15 π` base; `+25 XP / +10 π` bonus for Independent or Upsolve |
| **Pure CP Mindset Engine** | Enforce 35-min zero-hint thinking, `+2` contest upsolving, and live rating trajectory | `+120 XP / +40 π` per contest; `+50 XP / +20 π` for `>= 2` upsolves |
| **Placements & Hackathons** | Track internships, Quant competitions (IICPC QuantFest 2027), and hackathons | `+40 XP` per stage advance; `+200 XP / +75 π` on submission/win; `+300 XP` on Offer |

## 2. Production Tech Stack (Antigravity 2.0)

| Layer | Recommended Stack | Purpose |
| :--- | :--- | :--- |
| **Framework** | Next.js 15 (App Router) + TypeScript | Fast routing, SSR/RSC, clean modular architecture |
| **Styling & Motion** | Tailwind CSS + Framer Motion + `canvas-confetti` | Tactile 3D buttons, spring physics, floating `+XP / +π` bursts |
| **State & Persistence** | Zustand (`persist` middleware) + Supabase (PostgreSQL + Auth) | Zero-latency optimistic UI updates with cloud sync across devices |
| **Data Visualization** | Recharts | Rating trajectory line chart, Phase mastery bar/radar chart, platform split |
| **Icons & Audio** | `lucide-react` + Web Audio API Synth Hook | Crisp vector icons + zero-latency synthesized coin/level-up chimes |
| **Optional Live Sync** | Codeforces Public API (`https://codeforces.com/api/user.status`, `user.rating`) | Auto-import solved problems & contest ratings by handle |

## 3. Locked Statiks Design System (Matiks-Inspired) & Motion Physics

### Color Tokens

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#111214` | Primary obsidian canvas background |
| `--bg-surface` | `#1E2024` | Elevated card surfaces & modals |
| `--bg-surface-2` | `#252830` | Nested panels, inputs, secondary buttons |
| `--border-dark` | `#2E323B` | Subtle structural card borders |
| `--accent-lime` | `#9BEC00` | Primary Statiks Lime (XP, streaks, active tabs, CTA buttons) |
| `--accent-lime-shadow` | `#6BA300` | 3D tactile bottom border (`border-b-4`) on Lime buttons |
| `--accent-pie-gold` | `#FFE100` | Pie Coins (`π`), bounties, mastery stars, shop CTAs |
| `--accent-streak-red` | `#FF4D6D` | Streak flame, high-yield badges, bottleneck tags, Grandmaster rank |
| `--accent-core-cyan` | `#38BDF8` | CS Core subjects, external links, technical tags |

### Unlockable Theme Accents (π Vault)
- **Default:** Statiks Lime (`#9BEC00` / `#6BA300`)
- **Cyber Neon (`150 π`):** Electric Cyan (`#00F5D4` / `#00A892`)
- **Solar Grandmaster (`150 π`):** Grandmaster Amber (`#FF9F1C` / `#B86B00`)

### Typography
- **Display / Numbers / Timers / Ranks:** `Bebas Neue` (`letter-spacing: 0.04em`)
- **UI Body & Cards:** `Plus Jakarta Sans`
- **Code, Ratings, Topic IDs, Counters:** `JetBrains Mono`

### Tactile Animation Spec (Framer Motion)
- **3D Pressable Buttons:** `border-b-4` at rest; `whileTap={{ y: 3 }}` reducing bottom border to `1px` with `duration: 0.08`.
- **Card Hover:** `whileHover={{ y: -2 }}` with `border-color` glow transition (`type: "spring", stiffness: 420, damping: 28`).
- **Floating Reward Particles:** On every XP/`π` award, spawn an anchored floating badge (`+40 XP +15 π`) at pointer coordinates (`initial={{ opacity: 0, y: 6, scale: 0.8 }}`, `animate={{ opacity: [0, 1, 0], y: -64, scale: [0.8, 1.08, 0.95] }}`, `duration: 1.1`).
- **XP Bar:** Animated shimmer gradient + smooth spring width interpolation.
- **Confetti & Chimes:** Trigger `canvas-confetti` + Web Audio ascending triad on Quest Claim, Topic Mastery, Contest Log, Rank Up, or Offer Unlocked.

## 4. Gamification & Rank Engine

### Competitive Programmer Rank Ladder

| Badge | Rank Title | Minimum XP | Color |
| :--- | :--- | ---: | :--- |
| `L1` | NEWBIE | 0 | `#9CA3AF` |
| `L2` | PUPIL | 400 | `#4ADE80` |
| `L3` | SPECIALIST | 1,000 | `#2DD4BF` |
| `L4` | EXPERT | 1,900 | `#60A5FA` |
| `L5` | CANDIDATE MASTER | 3,200 | `#C084FC` |
| `L6` | MASTER | 5,000 | `#FBBF24` |
| `GM` | GRANDMASTER | 7,500 | `#FF4D6D` |

### Core Mechanics
1. **2x XP Overdrive (`120 π`):** Stores `boost_remaining += 5`; every XP-granting action doubles XP and decrements `boost_remaining` by `1`.
2. **Streak & Streak Freeze (`100 π`):** Daily check-in or first solve of the day increments `streak_days`. If a calendar day is missed and `freeze_shields > 0`, automatically consume 1 shield instead of resetting `streak_days` to `1`.
3. **Custom Real-Life Rewards:** Users can create custom rewards inside the `π` Vault (e.g., Cold Coffee, Movie Night, Gaming Hour) with custom `π` Coin costs.

## 5. Database Schema (Supabase / PostgreSQL)

```sql
create table user_profiles (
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

create table dsa_topics (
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

create table cs_core_modules (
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

create table problem_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  logged_date date not null default current_date,
  platform text not null,
  problem_name text not null,
  problem_url text,
  rating_difficulty text,
  primary_topic text,
  solve_type text not null, -- Practice | Upsolve | Live Contest | Virtual
  independent text not null, -- Yes | With Hint | Read Editorial
  time_minutes integer default 0,
  bottleneck_tag text default 'None',
  key_insight text,
  resolve_due boolean default false,
  created_at timestamptz default now()
);

create table contest_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  contest_date date not null default current_date,
  platform text not null,
  contest_name text not null,
  format text not null, -- Rated | Virtual
  solved_count integer not null default 0,
  total_problems integer not null default 6,
  upsolved_count integer not null default 0,
  rank_achieved text,
  old_rating integer,
  new_rating integer,
  reflection text,
  created_at timestamptz default now()
);

create table career_opportunities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  company text not null,
  role text not null,
  season text,
  channel text,
  status text not null default 'Target', -- Target | Applied | OA | Interview | Offer | Rejected
  notes text,
  portal_url text,
  created_at timestamptz default now()
);

create table hackathons_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  name text not null,
  item_type text not null, -- Hackathon | Portfolio Project | Research
  track text,
  team text,
  dates text,
  status text not null default 'Upcoming', -- Upcoming | Active | Submitted | Finalist | Won
  tech_stack text,
  url text,
  created_at timestamptz default now()
);
```
