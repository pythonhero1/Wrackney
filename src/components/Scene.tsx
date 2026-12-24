"use client";
import { useEffect } from "react";
import { clock, now } from "@/lib/clock";
import { scene } from "@/lib/scene";
import { turns } from "@/lib/tide";
import type { ViewId } from "@/lib/views";
/** The high or low water nearest to a time of day. */
export const nearTide = (high: boolean, minute: number) => turns(now.day).filter((t) => t.high === high).sort((a, b) => Math.abs(a.at - minute) - Math.abs(b.at - minute))[0]?.at ?? minute;
/** Points the stage at a view while this page is open. */
export function Scene({ view, hour, tide }: { view: ViewId; hour?: number; tide?: "high" | "low" }) {
  useEffect(() => {
    scene.view = view; scene.rail = null;
    if (hour !== undefined) clock.tell(tide ? nearTide(tide === "high", hour) : hour);
  }, [view, hour, tide]);
  return null;
}
