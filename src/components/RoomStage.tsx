"use client";
import { useEffect, useRef } from "react";
import type { Room } from "@/data/rooms";
import { now } from "@/lib/clock";
import { scene } from "@/lib/scene";
import { daylight } from "@/lib/tide";
/** The inside of a room. The window is cut out of the picture, so the live sea shows through it. */
export function RoomStage({ room }: { room: Room }) {
  const box = useRef<HTMLDivElement>(null), lean = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!, t0 = performance.now(), live = !!document.querySelector("[data-stage][data-live=true]");
    let raf = 0, here = false;
    // Wait until the camera has flown to this window, then pull back into the room.
    const f = (t: number) => {
      el.style.setProperty("--late", String(1 - daylight(now.minute)));
      if (!here && (scene.arrived === room.view || t - t0 > (live ? 6000 : 1200))) { here = true; el.dataset.in = "true"; }
      raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse" && lean.current) lean.current.style.translate = `${(0.5 - e.clientX / innerWidth) * 26}px ${(0.5 - e.clientY / innerHeight) * 14}px`; };
    addEventListener("pointermove", move, { passive: true });
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); };
  }, [room.view]);
  const [ox, oy] = room.focus.split(" ");
  const pic = (state: string, cls: string) => <picture><source media="(max-aspect-ratio: 9/10)" srcSet={`/rooms/${room.slug}-t-${state}.webp`} /><img src={`/rooms/${room.slug}-w-${state}.webp`} alt="" className={cls} /></picture>;
  return <div ref={box} className="room" aria-hidden="true" style={{ "--ox": ox, "--oy": oy, "--late": 0 } as React.CSSProperties}><div ref={lean} className="lean"><div className="set">{pic("day", "")}{pic("night", "late")}</div></div></div>;
}
