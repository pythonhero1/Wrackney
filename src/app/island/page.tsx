import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Panel } from "@/components/Panel";
import { Pins } from "@/components/Pins";
import { Places } from "@/components/Places";
import { Rise } from "@/components/Rise";
import { places } from "@/data/places";
export const metadata: Metadata = { title: "The island", description: "Fly to the tidal pool, the bathing huts, the rowing boat and the lighthouse." };
const pins = places.map((p) => ({ label: p.name, at: p.pin, href: `#${p.id}` }));
export default function Island() {
  return (
    <>
      <section className="screen relative"><div className="wrap !max-w-none pt-[calc(var(--head)+1.500vw)] text-white"><h1 className="max-w-[9em] text-[clamp(2.1rem,4.4vw,4.4rem)] [text-shadow:0_2px_30px_#04222caa]"><Rise text="Nine acres, and four places to be" /></h1></div><Pins items={pins} label="Places on the island" /></section>
      <Places />
      <Panel><section className="wrap grid items-end gap-10 py-[clamp(64px,8vw,120px)] min-[860px]:grid-cols-[1.4fr_1fr]"><h2 className="title max-w-[12em]">It takes twenty minutes to walk round, or a whole day</h2><div><p className="lead">There are no cars, no televisions and one phone box, which still works.</p><Link href="/getting-here" className="btn btn-yel mt-7">Plan your crossing</Link></div></section></Panel>
      <Footer />
    </>
  );
}
