"use client";
import { useEffect, useRef, useState } from "react";
import { places } from "@/data/places";
import scenes from "@/data/scenes.json";
import { camera, islandCrop } from "@/engine/camera";
import { frames, fromCent, sea, usePhoto, useSea, want } from "@/engine/state";
import { IslandPhoto } from "./IslandPhoto";
/** Where a point of the island is in the photograph, which fills the window from the top down. */
function inPhoto(w: number, h: number) {
  const tall = w / h < 0.85, pw = tall ? 780 : 1600, ph = tall ? 1300 : 900, cam = camera(tall ? scenes["island-t"] : scenes["island-w"]), c = islandCrop(pw / ph, cam.asp, tall), k = Math.max(w / pw, h / ph);
  return (p: readonly number[]): [number, number] => { const q = cam.put(p); return [((q[0] - c.ox) / c.cx) * pw * k + (w - pw * k) / 2, ((q[1] - c.oy) / c.cy) * ph * k]; };
}
/** The island model. Move to swing the lamp, use the slider to fill the tray, pick a place to light it. */
export function IslandTable() {
  const area = useRef<HTMLElement>(null), [pick, setPick] = useState<string | null>(null), cent = useSea(), place = places.find((p) => p.id === pick), photo = usePhoto(), [lamp, setLamp] = useState(() => Math.round(want.lampAngle) % 8);
  useEffect(() => {
    const el = area.current!, pins = [...el.querySelectorAll<HTMLElement>("[data-pin]")];
    const set = (put: (p: readonly number[]) => [number, number]) => pins.forEach((b, i) => { const [x0, y0] = put(places[i].at), y = Math.max(108, y0), x = Math.max(24, x0), w = b.offsetWidth, flip = x + w - 22 > el.clientWidth - 6; b.toggleAttribute("data-flip", flip); b.style.translate = `${flip ? x - w + 44 : x}px ${y}px`; b.dataset.on = "true"; });
    // The live scene moves the pins each frame. A photograph only moves them when the window changes shape.
    const f = (v: { id: string; put: (p: readonly number[]) => [number, number] }) => { if (v.id === "island" && !photo) set(v.put); };
    const still = () => { if (photo) set(inPhoto(el.clientWidth, innerHeight)); };
    still(); addEventListener("resize", still);
    let x0 = 0, a0 = 0, drag = false;
    const swing = (e: PointerEvent) => { turn(e); setLamp(Math.round(want.lampAngle) % 8); };
    const turn = (e: PointerEvent) => {
      if (e.pointerType === "mouse") { if ((e.target as HTMLElement).closest("[data-quiet]")) return; const r = el.getBoundingClientRect(), a = Math.atan2(-(e.clientY - r.top - r.height * 0.52) * 1.6, e.clientX - r.left - r.width / 2); sea.swing(((a / (Math.PI * 2)) * 8 + 8) % 8); }
      else if (drag) sea.swing((a0 + ((e.clientX - x0) / el.clientWidth) * 7 + 16) % 8);
    };
    const down = (e: PointerEvent) => { if (e.pointerType === "mouse" || (e.target as HTMLElement).closest("button,input")) return; drag = true; x0 = e.clientX; a0 = want.lampAngle; };
    const up = () => { drag = false; };
    frames.add(f); el.addEventListener("pointermove", swing); el.addEventListener("pointerdown", down); addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    return () => { frames.delete(f); removeEventListener("resize", still); el.removeEventListener("pointermove", swing); el.removeEventListener("pointerdown", down); removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); };
  }, [photo]);
  const go = (id: string) => { const p = places.find((q) => q.id === id)!; setPick(id); sea.swing(p.lamp); setLamp(Math.round(p.lamp) % 8); sea.set(fromCent(p.tide)); };
  useEffect(() => { const f = (e: Event) => go((e as CustomEvent<string>).detail); addEventListener("place", f); return () => removeEventListener("place", f); }, []);
  return (
    <section ref={area} data-scene-area className="relative h-svh min-h-[640px] touch-pan-y overflow-hidden">
      {photo && <IslandPhoto lamp={lamp} cent={cent} />}
      <ul aria-label="Places on the island">{places.map((p) => <li key={p.id}><button type="button" data-pin data-quiet className="pin" aria-pressed={pick === p.id} onClick={() => go(p.id)}><i aria-hidden="true" /><span>{p.name}</span></button></li>)}</ul>
      <div className="foot" data-quiet>
        <div aria-live="polite" className="max-w-[31em]">{place ? <><h1 className="sr-only">The whole island, on a table</h1><h2 className="big">{place.title}</h2><p className="mt-3 max-w-[29em]">{place.text}</p></> : <><h1 className="big min-[760px]:max-w-[8em]">The whole island, on a table</h1><p className="mt-3 max-w-[26em]">Swing the lamp around it. Fill the tray and see what the sea takes.</p></>}</div>
        <label className="dial"><span>{cent < 20 ? "Low water" : cent < 62 ? "The road is covered" : cent < 85 ? "The boat is afloat" : "High water"}</span><input type="range" min="0" max="100" value={cent} aria-label="Water in the tray" onChange={(e) => sea.set(fromCent(+e.target.value))} /></label>
      </div>
    </section>
  );
}
