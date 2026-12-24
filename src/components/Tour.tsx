"use client";
import Image from "next/image";
import { useRef } from "react";
import { places } from "@/data/places";
/** Five close-ups of the model. Each one comes up over the last like a tide. */
export function Tour() {
  const box = useRef<HTMLDivElement>(null);
  const to = (i: number) => { const el = box.current!; scrollTo({ top: el.getBoundingClientRect().top + scrollY + i * (el.children[0] as HTMLElement).offsetHeight, behavior: "instant" }); };
  const find = (id: string) => { dispatchEvent(new CustomEvent("place", { detail: id })); scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }); };
  return (
    <div ref={box} className="bg-night">{places.map((p, i) => (
      <article key={p.id} className="rise sticky top-0 h-svh min-h-[600px]" style={{ zIndex: i }}><div className="rise-in">
        <div className="absolute inset-x-0 top-0 h-[66%] min-[861px]:h-full"><Image src={`/pictures/place-${p.id}.webp`} alt={p.alt} fill sizes="(max-width: 760px) 220vw, 100vw" className="object-cover" style={{ objectPosition: `${p.keep}% ${p.id === "lighthouse" ? 0 : 50}%` }} /></div>
        <div className="absolute inset-0 bg-[linear-gradient(#0d070500_42%,#0d0705_66%)] min-[861px]:bg-[linear-gradient(75deg,#0d0705e0_8%,#0d070500_58%),radial-gradient(56rem_24rem_at_100%_100%,#0d0705f5_35%,#0d070500)]" />
        <div className="wrap absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 pb-[max(5vh,28px)]">
          <div className="max-w-[34em]"><h3 className="huge max-w-[8em]">{p.title}</h3><p className="lead mt-4 max-w-[27em]">{p.text}</p><ul className="mt-5 flex flex-wrap gap-x-7 gap-y-1 font-semibold max-[760px]:hidden">{p.facts.map((f) => <li key={f}>{f}</li>)}</ul></div>
          <div className="flex items-center gap-4"><span className="porthole" aria-hidden="true"><i style={{ height: `${12 + p.tide * 0.76}%` }} /></span><div><p className="font-semibold">{p.best}</p><button type="button" className="link min-h-[34px]" onFocus={(e) => { if (e.target.matches(":focus-visible")) to(i); }} onClick={() => find(p.id)}>Find it on the model</button></div></div>
        </div>
      </div></article>
    ))}</div>
  );
}
