import type { Metadata } from "next";
import Link from "next/link";
import { Backdrop } from "@/components/Backdrop";
import { Footer } from "@/components/Footer";
import { RoomPicker } from "@/components/RoomPicker";
import { rooms } from "@/data/rooms";
import { pounds } from "@/lib/booking";
export const metadata: Metadata = { title: "Rooms", description: "Four rooms, each with its own window on the tide, from £240 a night." };
export default function Rooms() {
  return (
    <>
      <Backdrop scene="pool" level={48} />
      <RoomPicker />
      <section data-cover className="cover bg-bark"><div className="wrap py-[clamp(64px,8vw,130px)]"><h2 className="big mb-10">Side by side</h2>
        <ul className="border-t border-cream/25">{rooms.map((r) => <li key={r.slug} className="border-b border-cream/25"><Link href={`/rooms/${r.slug}`} className="grid gap-x-8 gap-y-1 py-7 transition-colors hover:text-lamp min-[860px]:grid-cols-[1.2fr_1.3fr_1fr_auto] min-[860px]:items-baseline"><span className="font-serif text-[clamp(1.6rem,2.6vw,2.4rem)] leading-tight">{r.name}</span><span>{r.window}</span><span>{r.bed}, sleeps&nbsp;{r.sleeps}</span><span className="font-semibold">{pounds(r.price)} a night</span></Link></li>)}</ul></div></section>
      <Footer />
    </>
  );
}
