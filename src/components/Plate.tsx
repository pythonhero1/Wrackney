"use client";
import Image from "next/image";
import { menus } from "@/data/menu";
import { useClock } from "@/lib/clock";
import { tideAt } from "@/lib/tide";
/** Two dinners in one frame. The high-tide plate rises over the low-tide one like water. */
export function Plate({ sizes, priority }: { sizes: string; priority?: boolean }) {
  const { minute, day } = useClock(), l = tideAt(day, minute), k = Math.min(1, Math.max(0, l * 0.85 + 0.5));
  return (
    <div className="relative aspect-square overflow-hidden rounded-[28px] [container-type:size]" style={{ "--line": `calc(${(1 - k) * 108 - 6}cqh - 0px)` } as React.CSSProperties}>
      <Image src={menus.low.plate} alt={k < 0.5 ? menus.low.alt : ""} fill sizes={sizes} priority={priority} />
      <Image src={menus.high.plate} alt={k >= 0.5 ? menus.high.alt : ""} fill sizes={sizes} priority={priority} className="plate-high" />
      <span aria-hidden="true" className="plate-foam absolute inset-0" />
    </div>
  );
}
