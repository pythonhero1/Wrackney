"use client";
import { useState } from "react";
import { setSound } from "@/lib/sound";
export function Sound({ className = "" }: { className?: string }) {
  const [on, setOn] = useState(false);
  return <button type="button" aria-pressed={on} aria-label="Sound of the sea" className={`grid size-11 place-items-center rounded-full ${className}`} onClick={() => { setSound(!on); setOn(!on); }}><svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 10v4h3l5 4V6L7 10z" />{on ? <path d="M15.500 9.500a4 4 0 0 1 0 5M18 7a8 8 0 0 1 0 10" /> : <path d="M16 10l4 4M20 10l-4 4" />}</svg></button>;
}
