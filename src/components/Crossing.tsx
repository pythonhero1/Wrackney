"use client";
import { useEffect, useRef, useState } from "react";
import { fromCent, sea } from "@/engine/state";
import { addDays, longDate, shortDate, startOfDay } from "@/lib/dates";
import { clockText, crossingText, daylight, isOpen, nextChange, seaAt, span, turns } from "@/lib/tide";
import { useNow } from "@/lib/today";
import { Bar } from "./Bar";
/** The road tonight. The slider runs from two in the afternoon to two in the morning, with today's real tide. */
export function Crossing() {
  const now = useNow(), day = now ? startOfDay(now) : null, area = useRef<HTMLElement>(null), [min, setMin] = useState(1080);
  const open = day ? isOpen(day, min) : true, change = day ? nextChange(day, min) : 0;
  useEffect(() => {
    if (!day) return;
    sea.set(fromCent(Math.min(100, Math.max(0, ((seaAt(day, min) + 0.27) / 1.24) * 100))), false); sea.evening(1 - daylight(min), isOpen(day, min) ? 1 : 0);
  }, [day, min]);
  useEffect(() => {
    const el = area.current!; let i = 0;
    const f = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; const r = el.getBoundingClientRect(), k = 1 - Math.max(0, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) / 0.42)); clearInterval(i); sea.walkTo(k * k * 5); };
    // On a touch screen the lantern walks on its own.
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) { const t0 = performance.now(); i = window.setInterval(() => sea.walkTo(2.2 - 1.9 * Math.cos((performance.now() - t0) / 5200)), 200); }
    el.addEventListener("pointermove", f);
    return () => { clearInterval(i); el.removeEventListener("pointermove", f); };
  }, []);
  return (
    <section ref={area} data-scene-area className="relative h-svh min-h-[620px] overflow-hidden">
      <div className="foot">
        <div aria-live="polite"><h1 className="huge max-w-[8em]">{open ? "The road is open" : "The sea has the road"}</h1><p className="mt-3 min-h-[3em] max-w-[25em]">{!day ? "Every crossing depends on the tide." : open ? `Tonight at ${clockText(min)} you can walk over. Be across by ${clockText(change - 20)}.` : `Too late at ${clockText(min)}. It comes back at ${clockText(change)}. Until then, ring the bell and we’ll row over.`}</p></div>
        <label className="dial"><span>{clockText(min)}</span><input type="range" min="840" max="1560" step="5" value={min} aria-label="Time tonight" aria-valuetext={`${clockText(min)}, the road is ${open ? "open" : "covered"}`} onChange={(e) => setMin(+e.target.value)} /></label>
      </div>
    </section>
  );
}
/** What the sea is doing at this moment, by the visitor's own clock. */
export function RightNow() {
  const t = useNow();
  if (!t) return <p className="huge">Wait for the sea</p>;
  const d = startOfDay(t), m = t.getHours() * 60 + t.getMinutes(), open = isOpen(d, m), n = nextChange(d, m);
  return <><p className="huge">{open ? "You could cross now" : "Wait for the sea"}</p><p className="lead mt-5 max-w-[30em]">It is {clockText(m)}. {open ? `The road stays open for another ${span(n - m)}, so be across by ${clockText(n - 20)}.` : `The road comes up in ${span(n - m)}, at ${clockText(n)}.`}</p></>;
}
/** The small tide clock in the header. */
export function TidePill() {
  const t = useNow();
  if (!t) return null;
  const d = startOfDay(t), m = t.getHours() * 60 + t.getMinutes(), open = isOpen(d, m), n = clockText(nextChange(d, m));
  return <><i aria-hidden="true" className={`size-2.5 rounded-full ${open ? "bg-lamp" : "bg-foam"}`} />{open ? `Road open until ${n}` : `Road opens at ${n}`}</>;
}
export function TideTable() {
  const t = useNow(), today = t ? startOfDay(t) : null;
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Tide table">
      <table className="min-h-[430px] w-full text-left min-[760px]:min-w-[660px]"><caption className="sr-only">When the road is open over the next seven days, between 6 am and 10 pm</caption>
        <thead><tr className="border-b-2 border-current">{["Day", "High water", "Road open", "6 am to 10 pm"].map((h) => <th key={h} scope="col" className="py-3 pr-4 font-semibold last:pr-0 last:max-[759px]:hidden">{h}</th>)}</tr></thead>
        <tbody>{today && Array.from({ length: 7 }, (_, i) => addDays(today, i)).map((d) => <tr key={+d} className="border-b border-current/25"><th scope="row" className="whitespace-nowrap py-4 pr-4 font-semibold"><span className="sr-only">{longDate(d)}</span><span aria-hidden="true">{shortDate(d)}</span></th><td className="pr-4">{turns(d).filter((x) => x.high).map((x) => clockText(x.at)).join(", ")}</td><td className="py-3 min-[760px]:pr-5">{crossingText(d).split(", ").map((x, i) => <span key={x} className="whitespace-nowrap max-[759px]:block max-[400px]:text-[15px]">{i > 0 && <span className="max-[759px]:sr-only">, </span>}{x}</span>)}</td><td className="w-[30%] max-[759px]:hidden"><Bar day={d} className="h-3.5" /></td></tr>)}</tbody></table>
    </div>
  );
}
