import Link from "next/link";
import { Backdrop } from "@/components/Backdrop";
import { RightNow } from "@/components/Crossing";
import { Footer } from "@/components/Footer";
import { HomeHero } from "@/components/HomeHero";
import { LampPicture } from "@/components/LampPicture";
import { Nights } from "@/components/Nights";
import { RoomLink } from "@/components/RoomLink";
import { rooms } from "@/data/rooms";
export default function Home() {
  return (
    <>
      <Backdrop scene="home" />
      <HomeHero />
      <div data-cover className="cover">
        <section className="bg-lamp text-ink"><div className="wrap grid items-end gap-12 py-[clamp(72px,10vw,160px)] min-[960px]:grid-cols-[1.5fr_1fr]"><div><h2 className="mb-5 font-sans text-[1.15rem] font-semibold leading-normal tracking-normal">Twice a day the only road here goes under the sea</h2><div className="min-h-[13rem]"><RightNow /></div></div><div><p className="lead max-w-[24em]">Whoever is on the island stays on the island. That is the whole idea: a long supper, a hot bath, and nobody able to interrupt.</p><Link href="/getting-here" className="btn btn-line mt-7">See the road tonight</Link></div></div></section>
        <section className="bg-night py-[clamp(72px,9vw,150px)]"><div className="wrap flex flex-wrap items-end justify-between gap-6"><h2 className="huge max-w-[8em]">Four windows on one sea</h2><Link href="/rooms" className="btn btn-lamp">Walk through the rooms</Link></div><div className="wrap mt-[clamp(36px,5vw,72px)] !pr-0 min-[1100px]:!pr-[max(4vw,20px)]"><ul tabIndex={0} aria-label="Rooms" className="strip pr-5 min-[1100px]:pr-0">{rooms.map((r) => <RoomLink key={r.slug} r={r} />)}</ul></div></section>
        <section className="relative bg-night"><LampPicture dark="/posters/table-dark.webp" lit="/posters/table-lit.webp" alt="A dark oak table with a bowl of mussels, two mackerel on a plate, lemons and a tart" className="h-[max(620px,96svh)]" /><div className="pointer-events-none absolute inset-0 bg-[linear-gradient(#0d0705,#0d070500_22%,#0d070500_50%,#0d0705d9)]"><div className="wrap flex h-full flex-wrap content-end items-end justify-between gap-6 pb-14"><h2 className="huge max-w-[7em]">Dinner is whatever the tide allows</h2><Link href="/table" className="btn btn-lamp pointer-events-auto">Sit down to supper</Link></div></div></section>
        <section className="bg-abyss"><div className="wrap grid gap-12 py-[clamp(72px,9vw,150px)] min-[1040px]:grid-cols-[1fr_1.45fr]"><div><h2 className="huge max-w-[7em]">Pick a night</h2><p className="lead mt-5 max-w-[22em]">The light part of each bar is when the road is dry. Choose a day and we&rsquo;ll plan your stay around it.</p></div><Nights /></div></section>
      </div>
      <Footer />
    </>
  );
}
