import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { NextCrossing, TideTable } from "@/components/NextCrossing";
import { Panel } from "@/components/Panel";
import { Rise } from "@/components/Rise";
import { Scene } from "@/components/Scene";
export const metadata: Metadata = { title: "Getting here", description: "When the road is open today, a seven-day tide table and what to do if you miss it." };
const steps = [["Leave the car", "Park behind the chapel in Saltby. It is free, and the walk starts at the gate."], ["Check the board", "The sign at the gate shows the same times as this page. If they disagree, trust the sign."], ["Walk", "Eleven minutes, with the yellow posts on your left. The road is wet at the edges, so wear proper shoes."], ["Missed it?", "Ring the bell at the gate. Someone will row over and get you, usually with a flask."]];
export default function GettingHere() {
  return (
    <>
      <Scene view="road" hour={900} tide="low" />
      <section className="veil screen wrap flex flex-col justify-between gap-8 pb-[5svh] pt-[calc(var(--head)+1.500vw)] !max-w-none text-white"><h1 className="max-w-[9em] text-[clamp(2.1rem,4.6vw,4.6rem)] [text-shadow:0_2px_40px_#04222c,0_0_10px_#04222c99]"><Rise text="Mind the gap, it’s the sea" /></h1><NextCrossing /></section>
      <Panel>
        <section className="wrap py-[clamp(56px,7vw,104px)]"><h2 className="title mb-10">The next seven days</h2><TideTable /></section>
        <section className="bg-sand"><div className="wrap py-[clamp(56px,7vw,104px)]"><h2 className="title mb-12">How to cross</h2><ol className="grid gap-x-10 gap-y-10 min-[640px]:grid-cols-2 min-[1040px]:grid-cols-4">{steps.map(([h, t]) => <li key={h} className="arrive border-t-2 border-ink pt-4"><h3 className="text-[1.6rem]">{h}</h3><p className="mt-2.5">{t}</p></li>)}</ol><Link href="/book" className="btn btn-yel mt-12">Book a stay</Link></div></section>
      </Panel>
      <Footer />
    </>
  );
}
