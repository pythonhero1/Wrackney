import type { Metadata } from "next";
import Image from "next/image";
import { Backdrop } from "@/components/Backdrop";
import { Footer } from "@/components/Footer";
import { LightSwitches } from "@/components/LightSwitches";
export const metadata: Metadata = { title: "How it was made", description: "Wrackney is a concept project by Oderinde Stephen. Take the light in the first room apart and see how it works." };
const parts = [["Every light is its own picture", "Each room was built in 3D and rendered once for every lamp, candle and strip of window. The page adds them together live, so a switch really does take that lamp’s light off the walls."], ["The sea is never a picture", "Nothing you see through the glass was rendered beforehand. The sky, the waves, the fish and the seal are worked out for every point of the window, many times a second."], ["The window lights the room", "As the water climbs, each strip of glass changes from sunset to deep green, and the room changes with it."], ["One tide for everything", "The road, the calendar, the tide table and your crossing ticket all use the same short piece of maths, so they always agree."], ["Kind to phones", "Phones get their own framing and smaller pictures. The scene lowers its detail if a device struggles, and rests when you scroll past it. With reduced motion on, the water stands still."]];
const lights = [["/scenes/lamp-w/lampa.webp", "Left lamp"], ["/scenes/lamp-w/lampb.webp", "Right lamp"], ["/scenes/lamp-w/band1.webp", "One strip of window"], ["/posters/lamp-w.webp", "The room"]];
const pictures = ["/posters/lamp-night.webp", "/posters/pool-night.webp", "/pictures/cross-wet.webp", "/posters/island-t.webp"], spots = ["50% 30%", "50% 60%", "56% 50%", "50% 30%"];
export default function About() {
  return (
    <>
      <Backdrop scene="home" level={62} force />
      <LightSwitches />
      <div data-cover className="cover">
        <section className="bg-lamp text-ink"><div className="wrap grid gap-10 py-[clamp(72px,9vw,150px)] min-[960px]:grid-cols-[1.3fr_1fr]"><h2 className="huge max-w-[9em]">A hotel that doesn&rsquo;t exist, by a studio that does</h2><div className="lead"><p>Wrackney is a concept project. The hotel, the island, the tide times and the prices are all invented. Nothing here can be booked.</p><p className="mt-5">It was designed and built by Oderinde Stephen. If you want a website people remember, get in touch.</p><a className="btn mt-8 bg-ink text-cream" href="https://oderindestephen.com/">Visit oderindestephen.com</a></div></div></section>
        <section className="bg-night py-[clamp(72px,9vw,150px)]"><div className="wrap"><h2 className="huge max-w-[10em]">{parts[0][0]}</h2><p className="lead mt-6 max-w-[34em]">{parts[0][1]}</p></div>
          <ul tabIndex={0} aria-label="The lights that make one room" className="sum">{lights.map(([src, name], i) => <li key={name}><Image src={src} alt="" width={1680} height={1050} sizes="(max-width: 1100px) 70vw, 30vw" /><p>{i === 3 ? "= " : i ? "+ " : ""}{name}</p></li>)}</ul></section>
        <section className="grid min-[760px]:grid-cols-2">{parts.slice(1).map(([h, t], i) => <div key={h} className="relative flex min-h-[max(520px,88svh)] items-end overflow-hidden"><Image src={pictures[i]} alt="" fill sizes="(min-width: 760px) 50vw, 200vw" className="object-cover" style={{ objectPosition: spots[i] }} /><div className="absolute inset-0 bg-[linear-gradient(#0d070500_38%,#0d0705ec_86%)]" /><div className="relative p-[max(4vw,20px)]"><h3 className="big max-w-[10em]">{h}</h3><p className="mt-4 max-w-[31em]">{t}</p></div></div>)}</section>
      </div>
      <Footer />
    </>
  );
}
