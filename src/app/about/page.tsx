import type { Metadata } from "next";
import { Backdrop } from "@/components/Backdrop";
import { Footer } from "@/components/Footer";
import { LightSwitches } from "@/components/LightSwitches";
export const metadata: Metadata = { title: "How it was made", description: "Wrackney is a concept project by Oderinde Stephen. Take the light in the first room apart and see how it works." };
const parts = [["Every light is its own picture", "Each room was built in 3D and rendered once for every lamp, candle and strip of window. The page adds them together live, so a switch really does take that lamp’s light off the walls."], ["The sea is never a picture", "Nothing you see through the glass was rendered beforehand. The sky, the waves, the fish and the seal are worked out for every point of the window, many times a second."], ["The window lights the room", "As the water climbs, each strip of glass changes from sunset to deep green, and the room changes with it."], ["One tide for everything", "The road, the calendar, the tide table and your crossing ticket all use the same short piece of maths, so they always agree."], ["Kind to phones", "Phones get their own framing and smaller pictures. The scene lowers its detail if a device struggles, and rests when you scroll past it. With reduced motion on, the water stands still."]];
export default function About() {
  return (
    <>
      <Backdrop scene="home" level={62} force />
      <LightSwitches />
      <div data-cover className="cover">
        <section className="bg-lamp text-ink"><div className="wrap grid gap-10 py-[clamp(72px,9vw,150px)] min-[960px]:grid-cols-[1.3fr_1fr]"><h2 className="huge max-w-[9em]">A hotel that doesn&rsquo;t exist, by a studio that does</h2><div className="lead"><p>Wrackney is a concept project. The hotel, the island, the tide times and the prices are all invented. Nothing here can be booked.</p><p className="mt-5">It was designed and built by Oderinde Stephen. If you want a website people remember, get in touch.</p><a className="btn mt-8 bg-ink text-cream" href="https://oderindestephen.com/">Visit oderindestephen.com</a></div></div></section>
        <section className="bg-bark"><div className="wrap py-[clamp(72px,9vw,150px)]"><h2 className="big mb-6">How it works</h2>{parts.map(([h, t]) => <div key={h} className="grid gap-x-10 gap-y-3 border-t border-cream/25 py-9 min-[900px]:grid-cols-2"><h3 className="text-[clamp(1.6rem,2.6vw,2.4rem)]">{h}</h3><p className="lead max-w-[32em]">{t}</p></div>)}</div></section>
      </div>
      <Footer />
    </>
  );
}
