"use client";
import { menus } from "@/data/menu";
import { clock, useClock } from "@/lib/clock";
import { clockText, isOpen, tideAt, turns } from "@/lib/tide";
import { Plate } from "./Plate";
import { nearTide } from "./Scene";
/** Tonight's menu, chosen by the tide clock. */
export function Menus() {
  const { minute, today, day } = useClock(), which = tideAt(day, minute) * 0.85 + 0.5 < 0.5 ? "low" : "high", m = menus[which];
  const supper = isOpen(today, 1170) ? "low" : "high", high = turns(today).filter((t) => t.high);
  return (
    <section className="wrap grid items-start gap-12 py-[clamp(56px,7vw,104px)] min-[940px]:grid-cols-[1.15fr_1fr]">
      <div className="min-[940px]:sticky min-[940px]:top-[calc(var(--head)+20px)]"><Plate sizes="(min-width: 940px) 50vw, 94vw" priority /></div>
      <div>
        <div role="group" aria-label="Choose a tide" className="mb-8 inline-flex rounded-full bg-sand p-1.5">{(["low", "high"] as const).map((k) => <button key={k} type="button" aria-pressed={which === k} onClick={() => clock.tell(nearTide(k === "high", minute))} className="min-h-[44px] rounded-full px-5 font-semibold transition-colors aria-pressed:bg-ink aria-pressed:text-white">{k === "low" ? "Low tide" : "High tide"}</button>)}</div>
        <div aria-live="polite"><h2 className="title">{m.title}</h2><p className="lead mt-4 max-w-[28em]">{m.why}</p></div>
        <ol className="mt-8">{m.dishes.map((d) => <li key={d.name} className="border-t border-ink/25 py-5"><h3 className="text-[1.45rem]">{d.name}</h3><p className="mt-1 text-soft">{d.note}</p></li>)}</ol>
        <p className="border-t border-ink/25 pt-5 font-semibold">£42 for four courses. Supper is at 7:30 pm. Tonight it is the {supper}-tide menu{high.length ? `, with high water at ${high.map((t) => clockText(t.at)).join(" and ")}` : ""}.</p>
      </div>
    </section>
  );
}
