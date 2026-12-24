"use client";
import { useEffect } from "react";
import { fromCent, sea, type SceneId } from "@/engine/state";
/** Names the scene for this page, and shows a still picture of it until the live one is ready. */
export function Backdrop({ scene, level = 26, lit, force }: { scene: SceneId; level?: number; lit?: number[]; force?: boolean }) {
  const lamps = lit?.join();
  useEffect(() => { sea.enter(scene, { level: fromCent(level), lit: lamps?.split(",").map(Number), force }); }, [scene, level, lamps, force]);
  return <Still scene={scene} />;
}
export const Still = ({ scene }: { scene: SceneId }) => (
  <picture className="still" data-of={scene}><source media="(max-aspect-ratio: 85/100)" srcSet={`/posters/${scene}-t.webp`} /><img src={`/posters/${scene}-w.webp`} alt="" fetchPriority="high" /></picture>
);
