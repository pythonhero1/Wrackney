// Photographs the island for every lamp position and four tides, for browsers that can't show it live. Start the site on port 3300 first.
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import sharp from "sharp";
mkdirSync("public/island", { recursive: true });
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
await Promise.all([["w", 1600, 900, [0, 1, 2, 3]], ["w", 1600, 900, [4, 5, 6, 7]], ["t", 780, 1300, [0, 1, 2, 3, 4, 5, 6, 7]]].map(async ([shape, width, height, lamps]) => {
  const p = await b.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
  await p.goto("http://localhost:3300/island?full"); await p.waitForSelector('[data-stage][data-live][data-scene="island"]', { timeout: 60000 });
  await p.addStyleTag({ content: "body>:not(.stage){visibility:hidden!important}.still{display:none}.stage canvas{transition:none!important}" }); await p.waitForTimeout(1500);
  for (const lamp of lamps) for (const tide of [8, 36, 62, 88]) {
    await p.evaluate(([lamp, tide]) => {
      const el = document.querySelector("[data-scene-area]"), r = el.getBoundingClientRect(), a = (lamp / 8) * Math.PI * 2, s = el.querySelector("input[type=range]");
      el.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, pointerType: "mouse", clientX: r.left + r.width / 2 + Math.cos(a) * 300, clientY: r.top + r.height * 0.52 - (Math.sin(a) * 300) / 1.6 }));
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(s, tide); s.dispatchEvent(new Event("input", { bubbles: true }));
      return new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(ok))));
    }, [lamp, tide]);
    await p.waitForTimeout(150);
    await sharp(await p.screenshot()).webp({ quality: 66 }).toFile(`public/island/${shape}-${lamp}-${tide}.webp`);
  }
  await p.close();
}));
await b.close();
