"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { clock } from "@/lib/clock";
import { firstView } from "@/lib/routes";
import { scene } from "@/lib/scene";

/** The island. It lives in the layout, so it keeps going while pages change on top of it. */
export function Stage() {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), view = firstView(usePathname());
  const [poster] = useState(view);

  useEffect(() => {
    clock.start();
    let stop = () => {}, gone = false;
    const begin = async () => {
      try {
        const { World } = await import("@/lib/world");
        if (gone || !canvas.current) return;
        const w = new World(canvas.current);
        w.onReady = () => box.current?.setAttribute("data-live", "true");
        const hint = (e: Event) => { const a = (e.target as Element).closest?.("a[href^='/']"); if (a) w.warm(firstView(new URL((a as HTMLAnchorElement).href).pathname)); };
        document.addEventListener("pointerover", hint, { passive: true }); document.addEventListener("focusin", hint);
        stop = () => { document.removeEventListener("pointerover", hint); document.removeEventListener("focusin", hint); w.destroy(); };
      } catch (e) { console.warn("The island stays a still picture on this device:", e); }
    };
    // Words and the still picture come first; the engine follows when the browser is free.
    const idle = "requestIdleCallback" in window ? requestIdleCallback(begin, { timeout: 1200 }) : setTimeout(begin, 200);
    const cover = () => { const c = document.querySelector("[data-cover]"), hid = !!c && c.getBoundingClientRect().top <= 0; if (scene.covered !== hid) { scene.covered = hid; box.current?.setAttribute("data-covered", String(hid)); } };
    addEventListener("scroll", cover, { passive: true }); addEventListener("resize", cover); const t = setInterval(cover, 600);
    return () => { gone = true; stop(); if ("cancelIdleCallback" in window) cancelIdleCallback(idle as number); else clearTimeout(idle as number); removeEventListener("scroll", cover); removeEventListener("resize", cover); clearInterval(t); };
  }, []);

  return (
    <div ref={box} className="stage" data-stage>
      <picture>
        <source media="(max-aspect-ratio: 9/10)" srcSet={`/posters/${poster}-t.webp`} />
        <img src={`/posters/${poster}-w.webp`} alt="" fetchPriority="high" />
      </picture>
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
