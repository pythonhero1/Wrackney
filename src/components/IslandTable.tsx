"use client";
import { useEffect, useRef, useState } from "react";
import { places } from "@/data/places";
import { frames, fromCent, sea, useSea, want, type Frame } from "@/engine/state";
/** The island model. Move to swing the lamp, use the slider to fill the tray, pick a place to light it. */
export function IslandTable() {
  const area = useRef<HTMLElement>(null), [pick, setPick] = useState<string | null>(null), cent = useSea(), place = places.find((p) => p.id === pick);
  useEffect(() => {
    const el = area.current!, pins = [...el.querySelectorAll<HTMLElement>("[data-pin]")];
    const f = (v: Frame) => pins.forEach((b, i) => { const [x0, y0] = v.put(places[i].at), y = Math.max(108, y0), x = Math.max(24, x0), w = b.offsetWidth, flip = x + w - 22 > el.clientWidth - 6; b.toggleAttribute("data-flip", flip); b.style.translate = `${flip ? x - w + 44 : x}px ${y}px`; b.dataset.on = "true"; });
    let x0 = 0, a0 = 0, drag = false;
    const swing = (e: PointerEvent) => {
      if (e.pointerType === "mouse") { if ((e.target as HTMLElement).closest("[data-quiet]")) return; const r = el.getBoundingClientRect(), a = Math.atan2(-(e.clientY - r.top - r.height * 0.52) * 1.6, e.clientX - r.left - r.width / 2); sea.swing(((a / (Math.PI * 2)) * 8 + 8) % 8); }
      else if (drag) sea.swing((a0 + ((e.clientX - x0) / el.clientWidth) * 7 + 16) % 8);
    };
    const down = (e: PointerEvent) => { if (e.pointerType === "mouse" || (e.target as HTMLElement).closest("button,input")) return; drag = true; x0 = e.clientX; a0 = want.lampAngle; };
    const up = () => { drag = false; };
    frames.add(f); el.addEventListener("pointermove", swing); el.addEventListener("pointerdown", down); addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    return () => { frames.delete(f); el.removeEventListener("pointermove", swing); el.removeEventListener("pointerdown", down); removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); };
  }, []);
  const go = (id: string) => { const p = places.find((q) => q.id === id)!; setPick(id); sea.swing(p.lamp); sea.set(fromCent(p.tide)); };
  useEffect(() => { const f = (e: Event) => go((e as CustomEvent<string>).detail); addEventListener("place", f); return () => removeEventListener("place", f); }, []);
  return (
    <section ref={area} data-scene-area className="relative h-svh min-h-[640px] touch-pan-y overflow-hidden">
      <ul aria-label="Places on the island">{places.map((p) => <li key={p.id}><button type="button" data-pin data-quiet className="pin" aria-pressed={pick === p.id} onClick={() => go(p.id)}><i aria-hidden="true" /><span>{p.name}</span></button></li>)}</ul>
      <div className="foot" data-quiet>
        <div aria-live="polite" className="max-w-[31em]">{place ? <><h1 className="sr-only">The whole island, on a table</h1><h2 className="big">{place.title}</h2><p className="mt-3 max-w-[29em]">{place.text}</p></> : <><h1 className="big min-[760px]:max-w-[8em]">The whole island, on a table</h1><p className="mt-3 max-w-[26em]">Swing the lamp around it. Fill the tray and see what the sea takes.</p></>}</div>
        <label className="dial"><span>{cent < 20 ? "Low water" : cent < 62 ? "The road is covered" : cent < 85 ? "The boat is afloat" : "High water"}</span><input type="range" min="0" max="100" value={cent} aria-label="Water in the tray" onChange={(e) => sea.set(fromCent(+e.target.value))} /></label>
      </div>
    </section>
  );
}
