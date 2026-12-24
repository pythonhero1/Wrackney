"use client";
import { sea, useLamps, useWindow } from "@/engine/state";
import { Tide } from "./Tide";
/** Take the picture apart: every light in it is a separate layer. */
export function LightSwitches() {
  const lit = useLamps(), win = useWindow();
  const all: [string, boolean, () => void][] = [["Left lamps", !!lit[0], () => sea.lamp(0, !lit[0])], ["Right lamp", !!lit[1], () => sea.lamp(1, !lit[1])], ["Candles", !!lit[2], () => sea.lamp(2, !lit[2])], ["Light from the window", !!win, () => sea.window(!win)]];
  return (
    <section data-scene-area className="relative h-svh min-h-[620px] overflow-hidden"><Tide />
      <div className="foot"><h1 className="huge max-w-[8em]">Take the light apart</h1><div className="max-w-[24em]"><p>This room was photographed once for every light in it. Your browser adds the pictures together.</p><div role="group" aria-label="Lights" className="mt-4 flex flex-wrap gap-2">{all.map(([n, on, f]) => <button key={n} type="button" aria-pressed={on} className="switch" onClick={f}>{n}</button>)}</div></div></div>
    </section>
  );
}
