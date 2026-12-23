import type { Metadata } from "next";
import { Coach } from "./coach";

export const metadata: Metadata = { title: "Camera coach" };

export default function CoachPage() {
  return <Coach />;
}
