"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { clock, useClock } from "@/lib/clock";
import { scene } from "@/lib/scene";
import { clockText, isOpen, nextChange, span } from "@/lib/tide";
import type { ViewId } from "@/lib/views";
import { nearTide } from "./Scene";
import { Rise } from "./Rise";

const path: ViewId[] = ["hero", "turn", "road", "cross", "door"];
const hours = [null, () => nearTide(false, 720), () => nearTide(false, 720) + 100, () => nearTide(true, 1080), () => 1290];
function Live() {
  const { minute, day } = useClock(), open = isOpen(day, minute), n = nextChange(day, minute);
  return <p className="mt-5 inline-block rounded-full bg-sand px-4 py-1.5 font-semibold">{open ? `Open for another ${span(n - minute)}` : `Covered until ${clockText(n)}`}</p>;
}
/** The walk from the shore to the front door. Scrolling moves the camera and the day. */
export function Story() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scene.view = "hero";
    const rail = (scene.rail = { path, at: 0 }), steps = [...root.current!.querySelectorAll<HTMLElement>("[data-step]")];
    let told = 0;
    const f = () => {
      // Each step has its own stop. In between, the camera is on the way.
      const mid = scrollY + innerHeight * 0.5, at = steps.map((s) => s.offsetTop + s.offsetHeight / 2);
      let k = 0;
      if (mid > at[0]) { k = at.length - 1; for (let i = 0; i < at.length - 1; i++) if (mid < at[i + 1]) { k = i + (mid - at[i]) / (at[i + 1] - at[i]); break; } }
      // Rest a while at every stop so the words can be read.
      const i = Math.floor(k), r = Math.min(1, Math.max(0, (k - i - 0.2) / 0.6));
      rail.at = i + r;
      const near = Math.round(rail.at);
      if (near !== told) { told = near; const h = hours[near]; if (h) clock.tell(h()); }
    };
    f(); addEventListener("scroll", f, { passive: true }); addEventListener("resize", f);
    return () => { removeEventListener("scroll", f); removeEventListener("resize", f); if (scene.rail === rail) scene.rail = null; };
  }, []);
  const step = "screen wrap flex items-end pb-[calc(25svh+var(--dock)+18px)] min-[821px]:items-center min-[821px]:pb-0", tall = { minHeight: "150svh" };
  return (
    <div ref={root}>
      <section data-step className="screen wrap relative !max-w-none pt-[calc(var(--head)+1.5vw)] text-white">
        <h1 className="max-w-[8.6em] text-[clamp(2.1rem,4.7vw,4.9rem)] [text-shadow:0_2px_30px_#04222c88]"><Rise text="The sea decides when you arrive." /></h1>
        <p className="absolute bottom-[4svh] left-[max(4vw,18px)] rounded-full bg-ink/85 px-5 py-2.5 font-semibold">Scroll to walk over</p>
      </section>
      <section data-step className={step} style={tall}><div data-float className="card max-w-[430px]"><h2 className="text-[clamp(1.9rem,3vw,2.7rem)]">Twice a day, a road comes up out of the sea</h2><p className="mt-4">Wrackney is a small hotel on a small island. At low tide you can walk to it. At high tide nobody can.</p><Live /></div></section>
      <section data-step className={step} style={tall}><div data-float className="card ml-auto max-w-[400px]"><h2 className="text-[clamp(1.9rem,3vw,2.7rem)]">It takes eleven minutes to cross</h2><p className="mt-4">Keep the yellow posts on your left. Their lamps come on at dusk, so you can see how far you have to go.</p></div></section>
      <section data-step className={step} style={tall}><div data-float className="card max-w-[400px]"><h2 className="text-[clamp(1.9rem,3vw,2.7rem)]">Then the water closes behind you</h2><p className="mt-4">First the channels fill, then the sand goes, then the road. For about four and a half hours the island belongs to whoever is on it.</p></div></section>
      <section data-step className={step} style={tall}><div data-float className="card ml-auto max-w-[400px]"><h2 className="text-[clamp(1.9rem,3vw,2.7rem)]">By then the lights are on</h2><p className="mt-4">Supper is on the table, the lighthouse has started to turn, and your room is up the stairs.</p><Link href="/rooms" className="btn btn-yel mt-6">See the rooms</Link></div></section>
    </div>
  );
}
