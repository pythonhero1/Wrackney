"use client";
import { useEffect, useId, useRef, useState } from "react";
import { clock, now, useClock } from "@/lib/clock";
import { setSound } from "@/lib/sound";
import { clockText, DAY, daylight, isOpen, nextChange, ROAD, tideAt } from "@/lib/tide";

const W = 1000, H = 60, y = (l: number) => H * 0.5 - l * H * 0.36;
/** The tide clock. It follows you through the site and moves the sea on every page. */
export function Dock() {
  const { minute, playing, ready, day } = useClock(), [sound, setOn] = useState(false), id = useId(), knob = useRef<HTMLElement>(null);
  const open = isOpen(day, minute), next = nextChange(day, minute), road = y((ROAD - 0.35) / 0.62);
  let line = "";
  for (let m = 0; m <= DAY; m += 15) line += `${m ? "L" : "M"}${((m / DAY) * W).toFixed(1)} ${y(tideAt(day, m)).toFixed(1)}`;
  // Move the marker smoothly between the five-minute steps that React hears about.
  useEffect(() => {
    let raf = 0;
    const f = () => { const k = knob.current; if (k) { k.style.left = `${(now.minute / DAY) * 100}%`; k.style.top = `${(y(tideAt(now.day, now.minute)) / H) * 100}%`; k.style.background = daylight(now.minute) > 0.5 ? "#ffc917" : "#e8eef2"; } raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, []);
  const date = day.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  return (
    <section aria-label="Tide clock" className="fixed inset-x-0 bottom-0 z-30 h-[var(--dock)] border-t border-ink/15 bg-chalk text-ink">
      <div className="mx-auto grid h-full items-center gap-x-6 px-[max(3vw,16px)] min-[821px]:grid-cols-[minmax(270px,330px)_minmax(0,1fr)_auto] max-[820px]:grid-cols-[minmax(0,1fr)_auto] max-[820px]:content-center max-[820px]:gap-y-1.5" style={{ visibility: ready ? undefined : "hidden" }}>
        <p className="leading-tight"><b className="block font-serif text-[1.3rem] font-normal max-[820px]:text-[1.1rem]">{open ? "The road is open" : "The road is covered"}</b><span className="text-[15px] text-soft"><span className="max-[820px]:hidden">{date}, </span>{clockText(minute)}. <span className="whitespace-nowrap">{open ? "Covered at" : "Opens at"} {clockText(next)}</span></span></p>
        <div className="relative h-[60px] max-[820px]:order-last max-[820px]:col-span-2 max-[820px]:h-[38px]">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
            <defs><clipPath id={id}><path d={`${line}L${W} ${H}L0 ${H}Z`} /></clipPath><linearGradient id={`${id}n`}>{[0, 340, 420, 1110, 1215, 1440].map((m, i) => <stop key={m} offset={m / DAY} stopColor={i > 1 && i < 4 ? "#bfe0d9" : "#7fa9b0"} />)}</linearGradient></defs>
            <rect width={W} height={H} fill={`url(#${id}n)`} clipPath={`url(#${id})`} /><rect width={W} height={road} fill="#176f73" clipPath={`url(#${id})`} />
            <path d={line} fill="none" stroke="#0a3a47" strokeWidth="2.500" vectorEffect="non-scaling-stroke" /><path d={`M0 ${road}H${W}`} stroke="#0a3a47" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
          </svg>
          <input id="tide-hour" type="range" min={0} max={DAY - 5} step={5} value={minute} aria-label="Time of day" aria-valuetext={`${clockText(minute)}, the road is ${open ? "open" : "covered"}`} onChange={(e) => clock.pick(+e.target.value)} className="peer absolute inset-0 m-0 size-full cursor-grab opacity-0 active:cursor-grabbing" />
          <i ref={knob} className="pointer-events-none absolute -m-[13px] size-[26px] rounded-full border-[3px] border-ink peer-focus-visible:ring-4 peer-focus-visible:ring-yel" />
        </div>
        <div className="flex gap-2">
          <button type="button" aria-label={playing ? "Pause the tide" : "Play the tide"} onClick={playing ? clock.pause : clock.play} className="grid size-11 place-items-center rounded-full border-2 border-ink hover:bg-ink hover:text-white"><svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">{playing ? <path d="M6 4h4v16H6zM14 4h4v16h-4z" /> : <path d="M7 4l13 8-13 8z" />}</svg></button>
          <button type="button" aria-label="Sound of the sea" aria-pressed={sound} onClick={() => { setSound(!sound); setOn(!sound); }} className="grid size-11 place-items-center rounded-full border-2 border-ink hover:bg-ink hover:text-white aria-pressed:bg-yel aria-pressed:text-ink"><svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" aria-hidden="true">{sound ? <path d="M3 9c3-3 6-3 9 0s6 3 9 0M3 15c3-3 6-3 9 0s6 3 9 0" /> : <path d="M3 12h18" />}</svg></button>
        </div>
      </div>
    </section>
  );
}
