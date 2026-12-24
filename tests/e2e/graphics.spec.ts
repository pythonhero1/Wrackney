import { expect, test, type Page } from "@playwright/test";
// What visitors see when their graphics card gives up on the island, the heaviest scene.
type Trouble = "none" | "once" | "always" | "parts" | "blank";
const trouble = (page: Page, kind: Trouble) => page.addInitScript((k) => {
  const P = WebGL2RenderingContext.prototype, make = P.texImage2D as (...a: unknown[]) => void, put = P.texSubImage2D as (...a: unknown[]) => void;
  let bad = new WeakSet<WebGL2RenderingContext>(), left = k === "once" ? 1 : k === "always" ? 99 : 0;
  // The island's sheet is the only one with this shape.
  P.texImage2D = function (this: WebGL2RenderingContext, ...a: unknown[]) {
    if (a.length !== 9 || (a[3] as number) < 1000) { make.apply(this, a); return; }
    const island = Math.abs((a[3] as number) / (a[4] as number) - 6080 / 2850) < 0.01 || Math.abs((a[3] as number) / (a[4] as number) - 3040 / 3780) < 0.01;
    if (island && k === "blank") a[8] = null;
    make.apply(this, a);
    if (island && left > 0) { left--; this.getExtension("WEBGL_lose_context")!.loseContext(); }
    if (island && (k === "blank" || k === "parts")) bad.add(this); else bad = new WeakSet();
  } as typeof P.texImage2D;
  P.texSubImage2D = function (this: WebGL2RenderingContext, ...a: unknown[]) { if (!bad.has(this)) put.apply(this, a); } as typeof P.texSubImage2D;
}, kind);
const visit = async (page: Page) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/rooms");
  await page.waitForSelector("[data-stage][data-live]");
  await page.locator('a[href="/island"]').first().evaluate((e: HTMLElement) => e.click());
  await expect(page).toHaveURL(/\/island$/);
};
const pins = async (page: Page) => {
  await expect(page.locator("[data-pin][data-on]")).toHaveCount(5);
  await page.waitForTimeout(400);
  return page.locator("[data-pin] i").evaluateAll((all) => all.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)]; }));
};
test("after one crash the island comes back live", async ({ page }) => {
  await trouble(page, "once"); await visit(page);
  await expect(page.locator('[data-stage][data-live][data-scene="island"]')).toBeAttached({ timeout: 20000 });
  await expect(page.locator('img[src^="/island/"]')).toHaveCount(0);
});
test("a card that loses pictures sent in parts gets the whole sheet", async ({ page }) => {
  await trouble(page, "parts"); await visit(page);
  await expect(page.locator('[data-stage][data-live][data-scene="island"]')).toBeAttached({ timeout: 20000 });
  await expect(page.locator('img[src^="/island/"]')).toHaveCount(0);
});
for (const kind of ["always", "blank"] as const) test(`photographs stand in when the card ${kind === "blank" ? "loses the pictures" : "keeps crashing"}`, async ({ page, browser }) => {
  await trouble(page, kind); await visit(page);
  await expect(page.locator('img[src^="/island/"]').first()).toBeVisible({ timeout: 20000 });
  const size = page.viewportSize()!, other = await (await browser.newContext({ viewport: size })).newPage();
  await visit(other); await other.waitForSelector('[data-stage][data-scene="island"][data-live]');
  // The names point at the same places as in the live scene, give or take the way a photograph is cropped.
  const a = await pins(page), b = await pins(other);
  a.forEach((p, i) => { expect(Math.abs(p[0] - b[i][0]), `${kind} ${i} ${a} ${b}`).toBeLessThan(size.width * 0.05); expect(Math.abs(p[1] - b[i][1]), `${kind} ${i} ${a} ${b}`).toBeLessThan(size.height * 0.06); });
  await other.context().close();
  await page.getByRole("button", { name: "The bathing huts" }).click();
  await expect(page.locator('img[src^="/island/"]').last()).toHaveAttribute("src", /-5-88\.webp$/);
});
