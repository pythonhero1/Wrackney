"use client";
import { useEffect, useState } from "react";
import { scene } from "@/lib/scene";
const modes = [["Finished", "The picture, the heights, and the live sea and sky together."], ["Picture only", "What Blender made: the island with no water at all."], ["Heights", "How high every point is. Teal is under water at this hour."]] as const;
/** Lets a visitor take the scene apart. */
export function XRay() {
  const [m, set] = useState(0);
  useEffect(() => { scene.debug = m as 0 | 1 | 2; return () => { scene.debug = 0; }; }, [m]);
  return <div className="card max-w-[520px]"><div role="group" aria-label="Show the scene as" className="flex flex-wrap gap-2">{modes.map(([t], i) => <button key={t} type="button" aria-pressed={m === i} onClick={() => set(i)} className="min-h-[44px] rounded-full border-2 border-ink px-4 font-semibold aria-pressed:bg-ink aria-pressed:text-white">{t}</button>)}</div><p aria-live="polite" className="mt-4">{modes[m][1]}</p></div>;
}
