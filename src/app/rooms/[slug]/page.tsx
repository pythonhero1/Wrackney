import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Backdrop } from "@/components/Backdrop";
import { Footer } from "@/components/Footer";
import { Tide } from "@/components/Tide";
import { roomBy, rooms } from "@/data/rooms";
import type { SceneId } from "@/engine/state";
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
      <Backdrop scene={r.slug as SceneId} level={48} />
      <section data-scene-area className="relative h-svh min-h-[600px] overflow-hidden">
        <Tide names={r.slug === "causeway" ? ["Left lamps", "Right lamp"] : undefined} />
        <div className="foot"><h1 className="huge">{r.name}</h1><div className="max-w-[21em]"><p>{r.line}</p><Link href={`/book?room=${r.slug}`} className="btn btn-lamp mt-4">Book from {pounds(r.price)}</Link></div></div>
      </section>
      <section data-cover className="cover" style={{ background: r.wall }}>
        <div className="wrap grid gap-14 py-[clamp(72px,9vw,150px)] min-[960px]:grid-cols-[1.4fr_1fr]">
          <div><p className="big">{r.about.slice(0, r.about.indexOf(". ") + 1)}</p><p className="lead mt-7 max-w-[32em]">{r.about.slice(r.about.indexOf(". ") + 2)}</p><ul className="mt-12 flex flex-wrap gap-3">{r.has.map((h) => <li key={h} className="rounded-full border-2 border-cream/45 px-5 py-2.5 font-medium">{h}</li>)}</ul></div>
          <dl className="grid content-start">{[["Window", r.window], ["Bed", r.bed], ["Sleeps", String(r.sleeps)], ["Size", r.size], ["Price", `${pounds(r.price)} a night, with breakfast`]].map(([k, v]) => <div key={k} className="grid grid-cols-[6rem_1fr] gap-4 border-t border-cream/30 py-4"><dt className="text-dim">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
        </div>
      </section>
      <Link href={`/rooms/${next.slug}`} className="cover group block h-[78svh] min-h-[440px] overflow-hidden bg-night"><Image src={`/posters/${next.slug}-w.webp`} alt="" fill sizes="(max-width: 760px) 340vw, 100vw" className="object-cover object-[50%_40%] transition-[scale] duration-1000 ease-tide group-hover:scale-[1.03]" /><span className="absolute inset-0 bg-linear-to-t from-night/90 to-night/0" /><span className="wrap absolute inset-x-0 bottom-10"><span className="font-semibold">{r.next}</span><span className="huge mt-1 block">{next.name}</span></span></Link>
      <Footer />
    </>
  );
}
