import Link from "next/link";
import { TideWord } from "./TideWord";
export function Footer() {
  return (
    <footer className="bg-deep pt-16 text-white">
      <div className="wrap grid gap-10 min-[760px]:grid-cols-[1.4fr_1fr_1fr]">
        <p className="title font-serif leading-[1.08]">Come over when the sea lets you.</p>
        <nav aria-label="Footer" className="grid content-start gap-2.5">{[["/rooms", "Rooms"], ["/island", "The island"], ["/table", "Table"], ["/getting-here", "Getting here"], ["/book", "Book a stay"]].map(([h, t]) => <Link key={h} href={h} className="w-fit underline-offset-4 hover:underline">{t}</Link>)}</nav>
        <p className="text-white/85">Wrackney is a concept hotel. The island, the tide times and the prices are invented, and no booking is real.<Link href="/about" className="link mt-3 block w-fit">How it was made</Link></p>
      </div>
      <div className="wrap mt-10">{<TideWord />}</div>
    </footer>
  );
}
