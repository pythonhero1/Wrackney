import Image from "next/image";
import Link from "next/link";
import type { Room } from "@/data/rooms";
import { pounds } from "@/lib/booking";
/** An arched picture of the room at high tide. Point at it and the sun comes back. */
export const RoomLink = ({ r }: { r: Room }) => (
  <li><Link href={`/rooms/${r.slug}`} className="block"><span className="window aspect-[3/5]"><Image src={`/posters/${r.slug}-night.webp`} alt="" fill sizes="(min-width: 1100px) 24vw, 78vw" className="object-cover" /><Image src={`/posters/${r.slug}-t.webp`} alt="" fill sizes="(min-width: 1100px) 24vw, 78vw" className="dusk object-cover" /></span><h3 className="mt-5 text-[1.9rem]">{r.name}</h3><p className="mt-1.5 text-dim">{r.line} From {pounds(r.price)}.</p></Link></li>
);
