import type { Metadata } from "next";
import { GoalBoard } from "./goal-board";

export const metadata: Metadata = { title: "Goals" };

export default function GoalsPage() {
  return <GoalBoard />;
}
