"use client";
import Image from "next/image";
import { useRef } from "react";
/** A dark picture with a lit copy underneath, shown where the pointer is. */
export function LampPicture({ dark, lit, alt, className = "" }: { dark: string; lit: string; alt: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className={`lamp-pic ${className}`} onPointerMove={(e) => { const r = ref.current!.getBoundingClientRect(); ref.current!.style.setProperty("--x", `${((e.clientX - r.left) / r.width) * 100}%`); ref.current!.style.setProperty("--y", `${((e.clientY - r.top) / r.height) * 100}%`); }}>
      <Image src={dark} alt={alt} fill sizes="(max-width: 760px) 340vw, 100vw" className="object-cover object-[71%_50%]" /><Image src={lit} alt="" fill sizes="(max-width: 760px) 340vw, 100vw" className="lit object-cover object-[71%_50%]" />
    </div>
  );
}
