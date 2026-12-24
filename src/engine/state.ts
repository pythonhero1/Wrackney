// One small shared state for the canvas behind every page. Pages say what they want, the engine eases towards it.
import { useSyncExternalStore } from "react";
export const LOW = -0.05, HIGH = 2.62;
export type SceneId = "home" | "causeway" | "pool" | "loft" | "lamp" | "island" | "table" | "road";
export type Frame = {
  /** Where the surface meets the right side of the window, in page pixels. */
  line: [number, number];
  lamps: [number, number, number][];
  /** Sea level for a point on the screen. */
  levelAt: (y: number) => number;
  /** Page position of a point in the scene. */
  put: (p: readonly number[]) => [number, number];
  dt: number;
  /** The scene this is, which is still the last one while the next loads. */
  id: SceneId;
};
export const want = { scene: "home" as SceneId, level: 0.62, lit: [1, 1, 1], window: 1, lampAngle: 3.1, at: [-0.7, 0.35] as [number, number], walk: 1, hand: 1, night: null as number | null, held: false };
export const eased = { level: LOW, lit: [0, 0, 0], window: 1, lampAngle: 3.1, at: [-0.7, 0.35] as [number, number], walk: 1, hand: 1, night: 0 };
export const mouse = { x: 0, y: 0 };
export const frames = new Set<(f: Frame) => void>();
export const status = { live: false, broken: false, touched: false, paused: false, photo: false, log: [] as string[] };
const subs = new Set<() => void>();
let version = 0;
export const changed = () => { version++; subs.forEach((f) => f()); };
const listen = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const sea = {
  set(v: number, byHand = true) { want.level = Math.min(HIGH, Math.max(LOW, v)); if (byHand) status.touched = true; changed(); },
  lamp(i: number, on: boolean) { want.lit = want.lit.map((v, k) => (k === i ? +on : v)); changed(); },
  window(on: boolean) { want.window = +on; changed(); },
  /** Start a scene. The level is kept once the visitor has moved the sea. */
  enter(scene: SceneId, o: { level?: number; lit?: number[]; force?: boolean } = {}) {
    want.scene = scene; want.lit = o.lit ?? [1, 1, 1]; want.window = 1; want.night = null; want.hand = 1; want.held = false;
    if (o.level !== undefined && (o.force || !status.touched)) want.level = o.level;
    changed();
  },
  swing(a: number) { want.lampAngle = a; },
  point(x: number, y: number) { want.at = [Math.max(-2.25, Math.min(2.25, x)), Math.max(-1.25, Math.min(1.25, y))]; },
  walkTo(k: number) { want.walk = Math.max(0, Math.min(4.99, k)); },
  /** The road page follows a real evening rather than the handle. */
  evening(night: number, hand: number) { want.night = night; want.hand = hand; },
  hold(on: boolean) { want.held = on; if (on) status.touched = true; },
};
const cent = () => Math.round(((want.level - LOW) / (HIGH - LOW)) * 100);
/** Sea level as a whole number from 0 to 100. */
export const useSea = () => useSyncExternalStore(listen, cent, () => 26);
export const useLamps = () => useSyncExternalStore(listen, () => want.lit.join(), () => "1,1,1").split(",").map(Number);
export const useWindow = () => useSyncExternalStore(listen, () => want.window, () => 1);
export const useScene = () => useSyncExternalStore(listen, () => want.scene, () => "home" as SceneId);
/** True when the live scene could not be shown and a photograph stands in for it. */
export const usePhoto = () => useSyncExternalStore(listen, () => status.photo, () => false);
export const useVersion = () => useSyncExternalStore(listen, () => version, () => 0);
export const fromCent = (n: number) => LOW + ((HIGH - LOW) * n) / 100;
