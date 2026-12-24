"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef } from "react";
import { smooth, useThrough } from "@/lib/scroll";
const steps = [
  { at: 11, h: "Leave the car", t: "Park behind the chapel in Saltby. It is free, and the walk starts at the gate." },
  { at: 25, h: "Check the board", t: "The sign at the gate says when the sea comes back. If it disagrees with this page, trust the sign." },
  { at: 39.5, h: "Walk", t: "Eleven minutes, with the lamps on your left. The stones are wet, so wear proper shoes." },
  { at: 54.5, h: "Missed it?", t: "Ring the bell at the gate. Someone will row over and get you, usually with a flask." },
];
/** The whole way over in one picture. You travel along it, and near the end the sea takes the road. */
export function Journey() {
  const ref = useRef<HTMLElement>(null), strip = useRef<HTMLDivElement>(null), view = useRef<HTMLDivElement>(null);
  const paint = useCallback((p: number) => {
    const s = strip.current, v = view.current; if (!s || !v) return;
    const tall = v.clientWidth < s.offsetWidth * 0.3;
    s.style.setProperty("--wet", smooth(tall ? 0.45 : 0.56, tall ? 0.57 : 0.84, p).toFixed(3)); s.style.setProperty("--walk", smooth(0.02, tall ? 0.46 : 0.58, p).toFixed(4));
  }, []);
  const run = useCallback((p: number) => { const s = strip.current, v = view.current; if (!s || !v || matchMedia("(prefers-reduced-motion: reduce)").matches) return; const W = s.offsetWidth, far = W - v.clientWidth; s.style.translate = `${-p * (v.clientWidth < W * 0.3 ? W * 0.89 - v.clientWidth : Math.min(far, W * 0.53))}px 0`; paint(p); }, [paint]);
  useThrough(ref, run);
  useEffect(() => {
    const v = view.current!; const f = () => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) paint(v.scrollLeft / Math.max(1, v.scrollWidth - v.clientWidth)); };
    f(); v.addEventListener("scroll", f, { passive: true }); return () => v.removeEventListener("scroll", f);
  }, [paint]);
  const end = () => { const el = ref.current!; if (!matchMedia("(prefers-reduced-motion: reduce)").matches) scrollTo({ top: el.offsetTop + el.offsetHeight - innerHeight, behavior: "instant" }); };
  return (
    <section ref={ref} className="journey cover bg-night"><div ref={view} className="journey-view" role="region" aria-label="How to cross" tabIndex={0}>
      <div ref={strip} className="journey-strip">
        <Image src="/pictures/cross-dry.webp" alt="The way over at dusk: a chapel, a small red car, a lit sign, a stone road with lamps, and the hotel on its rock" fill unoptimized className="object-cover" />
        <Image src="/pictures/cross-wet.webp" alt="" fill unoptimized className="object-cover [opacity:var(--wet,0)]" />
        <span className="beam" aria-hidden="true" /><span className="walker" aria-hidden="true" />
        <h2 className="sr-only">How to cross</h2>
        <ol>{steps.map((s, i) => <li key={s.h} style={{ "--at": `${s.at}%` } as React.CSSProperties}><h3 className="big">{s.h}</h3><p className="mt-3 max-w-[21em]">{s.t}</p>{i === 3 && <Link href="/book" onFocus={(e) => { if (e.target.matches(":focus-visible")) end(); }} className="btn btn-lamp mt-5">Book a stay</Link>}</li>)}</ol>
      </div>
    </div></section>
  );
}
