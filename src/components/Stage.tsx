"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { changed, mouse, status } from "@/engine/state";
const NOTE = "wrackney-lite";
const read = () => { try { return Number(localStorage.getItem(NOTE)) || 0; } catch { return 0; } };
const keep = (n: number) => { try { localStorage.setItem(NOTE, String(n)); } catch {} };
/** One canvas behind every page. It never reloads, so lamps can go down in one room and come up in the next. */
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null), path = usePathname(), [run, setRun] = useState(0), crashes = useRef(0), dead = useRef(false);
  // If the graphics card gives up, start again on a new canvas with smaller pictures. The photograph covers the gap.
  useEffect(() => {
    let stop: (() => void) | undefined, gone = false, again = 0;
    const crashed = () => { crashes.current++; keep(Math.min(2, read() + 1)); if (crashes.current < 4) again = window.setTimeout(() => setRun((n) => n + 1), 500); else dead.current = true; };
    const go = () => import("@/engine/engine").then((m) => { if (!gone && canvas.current) stop = m.start(canvas.current, read(), crashed); }).catch((e: unknown) => { status.log.push(String(e)); status.broken = true; status.photo = true; changed(); document.querySelector("[data-stage]")?.setAttribute("data-still", "true"); });
    const wait = window.setTimeout(go, 60);
    return () => { gone = true; clearTimeout(wait); clearTimeout(again); stop?.(); };
  }, [run]);
  useEffect(() => {
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = (e.clientY / innerHeight) * 2 - 1; } };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);
  // A new page is worth one more try.
  useEffect(() => { if (dead.current) { dead.current = false; crashes.current = 3; setRun((n) => n + 1); } }, [path]);
  // Nothing is drawn while the page covers the scene.
  useEffect(() => {
    const f = () => { const c = document.querySelector(innerWidth < 1060 ? "[data-cover],[data-form]" : "[data-cover]"); status.paused = !!c && c.getBoundingClientRect().top <= 0; };
    f(); addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, [path]);
  return <><div data-stage data-side={path === "/book" || undefined} className="stage" aria-hidden="true"><canvas key={run} ref={canvas} /></div><Report /></>;
}
/** Add ?check to any address to see what the graphics card said. */
function Report() {
  const [text, setText] = useState("");
  useEffect(() => { if (!new URLSearchParams(location.search).has("check")) return; const t = window.setInterval(() => setText([`${innerWidth}x${innerHeight} at ${devicePixelRatio}, ${status.live ? "live" : "not live"}, ${status.photo ? "photograph" : "scene"}`, ...status.log].join("\n")), 500); return () => clearInterval(t); }, []);
  return text && <pre className="fixed left-3 top-24 z-50 max-w-[90vw] whitespace-pre-wrap rounded-lg bg-cream p-4 text-[14px] text-ink">{text}</pre>;
}
