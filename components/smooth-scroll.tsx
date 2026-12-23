"use client";

import { ReactLenis } from "lenis/react";
import { useReducedMotion } from "@/lib/use-media";

export function SmoothScroll() {
  const reduced = useReducedMotion();
  return reduced ? null : <ReactLenis root options={{ lerp: 0.085, wheelMultiplier: 0.8, anchors: true, allowNestedScroll: true }} />;
}
