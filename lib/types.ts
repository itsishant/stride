import type { ActivityType, AvatarId, Experience, Focus, GoalMetric, GoalPeriod, Intensity } from "./catalog";

export type Level = { level: number; title: string; floor: number; next: number };

export type User = {
  id: string;
  name: string;
  email: string;
  avatar: AvatarId;
  timezone: string;
  onboarded: boolean;
  experience: Experience;
  focus: Focus;
  weightKg: number;
  likes: ActivityType[];
  points: number;
  streak: number;
  level: Level;
  createdAt: string;
};

export type Totals = {
  minutes: number;
  sessions: number;
  distanceKm: number;
  calories: number;
  steps: number;
  points: number;
  activeDays: number;
};

export type Badge = {
  id: string;
  name: string;
  hint: string;
  goal: number;
  points: number;
  progress: number;
  earnedAt: string | null;
};

export type Progress = {
  today: string;
  user: User;
  streak: number;
  longestStreak: number;
  activeToday: boolean;
  totals: { today: Totals; week: Totals; all: Totals };
  week: { day: string; minutes: number }[];
  badges: Badge[];
};

export type ActivityInput = {
  type: ActivityType;
  intensity: Intensity;
  minutes: number;
  distanceKm: number;
  steps: number;
  reps: number;
  day: string;
  note: string;
};

export type Activity = ActivityInput & { _id: string; calories: number; points: number };
export type ActivityPage = { items: Activity[]; total: number; page: number; pages: number };

export type Rewards = {
  points: number;
  level: Level | null;
  badges: { id: string; name: string }[];
  challenges: { id: string; name: string; points: number }[];
  recommendationDone?: boolean;
};

export type Goal = { _id: string; metric: GoalMetric; period: GoalPeriod; target: number; value: number; done: boolean };

export type Recommendation = {
  _id: string;
  type: ActivityType;
  intensity: Intensity;
  minutes: number;
  points: number;
  match: number;
  reason: string;
  status: "offered" | "accepted" | "completed";
};

export type Recommendations = {
  analysis: { state: "new" | "restart" | "recover" | "steady" | "build"; usual: number; gap: number; activeDays: number; weeklyMinutes: number };
  items: Recommendation[];
};

export type Challenge = {
  id: string;
  name: string;
  detail: string;
  period: "week" | "month";
  unit: string;
  target: number;
  points: number;
  personal: boolean;
  joined: boolean;
  completed: boolean;
  progress: number;
  people: number;
  daysLeft: number;
};

export type Challenges = {
  items: Challenge[];
  history: { _id: string; name: string; startDay: string; endDay: string; points: number }[];
};

export type Ranked = { rank: number; name: string; avatar: AvatarId; you: boolean };
export type Leaderboard = { items: (Ranked & { points: number })[] };
export type Standings = { items: (Ranked & { progress: number })[] };

export type Report = {
  days: number;
  from: string;
  to: string;
  current: Totals;
  previous: Totals;
  series: { from: string; to: string; minutes: number; calories: number }[];
  byType: { type: ActivityType; minutes: number; sessions: number }[];
  consistency: number;
  engagement: {
    activeDays: number;
    span: number;
    weeklyMinutes: number;
    weeklySessions: number;
    challengesJoined: number;
    challengesCompleted: number;
  };
  recommendations: { offered: number; accepted: number; completed: number; acceptRate: number; completeRate: number };
  community: { people: number; weeklyMinutes: number; weeklySessions: number; consistency: number; completeRate: number };
};
