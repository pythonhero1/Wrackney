"use client";
import Link from "next/link";
import { addDays, startOfDay, toKey } from "@/lib/dates";
import { crossingText } from "@/lib/tide";
import { useNow } from "@/lib/today";
import { Bar } from "./Bar";
/** The next seven days as links into the booking form. */
export function Nights() {
  const t = useNow(), today = t ? startOfDay(t) : null;
  return (
    <ul className="min-h-[520px] border-t border-foam/30">{today && Array.from({ length: 7 }, (_, i) => addDays(today, i + 1)).map((d) => (
      <li key={+d} className="border-b border-foam/30"><Link href={`/book?arrive=${toKey(d)}`} className="group grid min-h-[74px] grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] items-center gap-6 transition-colors hover:text-lamp min-[760px]:grid-cols-[1fr_1.6fr_auto]"><span className="font-serif text-[clamp(1.35rem,2.4vw,2.1rem)]">{d.toLocaleDateString("en-GB", { weekday: "long" })}</span><Bar day={d} className="h-3 transition-[height] duration-300 group-hover:h-6" /><span className="text-[16px] max-[759px]:sr-only">{crossingText(d)}</span></Link></li>
    ))}</ul>
  );
}
