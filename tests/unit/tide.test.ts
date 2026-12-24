import { describe, expect, it } from "vitest";
import { check, pickDay, quote, type Stay } from "@/lib/booking";
import { addDays, fromKey, nightsBetween, toKey } from "@/lib/dates";
import { clockText, crossings, DAY, isOpen, nextChange, seaAt, turns } from "@/lib/tide";
const day = new Date(2027, 2, 27); // the night the clocks change in the UK
const year = Array.from({ length: 365 }, (_, i) => addDays(day, i));
describe("the tide", () => {
  it("joins up at midnight, every day of the year", () => { for (const d of year) expect(Math.abs(seaAt(d, DAY) - seaAt(addDays(d, 1), 0))).toBeLessThan(1e-9); });
  it("covers the road once or twice a day, for four to five and a half hours", () => {
    for (const d of year) {
      const highs = turns(d).filter((t) => t.high);
      expect(highs.length).toBeGreaterThanOrEqual(1);
      for (const h of highs) { expect(isOpen(d, h.at)).toBe(false); const back = nextChange(d, h.at); expect(back - h.at).toBeGreaterThan(110); expect(back - h.at).toBeLessThan(170); }
    }
  });
  it("gives every arrival day a crossing between 6 am and 10 pm", () => { for (const d of year) { const c = crossings(d); expect(c.length).toBeGreaterThan(0); expect(Math.max(...c.map(([a, b]) => b - a))).toBeGreaterThan(180); for (const [a, b] of c) { expect(isOpen(d, a)).toBe(true); expect(isOpen(d, b - 5)).toBe(true); } } });
  it("writes times the way people say them", () => { expect([0, 720, 755, 1439, 1500].map(clockText)).toEqual(["12:00 am", "12:00 pm", "12:35 pm", "11:59 pm", "1:00 am"]); });
});
describe("booking", () => {
  const stay: Stay = { arrive: day, leave: addDays(day, 3), room: "pool", guests: 2, extras: ["walk", "boat"] };
  it("counts nights across the clock change", () => { expect(nightsBetween(day, addDays(day, 1))).toBe(1); expect(nightsBetween(day, addDays(day, 3))).toBe(3); });
  it("adds up the stay", () => { expect(quote(stay).total).toBe(3 * 310 + 2 * 18 + 30); });
  it("costs nothing until there are dates and a room", () => { expect(quote({ ...stay, leave: null }).total).toBe(0); expect(quote({ ...stay, room: null }).total).toBe(0); });
  it("starts again when an earlier or a third day is picked", () => { expect(pickDay({ arrive: day, leave: null }, addDays(day, -1))).toEqual({ arrive: addDays(day, -1), leave: null }); expect(pickDay(stay, addDays(day, 9)).leave).toBeNull(); expect(pickDay({ arrive: day, leave: null }, addDays(day, 2)).leave).toEqual(addDays(day, 2)); });
  it("asks for a name and a real-looking email", () => { expect(Object.keys(check({ name: " ", email: "a@b" }))).toEqual(["name", "email"]); expect(check({ name: "Ada", email: "ada@example.com" })).toEqual({}); });
  it("ignores dates that don't exist", () => { expect(fromKey("2027-02-30")).toBeNull(); expect(fromKey("soon")).toBeNull(); expect(toKey(fromKey("2027-03-01")!)).toBe("2027-03-01"); });
});
