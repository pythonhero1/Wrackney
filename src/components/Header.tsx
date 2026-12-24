"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { TidePill } from "./Crossing";
import { Logo } from "./Logo";
import { Sound } from "./Sound";
const links = [["/rooms", "Rooms"], ["/island", "The island"], ["/table", "Table"], ["/getting-here", "Getting here"]] as const;
export function Header() {
  const path = usePathname(), [solid, setSolid] = useState(false), menu = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const f = () => { const c = document.querySelector("[data-cover],[data-form]"); setSolid(!!c && c.getBoundingClientRect().top < 70); };
    f(); addEventListener("scroll", f, { passive: true });
    const grown = new ResizeObserver(f); grown.observe(document.body);
    return () => { removeEventListener("scroll", f); grown.disconnect(); };
  }, [path]);
  useEffect(() => menu.current?.close(), [path]);
  const here = (h: string) => (path === h ? "page" : undefined);
  return (
    <header className="head" data-solid={solid}>
      <div className="flex h-[var(--head)] items-center gap-x-8 px-[max(3.2vw,20px)]">
        <Link href="/" aria-label="Wrackney home"><Logo word={path !== "/" || solid} /></Link>
        <Link href="/getting-here" className="mr-auto hidden items-center gap-2.5 text-[15.5px] font-medium min-[1120px]:flex"><TidePill /></Link>
        <nav aria-label="Main" className="ml-auto hidden gap-8 font-medium min-[861px]:flex">{links.map(([h, t]) => <Link key={h} href={h} aria-current={here(h)}>{t}</Link>)}</nav>
        <Sound className="-mr-5 max-[860px]:hidden" />
        <Link href="/book" className="btn btn-lamp !min-h-[44px] !px-5 max-[860px]:ml-auto">Book<span className="max-[480px]:sr-only"> a stay</span></Link>
        <button type="button" className="-ml-5 -mr-2 grid size-11 place-items-center min-[861px]:hidden" aria-label="Open menu" onClick={() => menu.current?.showModal()}><svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M3 8c3-2.500 6-2.500 9 0s6 2.500 9 0M3 16c3-2.500 6-2.500 9 0s6 2.500 9 0" /></svg></button>
      </div>
      <dialog ref={menu} aria-label="Menu" className="m-0 h-dvh max-h-none w-full max-w-none bg-abyss p-5 text-cream" onClick={(e) => { if ((e.target as Element).closest("a")) menu.current?.close(); }}>
        <div className="flex items-center justify-between"><Logo /><div className="flex gap-2"><Sound /><button type="button" className="btn btn-line !min-h-[44px] !px-5" onClick={() => menu.current?.close()}>Close</button></div></div>
        <nav aria-label="Menu" className="mt-10 grid gap-1 font-serif text-[2.6rem] leading-tight">{[["/", "Home"], ...links, ["/book", "Book a stay"], ["/about", "How it was made"]].map(([h, t]) => <Link key={h} href={h} aria-current={here(h)} className="py-1.5">{t}</Link>)}</nav>
        <p className="mt-8 flex items-center gap-2.5"><TidePill /></p>
      </dialog>
    </header>
  );
}
