"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
const links = [["/rooms", "Rooms"], ["/island", "The island"], ["/table", "Table"], ["/getting-here", "Getting here"]] as const;
export function Header() {
  const path = usePathname(), [solid, setSolid] = useState(false), menu = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const f = () => { const c = document.querySelector("[data-cover],[data-solid]"); setSolid(!!c && c.getBoundingClientRect().top < 70);
      // Cards that float over the island fade before they reach the header.
      document.querySelectorAll<HTMLElement>("[data-float]").forEach((e) => { e.style.opacity = String(Math.min(1, Math.max(0, (e.getBoundingClientRect().top - 40) / 70))); }); };
    f(); addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, [path]);
  useEffect(() => menu.current?.close(), [path]);
  const here = (h: string) => (path === h ? "page" : undefined);
  return (
    <header className="head fixed inset-x-0 top-0 z-40" data-clear={!solid}>
      <div className="wrap flex h-[var(--head)] items-center gap-8 !max-w-none">
        <Link href="/" aria-label="Wrackney home" className="mr-auto">{<Logo />}</Link>
        <nav aria-label="Main" className="hidden gap-8 font-medium min-[821px]:flex">{links.map(([h, t]) => <Link key={h} href={h} aria-current={here(h)}>{t}</Link>)}</nav>
        <Link href="/book" className="btn btn-yel !min-h-[44px] !px-5 max-[380px]:!px-4"><span>Book<span className="max-[480px]:sr-only"> a stay</span></span></Link>
        <button type="button" className="-mr-2 grid size-11 place-items-center min-[821px]:hidden" aria-label="Open menu" onClick={() => menu.current?.showModal()}><svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M3 8c3-2.500 6-2.500 9 0s6 2.500 9 0M3 16c3-2.500 6-2.500 9 0s6 2.500 9 0" /></svg></button>
      </div>
      <dialog ref={menu} aria-label="Menu" className="m-0 h-dvh max-h-none w-full max-w-none bg-chalk p-5 text-ink" onClick={(e) => { if ((e.target as Element).closest("a")) menu.current?.close(); }}>
        <div className="flex items-center justify-between"><Logo /><button type="button" className="btn btn-line !min-h-[44px] !px-5" onClick={() => menu.current?.close()}>Close</button></div>
        <nav aria-label="Menu" className="mt-10 grid gap-1 font-serif text-[2.4rem] leading-tight">{[["/", "Home"], ...links, ["/book", "Book a stay"], ["/about", "How it was made"]].map(([h, t]) => <Link key={h} href={h} aria-current={here(h)} className="py-1.5">{t}</Link>)}</nav>
      </dialog>
    </header>
  );
}
