import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Menus } from "@/components/Menus";
import { Panel } from "@/components/Panel";
import { Rise } from "@/components/Rise";
import { Scene } from "@/components/Scene";
export const metadata: Metadata = { title: "Table", description: "Two menus, one for low tide and one for high tide. Move the clock and the plate changes." };
export default function Table() {
  return (
    <>
      <Scene view="door" hour={1175} />
      <section className="wrap flex min-h-[72svh] flex-col justify-end pb-[5svh] !max-w-none text-white"><h1 className="max-w-[9em] text-[clamp(2.3rem,5.4vw,5.4rem)] [text-shadow:0_2px_40px_#04222c,0_0_12px_#04222c99]"><Rise text="The sea writes the menu" /></h1></section>
      <Panel><Menus />
        <section className="bg-sea text-white"><div className="wrap grid gap-10 py-[clamp(56px,7vw,100px)] min-[860px]:grid-cols-3">{[["One table", "Everyone eats together, at a table made from the old pier. Twenty-two seats, no reservations needed for guests."], ["One sitting", "Supper starts at 7:30 pm. If the tide is late, so are we."], ["Tell us first", "We cook around allergies and dislikes. Add them when you book, or shout up the stairs."]].map(([h, t]) => <div key={h} className="arrive"><h2 className="text-[1.9rem]">{h}</h2><p className="mt-3">{t}</p></div>)}</div></section>
        <section className="wrap flex flex-wrap items-center justify-between gap-6 py-[clamp(48px,6vw,88px)]"><h2 className="title">Stay for supper</h2><Link href="/book" className="btn btn-yel">Book a stay</Link></section>
      </Panel>
      <Footer />
    </>
  );
}
