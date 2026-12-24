import type { Metadata } from "next";
import Link from "next/link";
import { Backdrop } from "@/components/Backdrop";
import { Crossing, TideTable } from "@/components/Crossing";
import { Footer } from "@/components/Footer";
export const metadata: Metadata = { title: "Getting here", description: "Watch the road go under tonight, see a seven-day tide table, and find out what to do if you miss it." };
const steps = [["Leave the car", "Park behind the chapel in Saltby. It is free, and the walk starts at the gate."], ["Check the board", "The sign at the gate shows the same times as this page. If they disagree, trust the sign."], ["Walk", "Eleven minutes, with the lamps on your left. The stones are wet, so wear proper shoes."], ["Missed it?", "Ring the bell at the gate. Someone will row over and get you, usually with a flask."]];
export default function GettingHere() {
  return (
    <>
      <Backdrop scene="road" level={30} force />
      <Crossing />
      <section data-cover className="cover bg-lamp text-ink"><div className="wrap py-[clamp(64px,8vw,130px)]"><h2 className="big mb-10">The next seven days</h2><TideTable /></div></section>
      <section className="cover bg-bark"><div className="wrap py-[clamp(64px,8vw,130px)]"><h2 className="big mb-12">How to cross</h2><ol className="grid gap-x-10 gap-y-12 min-[640px]:grid-cols-2 min-[1100px]:grid-cols-4">{steps.map(([h, t]) => <li key={h} className="arrive border-t-2 border-lamp pt-5"><h3 className="text-[1.8rem]">{h}</h3><p className="mt-2.5">{t}</p></li>)}</ol><Link href="/book" className="btn btn-lamp mt-14">Book a stay</Link></div></section>
      <Footer />
    </>
  );
}
