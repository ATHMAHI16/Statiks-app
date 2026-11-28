export type ThemeId = "default" | "cyber" | "solar";

export type NavTab =
  | "arena"
  | "planner"
  | "dsa"
  | "cscore"
  | "problems"
  | "contests"
  | "career"
  | "vault";

export type TopicStatus = "Not Started" | "In Progress" | "Mastered";
export type CoreStatus = "Not Started" | "In Progress" | "Revised" | "Interview-Ready";
export type InterviewWeight = "Critical" | "High" | "Medium";

export type PlatformType =
  | "Codeforces"
  | "LeetCode"
  | "CSES"
  | "AtCoder"
  | "CodeChef"
  | "Other";

export type SolveType = "Practice" | "Upsolve" | "Live Contest" | "Virtual";
export type IndependentType = "Yes" | "With Hint" | "Read Editorial";
export type BottleneckTag =
  | "None"
  | "Observation Gap"
  | "Math/Proof"
  | "Edge Case/WA"
  | "TLE/Complexity"
  | "Implementation Bug"
  | "Unknown Technique";

export type CareerStatus =
  | "Target"
  | "Applied"
  | "OA"
  | "Interview"
  | "Offer"
  | "Rejected";

export type HackathonStatus =
  | "Upcoming"
  | "Active"
  | "Submitted"
  | "Finalist"
  | "Won";

export interface RankDef {
  badge: string;
  title: string;
  minXp: number;
  color: string;
}

export interface DsaTopic {
  id: string;
  phase: string;
  topic: string;
  subtopics: string;
  target_problems: number;
  solved_problems: number;
  confidence: number; // 0..5
  status: TopicStatus;
  ref_label?: string;
  ref_url?: string;
  tip?: string;
  notes?: string;
}

export interface CsCoreModule {
  id: string;
  subject: string;
  module_name: string;
  concepts?: string;
  interview_weight: InterviewWeight;
  status: CoreStatus;
  confidence: number; // 0..5
  last_revised?: string;
  book_label: string;
  book_url: string;
  video_label: string;
  video_url: string;
  drill: string;
}

export interface ProblemLog {
  id: string;
  logged_date: string;
  platform: PlatformType;
  problem_name: string;
  problem_url?: string;
  rating_difficulty: string;
  primary_topic: string;
  solve_type: SolveType;
  independent: IndependentType;
  time_minutes: number;
  bottleneck_tag: BottleneckTag;
  key_insight?: string;
  resolve_due: boolean;
}

export interface ContestLog {
  id: string;
  contest_date: string;
  platform: PlatformType;
  contest_name: string;
  format: "Rated" | "Virtual";
  solved_count: number;
  total_problems: number;
  upsolved_count: number;
  rank_achieved?: string;
  old_rating?: number;
  new_rating?: number;
  reflection?: string;
}

export interface CareerOpportunity {
  id: string;
  company: string;
  role: string;
  season?: string;
  channel?: string;
  status: CareerStatus;
  notes?: string;
  portal_url?: string;
}

export interface HackathonProject {
  id: string;
  name: string;
  item_type: "Hackathon" | "Portfolio Project" | "Research";
  track?: string;
  team?: string;
  dates?: string;
  status: HackathonStatus;
  tech_stack?: string;
  url?: string;
}

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  pieReward: number;
  claimedDate?: string;
}

export interface CustomReward {
  id: string;
  title: string;
  cost: number;
  emoji: string;
  redeemedCount: number;
}

export interface FloatingReward {
  id: string;
  x: number;
  y: number;
  text: string;
  boosted?: boolean;
}

// ============================================================================
// PART 2: ADAPTIVE DAY-BY-DAY PLANNER TYPES
// ============================================================================

export type PlannerHoursOption = "2 hrs/day" | "3-4 hrs/day" | "5+ hrs/day Beast Mode";
export type PlannerLevelOption =
  | "Beginner: Phase 1-5"
  | "Intermediate: Phase 2-5"
  | "Pure CP Push: Phase 3-5";
export type PlannerFocusOption =
  | "Balanced Placement + CP"
  | "Pure Competitive Programming"
  | "Quant & Math-Heavy CP";

export type PlannerTaskCategory =
  | "DSA"
  | "CP Contest"
  | "Upsolve"
  | "CP Speed"
  | "CS Core"
  | "Custom";

export interface PlannerConfig {
  durationDays: number;
  dailyHours: PlannerHoursOption;
  level: PlannerLevelOption;
  focus: PlannerFocusOption;
  includeCsCore: boolean;
  createdAt: string;
}

export interface PlannerTask {
  id: string;
  title: string;
  subtitle?: string;
  category: PlannerTaskCategory;
  url?: string;
  urlLabel?: string;
  completed: boolean;
  rolledFromDay?: number;
}

export interface PlannerDay {
  dayNumber: number;
  tasks: PlannerTask[];
  completedAt?: string;
  isPerfect?: boolean;
}

export interface PlannerState {
  config: PlannerConfig | null;
  days: PlannerDay[];
  currentDay: number;
  perfectDaysCount: number;
  totalRolledCount: number;
}
