import { useEffect, type RefObject } from "react";
/** How far a tall section has been scrolled through while its inside stays put, from 0 to 1. */
export function useThrough(ref: RefObject<HTMLElement | null>, run: (p: number, el: HTMLElement) => void) {
  useEffect(() => {
    let raf = 0;
    const f = () => { raf = 0; const el = ref.current; if (!el) return; const r = el.getBoundingClientRect(), far = r.height - innerHeight; if (r.top < innerHeight && r.bottom > 0) run(far > 0 ? Math.min(1, Math.max(0, -r.top / far)) : 0, el); };
    const ask = () => { raf ||= requestAnimationFrame(f); };
    f(); addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", ask); removeEventListener("resize", ask); };
  }, [ref, run]);
}
export const smooth = (a: number, b: number, v: number) => { const x = Math.min(1, Math.max(0, (v - a) / (b - a))); return x * x * (3 - 2 * x); };
