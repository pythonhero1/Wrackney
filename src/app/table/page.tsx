import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Backdrop } from "@/components/Backdrop";
import { Footer } from "@/components/Footer";
import { SupperTable } from "@/components/SupperTable";
import { menus } from "@/data/menu";
export const metadata: Metadata = { title: "Table", description: "One long table and two menus. Low tide brings mussels and beach greens, high tide brings mackerel and crab." };
export default function Table() {
  return (
    <>
      <Backdrop scene="table" />
      <SupperTable />
      <section data-cover className="cover grid min-[900px]:grid-cols-2">{(["low", "high"] as const).map((k) => { const m = menus[k]; return (
        <div key={k} className={k === "low" ? "bg-lamp text-ink" : "bg-sea"}><div className="relative h-[max(420px,84svh)] overflow-hidden"><Image src={`/pictures/supper-${k}.webp`} alt={m.alt} fill sizes="(min-width: 900px) 50vw, 100vw" className="object-cover" /></div><div className="px-[max(4vw,20px)] py-[clamp(56px,7vw,110px)]"><h2 className="huge">{m.title}</h2><p className="lead mt-5 max-w-[22em]">{m.why}</p><ul className="mt-12">{m.dishes.map((d) => <li key={d.name} className="border-t-2 border-current/30 py-5"><h3 className="text-[1.6rem]">{d.name}</h3><p className="mt-1">{d.note}</p></li>)}</ul></div></div>); })}</section>
      <section className="cover bg-night"><div className="wrap flex flex-wrap items-end justify-between gap-8 py-[clamp(56px,7vw,110px)]"><p className="big max-w-[13em]">£42 for four courses, at half past seven. The tide picks the menu.</p><Link href="/book" className="btn btn-lamp">Book a stay</Link></div></section>
      <Footer />
    </>
  );
}
