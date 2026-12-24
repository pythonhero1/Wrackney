"use client";
// The time of day shown on the island. The tide, the light and the text all follow it.
import { useSyncExternalStore } from "react";
import { addDays, startOfDay } from "@/lib/dates";
import { DAY, nextChange, turns } from "@/lib/tide";

/** `today` is the real date. `day` is the one shown on the island. */
type Clock = { minute: number; playing: boolean; ready: boolean; today: Date; day: Date };
const first = new Date(2026, 5, 12);
const server: Clock = { minute: 465, playing: false, ready: false, today: first, day: first };
let state = server;
/** Exact time, read by the 3D scene on every frame. React only hears about whole five-minute steps. */
export const now = { minute: 465, day: first };
let story: number | null = null, raf = 0, last = 0, began = 0;
const subs = new Set<() => void>();
const emit = () => {
  const minute = Math.floor(now.minute / 5) * 5;
  if (minute === state.minute && now.day === state.day) return;
  state = { ...state, minute, day: now.day };
  subs.forEach((f) => f());
};
const set = (s: Partial<Clock>) => { state = { ...state, ...s }; subs.forEach((f) => f()); };
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function frame(t: number) {
  const dt = Math.min(0.05, (t - last) / 1000);
  last = t;
  if (state.playing) now.minute = (now.minute + dt * 14) % DAY;
  else if (story !== null) {
    let d = (story - now.minute + DAY) % DAY;
    if (d > DAY * 0.6) d -= DAY; // go back rather than nearly all the way round
    if (Math.abs(d) < 1) { now.minute = story; story = null; }
    else now.minute = (now.minute + Math.sign(d) * Math.min(Math.abs(d), Math.max(20, Math.abs(d) * 1.6) * dt * 1.4) + DAY) % DAY;
  }
  emit();
  raf = state.playing || story !== null ? requestAnimationFrame(frame) : 0;
}
const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

export const clock = {
  /** Starts on the next day with high water near sunset: low at noon, the road covered at dusk. */
  start() {
    if (state.ready) return;
    const today = startOfDay(), gap = (d: Date) => Math.min(...turns(d).filter((t) => t.high).map((t) => Math.abs(t.at - 1080)));
    now.day = Array.from({ length: 16 }, (_, i) => addDays(today, i)).reduce((a, b) => (gap(b) < gap(a) ? b : a));
    now.minute = nextChange(now.day, 400) - 25; // the road is just about to appear
    began = performance.now();
    set({ ready: true, today, day: now.day, minute: Math.floor(now.minute / 5) * 5 });
    if (!calm()) clock.play();
  },
  play() { story = null; set({ playing: true }); run(); },
  pause() { set({ playing: false }); },
  /** The visitor picks a time. */
  pick(m: number) { story = null; now.minute = ((m % DAY) + DAY) % DAY; set({ playing: false }); emit(); },
  /** A page or chapter moves the day along to suit what it shows. */
  tell(m: number) {
    if (calm() || performance.now() - began < 1200) { now.minute = m; // a first visit opens at the right hour
      set({ playing: false }); emit(); return; }
    story = m; set({ playing: false }); run();
  },
  /** Show another date. */
  show(d: Date) { now.day = d; emit(); },
  real() { const d = new Date(); clock.show(startOfDay(d)); clock.tell(d.getHours() * 60 + d.getMinutes()); },
};
export const useClock = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state, () => server);
