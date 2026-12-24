"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { places } from "@/data/places";
import { clock } from "@/lib/clock";
import { scene } from "@/lib/scene";
import { nearTide } from "./Scene";
/** Scrolling to a place flies the camera there and moves the tide to suit it. */
export function Places() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scene.rail = null;
    let now = "";
    const els = [...root.current!.children] as HTMLElement[], top = root.current!;
    const f = () => {
      const mid = innerHeight * 0.55, el = els.find((e) => { const r = e.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; }), id = el?.id ?? (top.getBoundingClientRect().top > 0 ? "top" : now);
      if (id === now) return;
      now = id;
      const p = places.find((x) => x.id === id);
      scene.view = p?.view ?? "hero";
      if (p) clock.tell(p.tide ? nearTide(p.tide === "high", p.hour) : p.hour); else clock.tell(560);
    };
    f(); addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);
  return (
    <div ref={root}>
      {places.map((p) => (
        <section key={p.id} id={p.id} aria-labelledby={`${p.id}-t`} className="wrap flex items-end pb-[calc(12svh+var(--dock)+18px)] min-[821px]:items-center min-[821px]:pb-0" style={{ minHeight: "125svh" }}>
          <div data-float className={`card max-w-[410px] ${p.side === "right" ? "ml-auto" : ""}`}><h2 id={`${p.id}-t`} className="text-[clamp(1.9rem,3vw,2.7rem)]">{p.title}</h2><p className="mt-4">{p.text}</p><ul className="mt-5 grid gap-1.5 max-[820px]:hidden border-t border-ink/20 pt-4 font-semibold">{p.facts.map((t) => <li key={t}>{t}</li>)}</ul>{p.id === "lighthouse" && <Link href="/rooms/lamp" className="btn btn-yel mt-6">See the Lamp Room</Link>}</div>
        </section>
      ))}
    </div>
  );
}
