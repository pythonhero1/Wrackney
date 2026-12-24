"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useRef } from "react";
import { rooms } from "@/data/rooms";
import { pounds } from "@/lib/booking";
import { clockText } from "@/lib/tide";
import { useThrough } from "@/lib/scroll";
/** The four rooms at the same moment. Scrolling brings one sea up all four windows. */
export function SideBySide() {
  const ref = useRef<HTMLElement>(null), time = useRef<HTMLSpanElement>(null);
  const run = useCallback((p: number, el: HTMLElement) => { const k = Math.min(1, Math.max(0, (p - 0.06) / 0.84)); el.style.setProperty("--rise", k.toFixed(4)); if (time.current) time.current.textContent = clockText(Math.round((1080 + k * 240) / 10) * 10); }, []);
  useThrough(ref, run);
  return (
    <section ref={ref} data-cover className="cover h-[230svh] bg-night"><div className="sticky top-0 flex h-svh min-h-[560px] flex-col pt-[var(--head)]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 px-[max(3.2vw,20px)] pb-5 pt-4"><h2 className="big">One evening, four windows</h2><p className="font-serif text-[clamp(1.4rem,2.4vw,2.2rem)] tabular-nums text-lamp" aria-hidden="true"><span ref={time}>6:00 pm</span></p></div>
      <ul className="four">{rooms.map((r, i) => (
        <li key={r.slug}><Link href={`/rooms/${r.slug}`} className="group">
          <Image src={`/posters/${r.slug}-t.webp`} alt="" fill sizes="(max-width: 860px) 50vw, 40vw" className="object-cover object-[50%_38%]" />
          <span className="flood" style={{ "--n": i } as React.CSSProperties}><Image src={`/posters/${r.slug}-night.webp`} alt="" fill sizes="(max-width: 860px) 50vw, 40vw" className="object-cover object-[50%_38%]" /></span>
          <span className="four-text"><span className="block font-serif text-[clamp(1.45rem,2.7vw,2.9rem)] leading-[1.05]">{r.name}</span><span className="mt-2 block font-semibold">{pounds(r.price)} a night</span><span className="mt-1 block max-[860px]:hidden">{r.window}</span><span className="block max-[860px]:text-[15px]">{r.bed}, sleeps&nbsp;{r.sleeps}</span></span>
        </Link></li>))}</ul>
    </div></section>
  );
}
