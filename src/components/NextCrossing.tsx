"use client";
import { useEffect, useState } from "react";
import { clock, useClock } from "@/lib/clock";
import { addDays, longDate, shortDate, startOfDay } from "@/lib/dates";
import { clockText, crossingText, isOpen, nextChange, span, turns } from "@/lib/tide";
import { Bar } from "./Bar";
/** What the sea is doing at this moment, by the visitor's own clock. */
export function NextCrossing() {
  const { ready } = useClock(), [t, setT] = useState<Date | null>(null);
  useEffect(() => { const f = () => setT(new Date()); const a = setTimeout(f), i = setInterval(f, 20_000); return () => { clearTimeout(a); clearInterval(i); }; }, []);
  if (!t || !ready) return <div className="card min-h-[250px] max-w-[470px]" />;
  const d = startOfDay(t), m = t.getHours() * 60 + t.getMinutes(), open = isOpen(d, m), n = nextChange(d, m);
  return (
    <div className="card max-w-[470px] text-ink"><p className="font-semibold">Right now, at {clockText(m)}</p><p className="mt-2 font-serif text-[clamp(2rem,3.6vw,3rem)] leading-[1.05]">{open ? "You can cross" : "Wait for the sea"}</p><p className="mt-3">{open ? `The road stays open for another ${span(n - m)}. Be across by ${clockText(n - 20)}.` : `The road opens in ${span(n - m)}, at ${clockText(n)}.`}</p><button type="button" className="btn btn-line mt-5" onClick={() => clock.real()}>Show the island now</button></div>
  );
}
export function TideTable() {
  const { today, ready } = useClock();
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Tide table">
      <table className="w-full min-w-[660px] text-left" style={{ visibility: ready ? undefined : "hidden" }}><caption className="sr-only">When the road is open over the next seven days, between 6 am and 10 pm</caption>
        <thead><tr className="border-b-2 border-ink">{["Day", "High water", "Road open", "6 am to 10 pm"].map((h) => <th key={h} scope="col" className="py-3 pr-5 font-semibold">{h}</th>)}</tr></thead>
        <tbody>{Array.from({ length: 7 }, (_, i) => addDays(today, i)).map((d) => <tr key={+d} className="border-b border-ink/25"><th scope="row" className="whitespace-nowrap py-4 pr-5 font-semibold"><span className="sr-only">{longDate(d)}</span><span aria-hidden="true">{shortDate(d)}</span></th><td className="pr-5">{turns(d).filter((t) => t.high).map((t) => clockText(t.at)).join(", ")}</td><td className="pr-5">{crossingText(d)}</td><td className="w-[30%]"><Bar day={d} className="h-3.5" /></td></tr>)}</tbody></table>
    </div>
  );
}
