import Link from "next/link";
export function Footer() {
  return (
    <footer data-cover className="cover bg-abyss pt-[clamp(64px,8vw,120px)]">
      <div className="wrap grid gap-12 min-[860px]:grid-cols-[1.5fr_1fr_1fr]">
        <p className="big max-w-[9em]">Come over when the sea lets you</p>
        <nav aria-label="Footer" className="grid content-start gap-1">{[["/rooms", "Rooms"], ["/island", "The island"], ["/table", "Table"], ["/getting-here", "Getting here"], ["/book", "Book a stay"]].map(([h, t]) => <Link key={h} href={h} className="w-fit py-1 underline-offset-4 hover:underline">{t}</Link>)}</nav>
        <p className="max-w-[26em]">Wrackney is a concept hotel. The island, the tide times and the prices are invented, and no booking is real.<Link href="/about" className="link mt-3 block w-fit">How it was made</Link></p>
      </div>
      <div className="sink mt-[clamp(48px,7vw,110px)]" aria-hidden="true"><p className="text-cream">Wrackney</p><p className="under">Wrackney</p></div>
    </footer>
  );
}
