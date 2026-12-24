"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { mouse, status } from "@/engine/state";
/** One canvas behind every page. It never reloads, so lamps can go down in one room and come up in the next. */
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null), path = usePathname();
  useEffect(() => {
    let stop: (() => void) | undefined, gone = false;
    const go = () => import("@/engine/engine").then((m) => { if (!gone && canvas.current) stop = m.start(canvas.current); }).catch(() => { status.broken = true; document.querySelector("[data-stage]")?.setAttribute("data-still", "true"); });
    const wait = window.setTimeout(go, 60);
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = (e.clientY / innerHeight) * 2 - 1; } };
    addEventListener("pointermove", move, { passive: true });
    return () => { gone = true; clearTimeout(wait); removeEventListener("pointermove", move); stop?.(); };
  }, []);
  // Nothing is drawn while the page covers the scene.
  useEffect(() => {
    const f = () => { const c = document.querySelector(innerWidth < 1060 ? "[data-cover],[data-form]" : "[data-cover]"); status.paused = !!c && c.getBoundingClientRect().top <= 0; };
    f(); addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, [path]);
  return <div data-stage data-side={path === "/book" || undefined} className="stage" aria-hidden="true"><canvas ref={canvas} /></div>;
}
