import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Panel } from "@/components/Panel";
import { Rise } from "@/components/Rise";
import { Scene } from "@/components/Scene";
import { XRay } from "@/components/XRay";
export const metadata: Metadata = { title: "How it was made", description: "Wrackney is a concept project by Oderinde Stephen. See how the island, the tide and the light work." };
const parts = [["One number moves the sea", "Every page shares one tide. The water, the menu, the calendar and the boat all read the same number, so they always agree."], ["Pictures you can fly through", "The island was modelled in Blender and photographed from thirteen places, by day and by night. The browser knows how far away every point is, so it can turn each picture back into a solid scene and fly to the next one."], ["Water that knows the ground", "For every point on screen, the site checks if the ground is lower than the sea. If it is, it adds water of the right depth, with waves, foam and reflections."], ["Rooms with real windows", "The glass is cut out of each room, so the sea outside is live. Change the time and the light changes inside too."], ["Kind to phones", "Phones get smaller pictures, and the sea lowers its own detail if a device struggles. If you turn off motion, the camera cuts instead of flying."]];
export default function About() {
  return (
    <>
      <Scene view="light" hour={600} />
      <section className="screen wrap flex flex-col justify-between gap-8 pb-[5svh] pt-[calc(var(--head)+1.500vw)] !max-w-none text-white"><h1 className="max-w-[8em] text-[clamp(2.1rem,4.6vw,4.6rem)] [text-shadow:0_2px_40px_#04222c,0_0_10px_#04222c99]"><Rise text="Take the island apart" /></h1><div className="text-ink"><XRay /></div></section>
      <Panel>
        <section className="wrap grid gap-10 py-[clamp(56px,8vw,110px)] min-[860px]:grid-cols-2"><h2 className="title max-w-[10em]">A hotel that doesn&rsquo;t exist, for a studio that does</h2><div className="lead"><p>Wrackney is a concept project. The hotel, the island, the tide times and the prices are all invented. Nothing here can be booked.</p><p className="mt-4">It was designed and built by <a className="link" href="https://oderindestephen.com/">Oderinde Stephen</a>. If you want a website people remember, get in touch.</p></div></section>
        <section className="bg-sand"><div className="wrap py-[clamp(56px,7vw,104px)]"><h2 className="title mb-12">How it works</h2><div className="grid gap-x-12 gap-y-10 min-[760px]:grid-cols-2">{parts.map(([h, t]) => <div key={h} className="arrive border-t-2 border-ink pt-4"><h3 className="text-[1.6rem]">{h}</h3><p className="mt-2.5 max-w-[34em]">{t}</p></div>)}</div></div></section>
      </Panel>
      <Footer />
    </>
  );
}
