"use client";
import Link from "next/link";
import { useClock } from "@/lib/clock";
import { addDays, toKey } from "@/lib/dates";
import { crossingText } from "@/lib/tide";
import { Bar } from "./Bar";
/** The next seven days as links into the booking form. */
export function Week() {
  const { today, ready } = useClock();
  return (
    <ul className="grid gap-2.5" style={{ visibility: ready ? undefined : "hidden" }}>
      {Array.from({ length: 7 }, (_, i) => addDays(today, i + 1)).map((d) => (
        <li key={+d}><Link href={`/book?arrive=${toKey(d)}`} className="group grid grid-cols-[7.2rem_minmax(0,1fr)] items-center gap-4 rounded-2xl bg-white/10 px-4 py-3.5 transition-colors hover:bg-white hover:text-ink"><span className="font-semibold">{d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</span><span className="sr-only">. Road open {crossingText(d)}</span><Bar day={d} water="#0a3a47" className="h-3.5 transition-[height] group-hover:h-5" /></Link></li>
      ))}
    </ul>
  );
}
