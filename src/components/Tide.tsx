"use client";
import { useEffect, useRef } from "react";
import { frames, fromCent, sea, status, useLamps, useSea, want, type Frame } from "@/engine/state";
const arrows = <svg viewBox="0 0 24 24" className="w-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v18M6.500 8.500L12 3l5.500 5.500M6.500 15.500L12 21l5.500-5.500" /></svg>;
/** The yellow handle on the window frame, and the lamps you can switch. */
export function Tide({ names = ["Left lamps", "Right lamp"] }: { names?: [string, string] }) {
  const box = useRef<HTMLDivElement>(null), info = useRef<Frame | null>(null), lit = useLamps(), cent = useSea();
  useEffect(() => {
    const el = box.current!, knob = el.querySelector<HTMLElement>("[data-pull]")!, lamps = [...el.querySelectorAll<HTMLElement>("[data-lamp]")];
    const f = (v: Frame) => {
      info.current = v; const r = el.getBoundingClientRect();
      knob.style.translate = `${Math.min(r.width - 44, v.line[0])}px ${Math.max(110, Math.min(r.height - 60, v.line[1]))}px`; el.dataset.ready = "true";
      lamps.forEach((b, i) => { const q = v.lamps[i]; if (!q) { b.style.visibility = "hidden"; return; } const d = Math.max(48, q[2] * 2.3); b.style.width = b.style.height = `${d}px`; b.style.translate = `${q[0] - d / 2}px ${q[1] - d / 2}px`; b.style.visibility = q[0] > -20 && q[0] < r.width + 20 ? "" : "hidden"; });
    };
    frames.add(f);
    // Drag the handle, or, with a mouse, anywhere in the room.
    const area = el.closest<HTMLElement>("[data-scene-area]") ?? el; let off = 0;
    const y = (e: PointerEvent) => e.clientY - el.getBoundingClientRect().top;
    const down = (e: PointerEvent) => {
      const t = e.target as HTMLElement, grip = t.closest("[data-pull]");
      if (!info.current || e.button || t.closest("a,button,input") || (e.pointerType !== "mouse" && !grip)) return;
      off = grip || Math.abs(y(e) - info.current.line[1]) < 60 ? info.current.levelAt(y(e)) - want.level : 0;
      sea.hold(true); el.dataset.held = "true"; el.dataset.used = "true"; if (!off) sea.set(info.current.levelAt(y(e))); e.preventDefault();
    };
    const move = (e: PointerEvent) => { if (want.held && info.current) sea.set(info.current.levelAt(y(e)) - off); };
    const up = () => { sea.hold(false); delete el.dataset.held; };
    area.addEventListener("pointerdown", down); addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    if (status.touched) el.dataset.used = "true";
    return () => { frames.delete(f); area.removeEventListener("pointerdown", down); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
  }, []);
  return (
    <div ref={box} className="tide" role="group" aria-label="Tide and lamps">
      <input type="range" min="0" max="100" value={cent} aria-label="Height of the sea at the window" className="tide-range" onChange={(e) => { box.current!.dataset.used = "true"; sea.set(fromCent(+e.target.value)); }} />
      <div data-pull aria-hidden="true" className="pull">{arrows}<span>Pull the sea up</span></div>
      <button type="button" data-lamp className="lamp" aria-label={names[0]} aria-pressed={!!lit[0]} onClick={() => sea.lamp(0, !lit[0])} />
      <button type="button" data-lamp className="lamp" tabIndex={-1} aria-hidden="true" onClick={() => sea.lamp(0, !lit[0])} />
      <button type="button" data-lamp className="lamp" aria-label={names[1]} aria-pressed={!!lit[1]} onClick={() => sea.lamp(1, !lit[1])} />
    </div>
  );
}
const lines = [[19, "Low tide, sunset.", "The road is dry and the lamps are lit. Someone could still walk over."], [51, "The tide is coming in.", "The road has gone. Nobody else is arriving tonight."], [80, "Two hours to high water.", "The lamps on the road are still burning, under the sea."], [101, "High tide, night.", "The sea is over your window. Run a bath and watch for the seal."]] as const;
export function TideLine({ className = "" }: { className?: string }) {
  const c = useSea(), l = lines.find((x) => c < x[0])!;
  return <p aria-live="polite" className={`max-w-[21em] ${className}`}><b className="font-semibold">{l[1]}</b> {l[2]}</p>;
}
