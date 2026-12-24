import type { Metadata } from "next";
import { Backdrop } from "@/components/Backdrop";
import { Footer } from "@/components/Footer";
import { IslandTable } from "@/components/IslandTable";
import { places } from "@/data/places";
export const metadata: Metadata = { title: "The island", description: "The whole island carved in stone, on a table. Swing the lamp round it and fill the tray with the tide." };
export default function Island() {
  return (
    <>
      <Backdrop scene="island" level={44} />
      <IslandTable />
      <section data-cover className="cover bg-bark"><div className="wrap py-[clamp(64px,8vw,130px)]"><h2 className="big mb-12 max-w-[11em]">Five places, and the best tide for each</h2>
        <div>{places.map((p) => <article key={p.id} className="grid gap-x-10 gap-y-3 border-t border-cream/25 py-9 min-[900px]:grid-cols-[1fr_1.3fr_1fr]"><h3 className="text-[clamp(1.6rem,2.4vw,2.2rem)]">{p.title}</h3><p className="lead max-w-[30em]">{p.text}</p><ul className="text-dim">{p.facts.map((f) => <li key={f}>{f}</li>)}</ul></article>)}</div></div></section>
      <Footer />
    </>
  );
}
