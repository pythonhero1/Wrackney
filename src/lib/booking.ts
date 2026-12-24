import { roomBy, type Room } from "@/data/rooms";
import { nightsBetween } from "@/lib/dates";
export const extras = [
  { id: "walk", name: "A guided walk on the sea bed", note: "Per person, at the lowest tide of your stay", price: 18, per: "person" },
  { id: "boat", name: "The boat, if you miss the road", note: "We row out and fetch you", price: 30, per: "stay" },
  { id: "hamper", name: "Supper hamper", note: "Waiting in your room when you arrive", price: 45, per: "stay" },
] as const;
export type ExtraId = (typeof extras)[number]["id"];
export type Stay = { arrive: Date | null; leave: Date | null; room: string | null; guests: number; extras: ExtraId[] };
export type Line = { label: string; amount: number };
export function quote(s: Stay): { nights: number; room?: Room; lines: Line[]; total: number } {
  const room = roomBy(s.room), nights = s.arrive && s.leave ? Math.max(0, nightsBetween(s.arrive, s.leave)) : 0, lines: Line[] = [];
  if (room && nights) {
    lines.push({ label: `${room.name}, ${nights} ${nights === 1 ? "night" : "nights"}`, amount: room.price * nights });
    for (const e of extras) if (s.extras.includes(e.id)) lines.push({ label: e.name, amount: e.per === "stay" ? e.price : e.price * s.guests });
  }
  return { nights, room, lines, total: lines.reduce((n, l) => n + l.amount, 0) };
}
export type Details = { name: string; email: string };
export function check(d: Details): Partial<Record<keyof Details, string>> {
  const out: Partial<Record<keyof Details, string>> = {};
  if (d.name.trim().length < 2) out.name = "Enter a name for the booking";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) out.email = "Enter an email address, like name@example.com";
  return out;
}
export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
/** What happens when a day is picked: the first pick is arrival, the next later day is leaving. */
export function pickDay(s: Pick<Stay, "arrive" | "leave">, d: Date): Pick<Stay, "arrive" | "leave"> {
  if (s.arrive && !s.leave && d > s.arrive) return { arrive: s.arrive, leave: d };
  return { arrive: d, leave: null };
}
