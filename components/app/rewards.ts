import { toast } from "sonner";
import type { Rewards } from "@/lib/types";

export const celebrate = (rewards: Rewards, title: string) => {
  toast.success(title, { description: rewards.points > 0 ? `+${rewards.points} points` : undefined });
  if (rewards.recommendationDone) toast.success("You followed today's suggestion", { description: "Future picks learn from this." });
  rewards.challenges.forEach(({ name, points }) => toast.success(`Challenge finished: ${name}`, { description: `+${points} points` }));
  rewards.badges.forEach(({ name }) => toast.success(`New badge: ${name}`, { description: "See it on your badges page." }));
  if (rewards.level) toast.success(`Level ${rewards.level.level}: ${rewards.level.title}`);
};
