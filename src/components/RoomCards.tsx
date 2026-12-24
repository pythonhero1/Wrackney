import Image from "next/image";
import Link from "next/link";
import { rooms, type Room } from "@/data/rooms";
import { pounds } from "@/lib/booking";
export function RoomCards({ list = rooms, level = 3 }: { list?: Room[]; level?: 2 | 3 }) {
  const H = `h${level}` as "h2" | "h3";
  return (
    <ul className="grid gap-x-6 gap-y-12 min-[700px]:grid-cols-2">
      {list.map((r, i) => (
        <li key={r.slug} className={`arrive ${i % 2 ? "min-[700px]:mt-20" : ""}`}>
          <Link href={`/rooms/${r.slug}`} className="group block">
            <span className="block overflow-hidden rounded-[22px]" style={{ background: r.wall }}><Image src={`/rooms/${r.slug}.webp`} alt="" width={1200} height={750} sizes="(min-width: 700px) 46vw, 94vw" className="h-auto w-full transition-transform duration-[1.2s] ease-tide group-hover:scale-[1.07]" /></span>
            <span className="mt-4 flex items-baseline justify-between gap-4"><H className="text-[1.7rem] underline decoration-transparent decoration-[3px] underline-offset-[6px] transition-colors group-hover:decoration-yel">{r.name}</H><span className="shrink-0 font-semibold">{pounds(r.price)} a night</span></span>
          </Link>
          <p className="mt-1.5 text-soft">{r.line}</p>
        </li>
      ))}
    </ul>
  );
}
