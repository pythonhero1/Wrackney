"use client";
import { useEffect, useRef } from "react";
import { HIGH, LOW, sea, want } from "@/engine/state";
import { Tide, TideLine } from "./Tide";
/** The opening room. It stays put for a while as you scroll, and scrolling brings the tide in. */
export function HomeHero() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    let was = scrollY;
    const f = () => { const el = ref.current; if (!el) return; const run = el.offsetHeight - innerHeight, a = Math.min(run, Math.max(0, was)), b = Math.min(run, Math.max(0, scrollY)); was = scrollY; if (a !== b && !want.held && run > 0) sea.set(want.level + ((b - a) / run) * (HIGH - LOW) * 1.05, false); };
    addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);
  return (
    <section ref={ref} className="h-[210svh]"><div data-scene-area className="sticky top-0 h-svh overflow-hidden">
      <Tide />
      <div className="foot"><h1 className="huge max-w-[9em]">The sea comes up to your window</h1><TideLine /></div>
    </div></section>
  );
}
