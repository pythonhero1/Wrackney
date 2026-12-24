// Photographs the running 3D stage for the still pictures shown before it loads. Start the site on port 3300 first.
import { chromium } from "@playwright/test";
import sharp from "sharp";
const pages = { hero: "/", hotel: "/rooms", door: "/table", road: "/getting-here", boat: "/book", light: "/about", "w-causeway": "/rooms/causeway", "w-pool": "/rooms/pool", "w-loft": "/rooms/loft", "w-lamp": "/rooms/lamp" };
const only = process.argv.slice(2), b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
for (const [shape, width, height] of [["w", 1440, 810], ["t", 700, 1300]]) {
  const p = await b.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
  for (const [view, path] of Object.entries(pages)) {
    if (only.length && !only.includes(view)) continue;
    await p.goto(`http://localhost:3300${path}`);
    await p.addStyleTag({ content: "body>:not(.stage),.room{visibility:hidden!important}.stage{bottom:0!important}.stage picture{display:none}" });
    await p.waitForSelector("[data-stage][data-live=true]", { timeout: 40000 }); await p.waitForTimeout(3500);
    await sharp(await p.screenshot()).webp({ quality: 66 }).toFile(`public/posters/${view}-${shape}.webp`); console.log(view, shape);
  }
  await p.close();
}
await b.close();
