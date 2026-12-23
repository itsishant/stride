import type { Exercise } from "@/lib/reps";

type Spot = [number, number];

const FIGURES: Record<Exercise, { head: Spot; limbs: Spot[][] }> = {
  squats: { head: [120, 44], limbs: [[[186, 78], [146, 88], [108, 78], [66, 132], [124, 140], [100, 204]]] },
  jacks: {
    head: [120, 46],
    limbs: [
      [[62, 30], [82, 64], [120, 84], [158, 64], [178, 30]],
      [[70, 206], [94, 172], [120, 136], [146, 172], [170, 206]],
      [[120, 84], [120, 136]],
    ],
  },
  pushups: { head: [178, 84], limbs: [[[48, 170], [76, 155], [104, 140], [150, 112], [164, 144], [150, 176]]] },
};

export function CoachFigure({ exercise, className }: { exercise: Exercise; className?: string }) {
  const { head, limbs } = FIGURES[exercise];
  return (
    <svg viewBox="40 20 160 200" className={className} aria-hidden>
      {limbs.map((limb) => (
        <polyline key={limb.join()} points={limb.join(" ")} fill="none" stroke="var(--orange)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      ))}
      <circle cx={head[0]} cy={head[1]} r="17" fill="none" stroke="var(--orange)" strokeWidth="9" />
      {limbs.flatMap((limb) => limb.map(([x, y]) => <circle key={`${limb.length}-${x}-${y}`} cx={x} cy={y} r="7" fill="var(--cream)" />))}
    </svg>
  );
}
