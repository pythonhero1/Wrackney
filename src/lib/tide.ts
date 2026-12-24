// Wrackney's tide is invented, but it behaves like a real one: a high every 12 hours 25 minutes,
// a little bigger around new and full moon. Every page, the sea and the booking form use these functions.
const PERIOD = 745, TAU = Math.PI * 2;
export const DAY = 1440;
/** The road is dry while the sea is below this height. */
export const ROAD = 0.6;

const stamp = (d: Date, m: number) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 6e4 + m;
/** Tide from -1 (low) to 1 (high) at `m` minutes past midnight on day `d`. */
export const tideAt = (d: Date, m: number) => {
  const t = stamp(d, m);
  return Math.cos((TAU * (t - 310)) / PERIOD) * (0.92 + 0.08 * Math.cos((TAU * t) / 21262));
};
/** Height of the sea in the 3D island's own units. */
export const seaAt = (d: Date, m: number) => 0.35 + 0.62 * tideAt(d, m);
export const isOpen = (d: Date, m: number) => seaAt(d, m) < ROAD;
export const isRising = (d: Date, m: number) => tideAt(d, m + 4) > tideAt(d, m);
/** Minutes past midnight when the road next opens or closes. Can run past 1440 into tomorrow. */
export function nextChange(d: Date, m: number) {
  const now = isOpen(d, m);
  let k = Math.floor(m / 5) * 5;
  while (isOpen(d, k) === now || k <= m) k += 5;
  return k;
}
/** Times the road is open between two times of day. */
export function crossings(d: Date, from = 360, to = 1320): [number, number][] {
  const out: [number, number][] = [];
  let start: number | null = null;
  for (let m = from; m <= to; m += 5) {
    const open = m < to && isOpen(d, m);
    if (open && start === null) start = m;
    if (!open && start !== null) { if (m - start >= 30) out.push([start, m]); start = null; }
  }
  return out;
}
/** High and low waters on a day, to the nearest five minutes. */
export function turns(d: Date) {
  const out: { at: number; high: boolean }[] = [];
  for (let m = 0; m < DAY; m += 5) {
    const a = tideAt(d, m - 5), b = tideAt(d, m), c = tideAt(d, m + 5);
    if ((b > a && b >= c) || (b < a && b <= c)) out.push({ at: m, high: b > a });
  }
  return out;
}
export const clockText = (m: number) => {
  m = ((Math.round(m) % DAY) + DAY) % DAY;
  const h = Math.floor(m / 60);
  return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};
export const crossingText = (d: Date) => crossings(d).map(([a, b]) => `${clockText(a)} to ${clockText(b)}`).join(", or ");
export const span = (min: number) => { const h = Math.floor(min / 60), m = Math.round(min % 60); return [h && `${h} hr`, (m || !h) && `${m} min`].filter(Boolean).join(" "); };

const ease = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** 1 in daylight, 0 at night. */
export const daylight = (m: number) => ease(335, 425, m) * (1 - ease(1120, 1215, m));
/** Strength of the low golden light just after sunrise and before sunset. */
export const golden = (m: number) => Math.max(ease(350, 405, m) * (1 - ease(405, 465, m)), ease(990, 1110, m) * (1 - ease(1150, 1215, m)));
