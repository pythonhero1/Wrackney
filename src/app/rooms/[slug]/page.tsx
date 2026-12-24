import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Panel } from "@/components/Panel";
import { RoomCards } from "@/components/RoomCards";
import { RoomStage } from "@/components/RoomStage";
import { Scene } from "@/components/Scene";
import { roomBy, rooms } from "@/data/rooms";
import { pounds } from "@/lib/booking";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => rooms.map((r) => ({ slug: r.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const r = roomBy((await params).slug); return r ? { title: r.name, description: r.about } : {}; }
export default async function RoomPage({ params }: Props) {
  const r = roomBy((await params).slug);
  if (!r) notFound();
  const next = rooms[(rooms.indexOf(r) + 1) % rooms.length];
  return (
    <>
      <Scene view={r.view} hour={r.hour} />
      <RoomStage key={r.slug} room={r} />
      <section className="screen wrap flex flex-col justify-end pb-[4svh] !max-w-none">
        <div className="card flex max-w-[640px] flex-wrap min-[700px]:flex-nowrap items-end justify-between gap-x-8 gap-y-4 !p-6"><div className="min-w-0"><h1 className="text-[clamp(1.9rem,3.2vw,2.9rem)]">{r.name}</h1><p className="mt-1.5">{r.line}</p></div><Link href={`/book?room=${r.slug}`} className="btn btn-yel shrink-0">Book from {pounds(r.price)}</Link></div>
      </section>
      <Panel>
        <section className="wrap grid gap-12 py-[clamp(56px,8vw,110px)] min-[860px]:grid-cols-[1.25fr_1fr]">
          <div><h2 className="title max-w-[11em]">{r.window.split(",")[0]}-facing, tide included</h2><p className="lead mt-6 max-w-[32em]">{r.about}</p><ul className="mt-8 grid gap-3 min-[520px]:grid-cols-2">{r.has.map((h) => <li key={h} className="flex items-center gap-3 font-medium"><svg viewBox="0 0 24 10" aria-hidden="true" className="w-6 shrink-0" fill="none" stroke="#176f73" strokeWidth="3" strokeLinecap="round"><path d="M2 6c3-5 6-5 10 0s7 4 10-1" /></svg>{h}</li>)}</ul></div>
          <dl className="grid content-start">{[["Window", r.window], ["Bed", r.bed], ["Sleeps", String(r.sleeps)], ["Size", r.size], ["Price", `${pounds(r.price)} a night, breakfast included`]].map(([k, v]) => <div key={k} className="grid grid-cols-[6rem_1fr] gap-4 border-t border-ink/25 py-4"><dt className="text-soft">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
        </section>
        <section className="bg-sand"><Link href={`/rooms/${next.slug}`} className="wrap group flex flex-wrap items-center justify-between gap-6 py-[clamp(40px,5vw,72px)]"><span><span className="block font-semibold">Go through the next window</span><span className="title font-serif leading-tight">{next.name}</span></span><svg viewBox="0 0 60 60" aria-hidden="true" className="size-16 transition-transform duration-500 ease-tide group-hover:translate-x-3"><circle cx="30" cy="30" r="30" fill="#ffc917" /><path d="M18 30h24M32 20l10 10-10 10" fill="none" stroke="#0d2f38" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" /></svg></Link></section>
        <section className="wrap py-[clamp(56px,8vw,110px)]"><h2 className="title mb-12">The other rooms</h2><RoomCards list={rooms.filter((x) => x !== r && x !== next)} /></section>
      </Panel>
      <Footer />
    </>
  );
}
