// Photographs the running scenes for the still pictures shown before they come alive. Start the site on port 3300 first.
import { chromium } from "@playwright/test";
import sharp from "sharp";
const all = [["home", "/"], ["causeway", "/rooms/causeway"], ["pool", "/rooms/pool"], ["loft", "/rooms/loft"], ["lamp", "/rooms/lamp"], ["island", "/island"], ["table", "/table"], ["road", "/getting-here"]];
const only = process.argv.slice(2), b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const rooms = ["causeway", "pool", "loft", "lamp"];
async function take([name, path], [shape, width, height, level]) {
  const p = await b.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
  await p.goto(`http://localhost:3300${path}?full`);
  await p.waitForSelector("[data-stage][data-live]", { timeout: 60000 });
  if (level !== undefined) await p.locator(".tide-range").evaluate((e, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(e, v); e.dispatchEvent(new Event("input", { bubbles: true })); }, level);
  await p.addStyleTag({ content: "body>:not(.stage){visibility:hidden!important}.still{display:none}" });
  await p.waitForTimeout(3500);
  await sharp(await p.screenshot()).webp({ quality: 68 }).toFile(`public/posters/${name}-${shape}.webp`); console.log(name, shape); await p.close();
}
const jobs = all.filter((a) => !only.length || only.includes(a[0])).flatMap((a) => [[a, ["w", 1600, 900]], [a, ["t", 780, 1300]], ...(rooms.includes(a[0]) ? [[a, ["night", 720, 1200, 84]]] : [])]);
await Promise.all([0, 1].map(async () => { while (jobs.length) await take(...jobs.shift()); }));
await b.close();
