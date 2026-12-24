// Takes the README and share pictures. Start the site on port 3300 first.
import { chromium } from "@playwright/test";
import sharp from "sharp";
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const slide = ([sel, v]) => { const e = document.querySelector(sel); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(e, v); e.dispatchEvent(new Event("input", { bubbles: true })); };
async function shot(path, { w = 1280, h = 800, scale = 1, sea, dial, click = [], bare } = {}) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale, reducedMotion: "reduce" });
  await p.goto(`http://localhost:3300${path}${path.includes("?") ? "&" : "?"}full`);
  await p.waitForSelector("[data-stage][data-live]", { timeout: 60000 });
  if (sea !== undefined) await p.evaluate(slide, [".tide-range", sea]);
  if (dial !== undefined) await p.evaluate(slide, [".dial input", dial]);
  for (const name of click) await p.getByRole("button", { name, exact: true }).first().evaluate((e) => e.click());
  await p.addStyleTag({ content: `.pull span{opacity:0!important}${bare ? "header,.foot,.pull{visibility:hidden}" : ""}` });
  await p.waitForTimeout(3500);
  const out = await p.screenshot(); await p.close(); return out;
}
const row = async (shots, w, h, file) => { const g = 16; await sharp({ create: { width: shots.length * (w + g) - g, height: h, channels: 4, background: "#0000" } }).composite(shots.map((input, i) => ({ input, left: i * (w + g), top: 0 }))).webp({ quality: 80 }).toFile(`docs/${file}.webp`); console.log(file); };
const one = async (file, path, o) => { await sharp(await shot(path, o)).webp({ quality: 80 }).toFile(`docs/${file}.webp`); console.log(file); };
const m = { w: 390, h: 800 };
const jobs = [
  () => one("home", "/", { sea: 66, w: 1440, h: 860 }),
  () => one("dark", "/", { sea: 98, click: ["Left lamps", "Right lamp"] }),
  () => one("rooms", "/rooms", { sea: 52 }), () => one("loft", "/rooms/loft", { sea: 60 }),
  () => one("island", "/island", { click: ["The bathing huts"] }), () => one("table", "/table"),
  () => one("road", "/getting-here", { dial: 1080 }), () => one("night", "/getting-here", { dial: 1500 }),
  () => one("book", "/book?arrive=2027-01-09&leave=2027-01-11&room=lamp"),
  async () => row(await Promise.all([shot("/", { ...m, sea: 80 }), shot("/rooms/causeway", m), shot("/island", m), shot("/getting-here", m)]), 390, 800, "mobile"),
  async () => { await sharp(await shot("/", { w: 1200, h: 630, sea: 64, bare: true })).jpeg({ quality: 86 }).toFile("public/og.jpg"); console.log("og"); },
];
const only = process.argv[2]?.split(",").map(Number), list = only ? jobs.filter((_, i) => only.includes(i)) : jobs;
await Promise.all([0, 1].map(async () => { while (list.length) await list.shift()(); }));
await b.close();
