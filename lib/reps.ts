type Point = { x: number; y: number; z: number; visibility: number };
type Joint = keyof (typeof SIDES)[number];
type Reading = { effort: number; posed: boolean; form: boolean };
export type Hint = "unseen" | "waiting" | "ready" | "more" | "back" | "short" | "good" | "form";
export type Counter = { reps: number; phase: "waiting" | "rest" | "moving"; effort: number; deepest: number; sloppy: boolean; missed: number; hint: Hint };

const SIDES = [
  { shoulder: 11, elbow: 13, wrist: 15, hip: 23, knee: 25, ankle: 27 },
  { shoulder: 12, elbow: 14, wrist: 16, hip: 24, knee: 26, ankle: 28 },
];
const MIN_VISIBILITY = 0.5;
const MAX_MISSED = 15;
const STARTED = 0.375;

const degrees = (cosine: number) => (Math.acos(Math.min(1, Math.max(-1, cosine))) * 180) / Math.PI;
const between = (from: Point, to: Point) => [to.x - from.x, to.y - from.y, to.z - from.z];
const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
const progress = (value: number, rest: number, full: number) => (value - rest) / (full - rest);
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

const spread = (first: number[], second: number[]) => degrees(first.reduce((sum, value, axis) => sum + value * second[axis], 0) / (Math.hypot(...first) * Math.hypot(...second)));
const angleAt = (a: Point, corner: Point, b: Point) => spread(between(corner, a), between(corner, b));
const leanOf = ({ hip, shoulder }: Record<"hip" | "shoulder", Point>) => spread(between(hip, shoulder), [0, -1, 0]);

const visibleSides = <T extends Joint>(points: Point[], joints: T[]) =>
  SIDES.map((side) => Object.fromEntries(joints.map((joint) => [joint, points[side[joint]]])) as Record<T, Point>).filter((side) =>
    joints.every((joint) => side[joint].visibility >= MIN_VISIBILITY),
  );

const READERS = {
  squats: (points: Point[]): Reading | null => {
    const sides = visibleSides(points, ["shoulder", "hip", "knee", "ankle"]);
    if (!sides.length) return null;
    const knee = mean(sides.map((side) => angleAt(side.hip, side.knee, side.ankle)));
    return { effort: progress(knee, 150, 110), posed: true, form: mean(sides.map(leanOf)) <= 55 };
  },
  jacks: (points: Point[]): Reading | null => {
    const sides = visibleSides(points, ["shoulder", "elbow", "hip", "ankle"]);
    if (sides.length < 2) return null;
    const arms = mean(sides.map((side) => angleAt(side.hip, side.shoulder, side.elbow)));
    const [left, right] = sides.map((side) => between(side.hip, side.ankle));
    const parts = [progress(arms, 45, 125), progress(spread(left, right), 12, 26)];
    return { effort: mean(parts.map((part) => clamp(part, -0.2, 1.2))), posed: true, form: true };
  },
  pushups: (points: Point[]): Reading | null => {
    const sides = visibleSides(points, ["shoulder", "elbow", "wrist", "hip"]);
    if (!sides.length) return null;
    const elbow = mean(sides.map((side) => angleAt(side.shoulder, side.elbow, side.wrist)));
    const straight = visibleSides(points, ["shoulder", "hip", "knee"]).every((side) => angleAt(side.shoulder, side.hip, side.knee) >= 140);
    return { effort: progress(elbow, 138, 122), posed: mean(sides.map(leanOf)) >= 45, form: straight };
  },
};

export type Exercise = keyof typeof READERS;

export const newCounter = (): Counter => ({ reps: 0, phase: "waiting", effort: 0, deepest: 0, sloppy: false, missed: 0, hint: "unseen" });

export const readPose = (exercise: Exercise, points?: Point[]) => (points ? READERS[exercise](points) : null);

export const advance = (counter: Counter, reading: Reading | null): Counter => {
  if (!reading?.posed) {
    const missed = counter.missed + 1;
    return missed < MAX_MISSED ? { ...counter, missed } : { ...newCounter(), reps: counter.reps, missed, hint: reading ? "waiting" : "unseen" };
  }
  const effort = (counter.effort + reading.effort) / 2;
  const next = { ...counter, effort, missed: 0 };
  if (counter.phase === "waiting") return effort <= 0 ? { ...next, phase: "rest", hint: "ready" } : { ...next, hint: "waiting" };
  if (counter.phase === "rest") return effort > STARTED ? { ...next, phase: "moving", deepest: effort, sloppy: false, hint: "more" } : next;

  const deepest = Math.max(counter.deepest, effort);
  const sloppy = counter.sloppy || (effort > STARTED && !reading.form);
  if (effort > 0) return { ...next, deepest, sloppy, hint: deepest >= 1 ? "back" : "more" };
  const counted = deepest >= 1;
  return { ...next, phase: "rest", reps: counter.reps + Number(counted), hint: !counted ? "short" : sloppy ? "form" : "good" };
};
