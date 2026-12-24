"use client";
import { useEffect, useRef, useState } from "react";
import { supper } from "@/data/supper";
import { frames, sea, want, type Frame } from "@/engine/state";
const near = () => { let best = 0, d = 9; supper.forEach((s, i) => { const k = Math.hypot(s.at[0] - want.at[0], s.at[1] - want.at[1]); if (k < d) { d = k; best = i; } }); return best; };
/** A dark table and one lamp. Whatever the lamp is over is what you read about. */
export function SupperTable() {
  const area = useRef<HTMLElement>(null), [on, setOn] = useState(0);
  useEffect(() => {
    const el = area.current!, grip = el.querySelector<HTMLElement>("[data-grip]")!; let info: Frame | null = null, held = false;
    sea.point(-0.75, 0.3);
    // Turn a screen point into a table point by asking the scene where two table points are.
    const point = (e: PointerEvent) => { if (!info) return; const r = el.getBoundingClientRect(), [ax, ay] = info.put([-1, -1, 0.98]), [bx, by] = info.put([1, 1, 0.98]); sea.point(-1 + ((e.clientX - r.left - ax) / (bx - ax)) * 2, -1 + ((e.clientY - r.top - ay) / (by - ay)) * 2); setOn(near()); };
    const f = (v: Frame) => { info = v; const [x, y] = v.put([...want.at, 0.98]); grip.style.translate = `${x}px ${y}px`; };
    const move = (e: PointerEvent) => { if (held || (e.pointerType === "mouse" && !(e.target as HTMLElement).closest("[data-quiet]"))) point(e); };
    const down = (e: PointerEvent) => { if ((e.target as HTMLElement).closest("[data-quiet]")) return; held = !!(e.target as HTMLElement).closest("[data-grip]"); point(e); };
    const up = () => { held = false; };
    frames.add(f); el.addEventListener("pointermove", move); el.addEventListener("pointerdown", down); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    return () => { frames.delete(f); el.removeEventListener("pointermove", move); el.removeEventListener("pointerdown", down); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
  }, []);
  return (
    <section ref={area} data-scene-area className="relative h-svh min-h-[620px] overflow-hidden">
      <div data-grip aria-hidden="true" className="grip" />
      <div className="foot">
        <h1 className="huge pointer-events-none max-w-[7em]">Supper, by one lamp</h1>
        <div data-quiet className="max-w-[25em]"><div aria-live="polite"><h2 className="text-[1.6rem]">{supper[on].name}</h2><p className="mt-1">{supper[on].note}</p></div>
          <div role="group" aria-label="Move the lamp to" className="mt-4 flex flex-wrap gap-2">{supper.map((s, i) => <button key={s.name} type="button" aria-label={s.name} aria-pressed={on === i} className="dot" onClick={() => { sea.point(...s.at); setOn(i); }} />)}</div></div>
      </div>
    </section>
  );
}
