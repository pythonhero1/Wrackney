"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { scene, type Point } from "@/lib/scene";
export type Pin = { label: string; at: Point; href: string };
/** Links attached to real places on the 3D island. They stay put while the camera moves. */
export function Pins({ items, label }: { items: Pin[]; label: string }) {
  const box = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const els = [...box.current!.children] as HTMLElement[];
    els.forEach((el, i) => scene.pins.set(el, items[i].at));
    return () => els.forEach((el) => scene.pins.delete(el));
  }, [items]);
  return <ul ref={box} aria-label={label} className="absolute inset-x-0 top-0 h-[calc(100svh-var(--dock))] overflow-clip">{items.map((p) => <li key={p.href} className="pin"><Link href={p.href}><b>{p.label}</b><i /></Link></li>)}</ul>;
}
