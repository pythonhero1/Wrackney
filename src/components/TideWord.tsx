"use client";
import { useClock } from "@/lib/clock";
import { tideAt } from "@/lib/tide";
/** The name in large letters, filled with water to the height of the tide. */
export function TideWord() {
  const { minute, day } = useClock(), top = 150 - (tideAt(day, minute) * 0.5 + 0.5) * 118;
  return (
    <svg viewBox="0 0 1000 235" aria-hidden="true" className="block h-auto w-full">
      <defs><clipPath id="word"><text x="500" y="178" textAnchor="middle" fontSize="202" letterSpacing="-6" style={{ fontFamily: "var(--font-serif)" }}>Wrackney</text></clipPath></defs>
      <g clipPath="url(#word)"><rect width="1000" height="235" fill="#ecdfc4" /><g className="wave" style={{ translate: `0 ${top}px` }}><path d={`M0 0${Array.from({ length: 7 }, () => "q50 -16 100 0t100 0").join("")}V300H0Z`} fill="#2d9a97" /></g></g>
    </svg>
  );
}
