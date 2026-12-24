// Takes the README and share pictures. Start the site on port 3300 first.
import { chromium } from "@playwright/test";
import sharp from "sharp";
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const stop = (k) => { const s = document.querySelectorAll("[data-step]")[k]; scrollTo(0, s.offsetTop + s.offsetHeight / 2 - innerHeight / 2); };
const set = (m) => { const e = document.querySelector("#tide-hour"); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(e, m); e.dispatchEvent(new Event("input", { bubbles: true })); };
async function shot(path, { w = 1280, h = 800, step, at, scroll, scale = 1, wait = 3500, bare } = {}) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale, reducedMotion: "reduce" });
  await p.goto(`http://localhost:3300${path}${path.includes("?") ? "&" : "?"}full`);
  await p.waitForSelector("[data-stage][data-live=true]", { timeout: 40000 });
  if (bare) await p.addStyleTag({ content: "header nav,header a[href='/book'],header button,main p,[aria-label='Tide clock']{visibility:hidden}.stage{bottom:0!important}" });
  if (step !== undefined) await p.evaluate(stop, step);
  if (scroll) await p.evaluate((s) => { const e = document.querySelector(s); scrollTo(0, e.getBoundingClientRect().top + scrollY - 100); }, scroll);
  await p.waitForTimeout(800);
  if (at !== undefined) await p.evaluate(set, at);
  await p.waitForTimeout(wait);
  const out = await p.screenshot(); await p.close(); return out;
}
const row = async (shots, w, h, file, q = 80) => { const g = 16; await sharp({ create: { width: shots.length * (w + g) - g, height: h, channels: 4, background: "#0000" } }).composite(shots.map((input, i) => ({ input, left: i * (w + g), top: 0 }))).webp({ quality: q }).toFile(`docs/${file}.webp`); console.log(file); };
const one = async (file, path, o) => { await sharp(await shot(path, o)).webp({ quality: 80 }).toFile(`docs/${file}.webp`); console.log(file); };
const part = process.argv[2];
if (part !== "b") {
  await row([await shot("/", { w: 760, h: 760 }), await shot("/", { w: 760, h: 760, step: 3 }), await shot("/", { w: 760, h: 760, step: 4 })], 760, 760, "home");
  await sharp(await shot("/", { w: 1200, h: 630, bare: true })).jpeg({ quality: 84 }).toFile("public/og.jpg"); console.log("og");
  await one("rooms", "/rooms");
}
if (part !== "a") {
  await one("room", "/rooms/pool"); await one("table", "/table", { scroll: ".plate-foam", at: 935 }); await one("book", "/book?arrive=2027-01-09&leave=2027-01-11&room=lamp");
  const m = { w: 390, h: 800 };
  await row([await shot("/", m), await shot("/", { ...m, step: 3 }), await shot("/rooms/loft", m), await shot("/book?arrive=2027-01-09&leave=2027-01-11&room=lamp", m)], 390, 800, "mobile");
}
await b.close();
