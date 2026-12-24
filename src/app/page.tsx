import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Panel } from "@/components/Panel";
import { Plate } from "@/components/Plate";
import { RoomCards } from "@/components/RoomCards";
import { Story } from "@/components/Story";
import { Week } from "@/components/Week";
export default function Home() {
  return (
    <>
      <Story />
      <Panel>
        <section className="wrap py-[clamp(64px,9vw,130px)]"><div className="mb-12 flex flex-wrap items-end justify-between gap-6"><h2 className="title max-w-[13em]">Four rooms, each with its own piece of sea</h2><Link href="/rooms" className="link">Compare the rooms</Link></div><RoomCards /></section>
        <section className="bg-sea text-white"><div className="wrap grid items-center gap-12 py-[clamp(64px,8vw,120px)] min-[900px]:grid-cols-2"><div><h2 className="title">Pick a day the sea agrees with</h2><p className="lead mt-5 max-w-[30em]">The pale part of each bar is when the road is dry. Choose a day and we&rsquo;ll tell you exactly when to cross.</p><Link href="/book" className="btn btn-yel mt-8">Book a stay</Link></div><Week /></div></section>
        <section className="bg-sand"><div className="wrap grid items-center gap-12 py-[clamp(64px,8vw,120px)] min-[900px]:grid-cols-[1.1fr_1fr]"><Plate sizes="(min-width: 900px) 48vw, 94vw" /><div><h2 className="title">Dinner depends on the tide</h2><p className="lead mt-5 max-w-[28em]">Low water means mussels and beach greens. High water means whatever the boat brings back. Move the tide clock and watch the plate change.</p><Link href="/table" className="btn btn-line mt-8">See both menus</Link></div></div></section>
      </Panel>
      <Footer />
    </>
  );
}
