"use client";
import { useEffect, useState } from "react";
const TIDES = [8, 36, 62, 88];
/** Stands in for the live island: photographs of it for eight lamp positions and four heights of water. */
export function IslandPhoto({ lamp, cent }: { lamp: number; cent: number }) {
  const [pics, setPics] = useState<string[]>([]);
  const tide = TIDES.reduce((a, b) => (Math.abs(b - cent) < Math.abs(a - cent) ? b : a));
  useEffect(() => {
    let old = false; const i = new Image(), src = `/island/${innerWidth / innerHeight < 0.85 ? "t" : "w"}-${lamp}-${tide}.webp`;
    i.src = src; i.decode().then(() => { if (!old) setPics((p) => (p.at(-1) === src ? p : [...p.filter((q) => q !== src).slice(-1), src])); }, () => {});
    return () => { old = true; };
  }, [lamp, tide]);
  // eslint-disable-next-line @next/next/no-img-element
  return <div className="still z-[-19]!" data-of="island" aria-hidden="true">{pics.map((s) => <img key={s} src={s} alt="" className="arrive-slow" />)}</div>;
}
