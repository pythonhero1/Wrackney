import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Panel } from "@/components/Panel";
import { Pins } from "@/components/Pins";
import { Rise } from "@/components/Rise";
import { RoomCards } from "@/components/RoomCards";
import { Scene } from "@/components/Scene";
import { rooms } from "@/data/rooms";
import { pounds } from "@/lib/booking";
export const metadata: Metadata = { title: "Rooms", description: "Four rooms on a tidal island. Choose a window and fly in through it." };
const pins = rooms.map((r) => ({ label: r.name, at: r.pin, href: `/rooms/${r.slug}` }));
export default function Rooms() {
  return (
    <>
      <Scene view="hotel" hour={1185} />
      <section className="screen relative"><div className="wrap !max-w-none pt-[calc(var(--head)+1.500vw)] text-white"><h1 className="text-[clamp(2.1rem,4.4vw,4.4rem)] [text-shadow:0_2px_30px_#04222caa]"><Rise text="Choose a window" /></h1></div><Pins items={pins} label="Rooms on the island" /></section>
      <Panel>
        <section className="wrap py-[clamp(64px,8vw,120px)]"><h2 className="title mb-12 max-w-[13em]">Same island, four different seas</h2><RoomCards /></section>
        <section className="bg-sand"><div className="wrap py-[clamp(56px,7vw,100px)]"><h2 className="title mb-8">Side by side</h2>
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Room comparison"><table className="w-full min-w-[720px] text-left"><thead><tr className="border-b-2 border-ink">{["Room", "Window", "Bed", "Sleeps", "Size", "A night"].map((h) => <th key={h} scope="col" className="py-3 pr-5 font-semibold">{h}</th>)}</tr></thead><tbody>{rooms.map((r) => <tr key={r.slug} className="border-b border-ink/25"><th scope="row" className="py-4 pr-5 font-serif text-[1.2rem] font-normal">{r.name}</th><td className="pr-5">{r.window}</td><td className="pr-5">{r.bed}</td><td className="pr-5">{r.sleeps}</td><td className="pr-5">{r.size}</td><td className="font-semibold">{pounds(r.price)}</td></tr>)}</tbody></table></div></div></section>
      </Panel>
      <Footer />
    </>
  );
}
