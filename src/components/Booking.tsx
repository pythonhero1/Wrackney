"use client";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { rooms, roomBy } from "@/data/rooms";
import { check, extras, pickDay, pounds, quote, type Details, type Stay } from "@/lib/booking";
import { addDays, fromKey, longDate, startOfDay, toKey } from "@/lib/dates";
import { clockText, crossings, crossingText, seaAt } from "@/lib/tide";
import { useNow } from "@/lib/today";
import { fromCent, sea, type SceneId } from "@/engine/state";
import { Backdrop } from "./Backdrop";
import { Bar } from "./Bar";
import { Mark } from "./Logo";

function Calendar({ stay, onPick, today }: { stay: Stay; onPick: (d: Date) => void; today: Date }) {
  const start = stay.arrive ?? addDays(today, 1), [month, setMonth] = useState(() => new Date(start.getFullYear(), start.getMonth(), 1));
  const pad = (month.getDay() + 6) % 7, n = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate(), { arrive: a, leave: b } = stay;
  const step = (k: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + k, 1)), limit = new Date(today.getFullYear() + 1, today.getMonth(), 1);
  const arrow = "grid size-11 place-items-center rounded-full border-2 border-cream disabled:opacity-25 enabled:hover:bg-cream enabled:hover:text-ink";
  return (
    <div>
      <div className="mb-4 flex items-center justify-between"><button type="button" className={arrow} aria-label="Previous month" disabled={month <= today} onClick={() => step(-1)}><svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button><h3 aria-live="polite" className="text-[1.5rem]">{month.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</h3><button type="button" className={arrow} aria-label="Next month" disabled={month >= limit} onClick={() => step(1)}><svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button></div>
      <div aria-hidden="true" className="mb-1 grid grid-cols-7 gap-1 text-center text-[14px] text-dim">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span key={d}>{d}</span>)}</div>
      <div className="grid grid-cols-7 gap-1 min-[500px]:gap-1.5">
        {Array.from({ length: n }, (_, i) => {
          const d = addDays(month, i), end = +d === +(a ?? 0) || +d === +(b ?? 0), mid = !!a && !!b && d > a && d < b;
          return <button key={i} type="button" disabled={d <= today} aria-pressed={end} style={i ? undefined : { gridColumn: pad + 1 }} aria-label={`${longDate(d)}. Road open ${crossingText(d)}`} onClick={() => onPick(d)} className={`flex min-h-[54px] flex-col justify-between rounded-xl px-1.5 pb-2 pt-1.5 text-left font-semibold transition-colors disabled:bg-transparent disabled:opacity-35 min-[500px]:min-h-[66px] min-[500px]:px-2.5 ${end ? "bg-lamp text-ink" : mid ? "bg-[#5a3818]" : "bg-[#2a1810] enabled:hover:bg-[#472a1a]"}`}>{i + 1}<Bar day={d} className="h-2 w-full " /></button>;
        })}
      </div>
      <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-[15px] text-dim"><span className="flex items-center gap-2"><span className="h-2 w-6 rounded-full bg-[#f3d9a2]" />Road open</span><span className="flex items-center gap-2"><span className="h-2 w-6 rounded-full bg-[#1d7f80]" />Sea over the road</span><span>Each bar runs from 6 am to 10 pm</span></p>
    </div>
  );
}

function Ticket({ stay, name }: { stay: Stay; name: string }) {
  const q = quote(stay), id = useId();
  if (!stay.arrive || !stay.leave) return null;
  const best = crossings(stay.arrive).sort((x, y) => y[1] - y[0] - (x[1] - x[0]))[0];
  return (
    <article aria-labelledby={id} className="overflow-hidden rounded-[26px] bg-lamp text-ink">
      <div className="p-[clamp(22px,3vw,40px)]"><div className="flex items-center gap-3 font-serif text-[1.5rem]"><Mark />Wrackney</div><h2 id={id} tabIndex={-1} data-done className="mt-8 text-[clamp(2.2rem,5vw,4rem)] outline-none">The sea is expecting you</h2><p className="lead mt-3">{name}, cross on {longDate(stay.arrive)}, {crossingText(stay.arrive)}.</p><Bar day={stay.arrive} className="mt-6 h-5 ring-2 ring-ink" /><div className="mt-1.5 flex justify-between text-[15px] font-semibold"><span>6 am</span><span>10 pm</span></div></div>
      <dl className="grid gap-x-8 gap-y-4 border-t-[3px] border-dashed border-ink bg-cream p-[clamp(22px,3vw,40px)] min-[560px]:grid-cols-2">{[["Room", q.room?.name ?? ""], ["Nights", `${q.nights}`], ["Going home", `${longDate(stay.leave)}. Road open ${crossingText(stay.leave)}`], ["Longest crossing", best ? `${clockText(best[0])} to ${clockText(best[1])}` : ""], ["Total", pounds(q.total)], ["Reference", `WRK-${toKey(stay.arrive).slice(5).replace("-", "")}${(stay.room ?? "").slice(0, 2).toUpperCase()}`]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
      <p className="bg-cream px-[clamp(22px,3vw,40px)] pb-8">This is a demo. Nothing was booked, charged or sent.</p>
    </article>
  );
}

const shell = "cover beside bg-night px-[max(4vw,20px)] pb-24 pt-10 max-[1059px]:mt-[58svh] min-[1060px]:pt-[calc(var(--head)+3vh)]";
const title = <h1 className="huge mb-10 max-w-[8em]">Book around the sea</h1>;
/** Sits exactly where the form will be, so nothing moves when it arrives. */
export const Waiting = () => <div className={`${shell} min-h-[1600px]`}>{title}</div>;
export function Booking() {
  const now = useNow();
  return now ? <Form today={startOfDay(now)} /> : <><div className="beside contents"><Backdrop scene="home" level={45} /></div><Waiting /></>;
}
function Form({ today }: { today: Date }) {
  const q0 = useSearchParams(), form = useRef<HTMLFormElement>(null), [done, setDone] = useState(false), [who, setWho] = useState<Details>({ name: "", email: "" }), [bad, setBad] = useState<Record<string, string | undefined>>({});
  const [stay, setStay] = useState<Stay>(() => {
    const a = fromKey(q0.get("arrive")), b = fromKey(q0.get("leave")), arrive = a && a > today ? a : null, leave = arrive && b && b > arrive ? b : null;
    return { arrive, leave, room: roomBy(q0.get("room"))?.slug ?? null, guests: 2, extras: [] };
  });
  const q = quote(stay), room = roomBy(stay.room);
  // Keep the choices in the address, so a half-made booking can be shared or reloaded.
  useEffect(() => { const u = new URLSearchParams(); if (stay.arrive) u.set("arrive", toKey(stay.arrive)); if (stay.leave) u.set("leave", toKey(stay.leave)); if (stay.room) u.set("room", stay.room); history.replaceState(history.state, "", u.size ? `?${u}` : location.pathname); }, [stay]);
  useEffect(() => { if (done) { document.querySelector<HTMLElement>("[data-done]")?.focus({ preventScroll: true }); scrollTo({ top: 0 }); } }, [done]);
  const pick = (d: Date) => { const s = pickDay(stay, d); setStay({ ...stay, ...s }); setBad({ ...bad, dates: undefined }); };
  // The window beside the form shows the sea on the evening you arrive.
  const arrive = stay.arrive ? +stay.arrive : 0;
  const tide = arrive ? Math.round(Math.min(1, Math.max(0, (seaAt(new Date(arrive), 1080) + 0.27) / 1.24)) * 100) : 45;
  useEffect(() => { sea.set(fromCent(tide), false); }, [tide]);
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string | undefined> = { ...(stay.arrive && stay.leave ? {} : { dates: stay.arrive ? "Pick the day you leave" : "Pick the day you arrive and the day you leave" }), ...(room ? {} : { room: "Choose a room" }), ...check(who) };
    setBad(errors);
    const first = Object.keys(errors)[0];
    if (first) form.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus(); else setDone(true);
  };
  const scene = (stay.room ?? "home") as SceneId;
  const view = <><div className="beside contents"><Backdrop scene={scene} level={tide} force /></div><p className="pointer-events-none absolute right-[max(3.2vw,20px)] z-[2] max-w-[17em] text-right font-semibold [text-shadow:0_1px_14px_#000,0_0_4px_#000] max-[1059px]:top-[calc(58svh-4.5rem)] min-[1060px]:fixed min-[1060px]:bottom-[max(3.6vh,24px)]">{stay.arrive ? `The sea at 6 pm on ${longDate(stay.arrive)}` : room ? room.name : "Pick a day to see your tide"}</p></>;
  if (done) return <>{view}<div data-form className={shell}><Ticket stay={stay} name={who.name.trim().split(" ")[0]} /><button type="button" className="btn btn-line mt-6" onClick={() => setDone(false)}>Change something</button></div></>;
  const err = (k: string) => bad[k] && <p id={`${k}-err`} className="mt-2 font-semibold text-[#ff9d86]">{bad[k]}</p>;
  const h = "mb-5 text-[clamp(1.6rem,2.4vw,2.1rem)]";
  return (
    <>{view}<div data-form className={shell}>{title}
    <form ref={form} noValidate onSubmit={send} className="mx-auto max-w-[860px]">
      <div className="grid gap-14">
        <section aria-labelledby="b1"><h2 id="b1" tabIndex={-1} data-field="dates" className={h}>When will you cross?</h2><Calendar stay={stay} onPick={pick} today={today} />{err("dates")}</section>
        <fieldset><legend className={`font-serif ${h}`}>Which window?</legend><div className="grid gap-3 min-[560px]:grid-cols-2">{rooms.map((r, i) => <label key={r.slug} className="relative flex cursor-pointer items-center gap-4 overflow-hidden rounded-2xl border-2 border-cream/25 p-3 transition-colors hover:border-cream has-checked:border-lamp has-checked:bg-lamp has-checked:text-ink has-focus-visible:ring-4 has-focus-visible:ring-white"><input type="radio" name="room" value={r.slug} data-field={i ? undefined : "room"} checked={stay.room === r.slug} aria-describedby={bad.room ? "room-err" : undefined} onChange={() => { setStay({ ...stay, room: r.slug }); setBad({ ...bad, room: undefined }); }} className="sr-only" /><Image src={`/posters/${r.slug}-w.webp`} alt="" width={96} height={72} sizes="96px" className="h-[72px] w-24 rounded-xl object-cover" /><span><b className="block font-serif text-[1.15rem] font-normal leading-tight">{r.name}</b>{pounds(r.price)} a night</span></label>)}</div>{err("room")}</fieldset>
        <fieldset><legend className={`font-serif ${h}`}>Anything else?</legend><div className="mb-5 flex items-center gap-4"><span id="guests" className="font-semibold">Guests</span><div role="group" aria-labelledby="guests" className="flex gap-2">{[1, 2, 3].map((n) => <button key={n} type="button" aria-pressed={stay.guests === n} disabled={n > (room?.sleeps ?? 3)} onClick={() => setStay({ ...stay, guests: n })} className="size-11 rounded-full border-2 border-cream font-semibold disabled:opacity-30 aria-pressed:border-lamp aria-pressed:bg-lamp aria-pressed:text-ink">{n}</button>)}</div></div>
          <div className="grid gap-3">{extras.map((e) => <label key={e.id} className="flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-cream/25 px-4 py-3.5 transition-colors hover:border-cream has-checked:border-lamp has-checked:bg-[#3a210b]"><input type="checkbox" checked={stay.extras.includes(e.id)} onChange={(x) => setStay({ ...stay, extras: x.target.checked ? [...stay.extras, e.id] : stay.extras.filter((y) => y !== e.id) })} className="size-6 shrink-0 accent-lamp" /><span className="mr-auto"><b className="font-semibold">{e.name}</b><span className="block text-[16px] text-dim">{e.note}</span></span><span className="font-semibold">£{e.price}</span></label>)}</div></fieldset>
        <section aria-labelledby="b4"><h2 id="b4" className={h}>Who shall we look out for?</h2><p className="mb-5 max-w-[34em]">This is a demo. Made-up details are fine, and nothing leaves this page.</p><div className="grid gap-5 min-[560px]:grid-cols-2">{([["name", "Your name", "text"], ["email", "Email", "email"]] as const).map(([k, l, t]) => <div key={k}><label htmlFor={k} className="mb-1.5 block font-semibold">{l}</label><input id={k} data-field={k} type={t} autoComplete="off" value={who[k]} aria-invalid={!!bad[k]} aria-describedby={bad[k] ? `${k}-err` : undefined} onChange={(e) => { setWho({ ...who, [k]: e.target.value }); setBad({ ...bad, [k]: undefined }); }} className="field" />{err(k)}</div>)}</div></section>
      </div>
      <aside aria-label="Your stay" className="mt-14 rounded-[22px] bg-bark p-[clamp(22px,2.6vw,38px)]">
        <h2 className="text-[1.7rem]">Your stay</h2>
        <div aria-live="polite" className="mt-4 grid gap-4">
          {stay.arrive ? <div><p className="text-dim">Arriving {longDate(stay.arrive)}. Cross</p><p className="font-serif text-[1.25rem] leading-snug">{crossingText(stay.arrive)}</p></div> : <p>Pick a day and we&rsquo;ll tell you when the road is dry.</p>}
          {stay.arrive && (stay.leave ? <div><p className="text-dim">Leaving {longDate(stay.leave)}. Cross</p><p className="font-serif text-[1.25rem] leading-snug">{crossingText(stay.leave)}</p></div> : <p>Now pick the day you leave.</p>)}
          {q.lines.length > 0 && <dl className="border-t border-cream/25 pt-4">{q.lines.map((l) => <div key={l.label} className="flex justify-between gap-4 py-1"><dt>{l.label}</dt><dd className="font-semibold">{pounds(l.amount)}</dd></div>)}<div className="mt-2 flex items-baseline justify-between border-t border-cream/25 pt-3"><dt className="font-semibold">Total</dt><dd className="font-serif text-[1.9rem]">{pounds(q.total)}</dd></div></dl>}
        </div>
        <button type="submit" className="btn btn-lamp mt-6 w-full">Place demo booking</button>
      </aside>
    </form></div></>
  );
}
