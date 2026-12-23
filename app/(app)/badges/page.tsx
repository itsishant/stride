import type { Metadata } from "next";
import { BadgeWall } from "./badge-wall";

export const metadata: Metadata = { title: "Badges" };

export default function BadgesPage() {
  return <BadgeWall />;
}
