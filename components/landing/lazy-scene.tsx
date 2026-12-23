"use client";

import dynamic from "next/dynamic";

export const LazyScene = dynamic(() => import("./loop-scene"), { ssr: false });
