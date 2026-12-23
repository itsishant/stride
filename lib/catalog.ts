import {
  Bike,
  Dumbbell,
  Feather,
  Flame,
  Flower2,
  Footprints,
  Goal as GoalIcon,
  Music,
  PersonStanding,
  Spline,
  Timer,
  Waves,
  Wind,
  Zap,
  type LucideIcon,
} from "lucide-react";

type ActivityInfo = { label: string; icon: LucideIcon; distance: boolean; steps: boolean; reps?: boolean };

export const ACTIVITIES = {
  walking: { label: "Walking", icon: Footprints, distance: true, steps: true },
  running: { label: "Running", icon: Wind, distance: true, steps: true },
  cycling: { label: "Cycling", icon: Bike, distance: true, steps: false },
  swimming: { label: "Swimming", icon: Waves, distance: true, steps: false },
  yoga: { label: "Yoga", icon: Flower2, distance: false, steps: false },
  stretching: { label: "Stretching", icon: PersonStanding, distance: false, steps: false },
  strength: { label: "Strength", icon: Dumbbell, distance: false, steps: false, reps: true },
  hiit: { label: "HIIT", icon: Zap, distance: false, steps: false, reps: true },
  skipping: { label: "Skipping", icon: Spline, distance: false, steps: false },
  dance: { label: "Dance", icon: Music, distance: false, steps: false },
  badminton: { label: "Badminton", icon: Feather, distance: false, steps: false },
  football: { label: "Football", icon: GoalIcon, distance: false, steps: false },
} satisfies Record<string, ActivityInfo>;

export type ActivityType = keyof typeof ACTIVITIES;
export const ACTIVITY_TYPES = Object.keys(ACTIVITIES) as ActivityType[];

export const INTENSITIES = { easy: "Easy", moderate: "Moderate", hard: "Hard" } as const;
export type Intensity = keyof typeof INTENSITIES;
export const POINTS_PER_REP = 1;
export const POINTS_PER_MINUTE: Record<Intensity, number> = { easy: 1, moderate: 1.5, hard: 2 };

export const FOCUSES = { stamina: "Build stamina", strength: "Get stronger", flexibility: "Move freely", weight: "Manage weight" } as const;
export type Focus = keyof typeof FOCUSES;

export const EXPERIENCES = { beginner: "Just starting", intermediate: "Fairly regular", advanced: "Very active" } as const;
export type Experience = keyof typeof EXPERIENCES;

export const AVATARS = ["f1", "m1", "f2", "m2", "f3", "m3", "f4", "m4"] as const;
export type AvatarId = (typeof AVATARS)[number];

export const GOAL_METRICS = {
  minutes: { label: "Active minutes", unit: "min", suggested: 150 },
  sessions: { label: "Sessions", unit: "sessions", suggested: 5 },
  distanceKm: { label: "Distance", unit: "km", suggested: 15 },
  calories: { label: "Calories", unit: "kcal", suggested: 1500 },
  steps: { label: "Steps", unit: "steps", suggested: 50000 },
} as const;
export type GoalMetric = keyof typeof GOAL_METRICS;
export const GOAL_PERIODS = { day: "Every day", week: "Every week" } as const;
export type GoalPeriod = keyof typeof GOAL_PERIODS;

export const BADGE_ICONS: Record<string, LucideIcon> = {
  "first-step": Footprints,
  "streak-3": Flame,
  "streak-7": Flame,
  "streak-30": Flame,
  "sessions-10": Dumbbell,
  "sessions-50": Dumbbell,
  "long-haul": Timer,
  "all-rounder": Bike,
  marathon: Wind,
  thousand: Timer,
  challenger: GoalIcon,
  closer: GoalIcon,
};
