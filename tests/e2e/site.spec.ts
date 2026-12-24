import { expect, test, type Page } from "@playwright/test";
const live = (page: Page, scene?: string) => expect(page.locator(`[data-stage][data-live]${scene ? `[data-scene=${scene}]` : ""}`)).toHaveCount(1, { timeout: 40_000 });
const calm = (page: Page) => page.emulateMedia({ reducedMotion: "reduce" });
const middle = async (page: Page, sel: string) => { const b = (await page.locator(sel).boundingBox())!; return [b.x + b.width / 2, b.y + b.height / 2]; };

test("the handle pulls the sea up the window and stays under the finger", async ({ page }) => {
  await calm(page);
  await page.goto("/rooms/pool");
  await live(page, "pool");
  const [x, y] = await middle(page, ".pull");
  await page.mouse.move(x, y); await page.mouse.down();
  for (let i = 1; i <= 6; i++) await page.mouse.move(x, y - i * 12);
  await expect.poll(async () => Math.abs((await middle(page, ".pull"))[1] - (y - 72)), { timeout: 15_000 }).toBeLessThan(5);
  await page.mouse.up();
  expect(Number(await page.getByRole("slider", { name: "Height of the sea at the window" }).inputValue())).toBeGreaterThan(48);
});
test("the sea and the lamps work from the keyboard, and the words follow", async ({ page }) => {
  await calm(page);
  await page.goto("/");
  await live(page, "home");
  await page.getByRole("slider", { name: "Height of the sea at the window" }).focus();
  await page.keyboard.press("End");
  await expect(page.getByText("High tide, night.")).toBeVisible();
  await page.keyboard.press("Home");
  await expect(page.getByText("Low tide, sunset.")).toBeVisible();
  const lamp = page.getByRole("button", { name: "Right lamp" });
  await expect(lamp).toBeVisible();
  await lamp.focus(); await page.keyboard.press("Enter");
  await expect(lamp).toHaveAttribute("aria-pressed", "false");
});
test("scrolling home brings the tide in", async ({ page }) => {
  await calm(page);
  await page.goto("/");
  await live(page, "home");
  await page.evaluate(() => scrollTo(0, innerHeight * 1.05));
  await expect(page.getByText("High tide, night.")).toBeVisible();
});
test("the same stage lights each room in turn", async ({ page }) => {
  await calm(page);
  await page.goto("/rooms");
  await live(page, "pool");
  await page.evaluate(() => { (document.querySelector("[data-stage] canvas") as HTMLCanvasElement & { mine?: boolean }).mine = true; });
  await page.getByRole("button", { name: "Lamp Room" }).click();
  await live(page, "lamp");
  await page.getByRole("link", { name: /^Step inside/ }).click();
  await expect(page).toHaveURL(/\/rooms\/lamp$/);
  await expect(page.getByRole("heading", { level: 1, name: "Lamp Room" })).toBeVisible();
  expect(await page.evaluate(() => (document.querySelector("[data-stage] canvas") as HTMLCanvasElement & { mine?: boolean }).mine)).toBe(true);
});
test("places on the model light up and set the tide", async ({ page }) => {
  await calm(page);
  await page.goto("/island");
  await live(page, "island");
  const pin = page.getByRole("button", { name: "The bathing huts" });
  await expect(pin).toHaveAttribute("data-on", "true");
  await pin.click();
  await expect(page.getByRole("heading", { name: "Four huts on long legs" }).first()).toBeVisible();
  await expect(page.getByRole("slider", { name: "Water in the tray" })).toHaveValue("88");
});
test("a close-up can be found on the model", async ({ page }) => {
  await calm(page);
  await page.goto("/island");
  await live(page, "island");
  await page.getByRole("article").nth(4).getByRole("button", { name: "Find it on the model" }).click();
  await expect(page.getByRole("slider", { name: "Water in the tray" })).toBeInViewport();
  await expect(page.getByRole("heading", { level: 2 }).first()).toHaveText(await page.getByRole("article").nth(4).getByRole("heading").textContent() ?? "");
});
test("one sea comes up all four windows", async ({ page }) => {
  await page.goto("/rooms");
  const s = page.locator("section", { has: page.getByRole("heading", { name: "One evening, four windows" }) });
  const to = (p: number) => s.evaluate((e, k) => { const r = e.getBoundingClientRect(); scrollTo({ top: r.top + scrollY + (r.height - innerHeight) * k, behavior: "instant" }); }, p);
  const rise = () => s.evaluate((e) => Number(e.style.getPropertyValue("--rise")));
  await to(0); await expect.poll(rise).toBe(0);
  await to(1); await expect.poll(rise).toBe(1);
  await expect(s.getByRole("link")).toHaveCount(4);
});
for (const still of [false, true]) test(`the crossing can be travelled ${still ? "by hand when motion is reduced" : "by scrolling"}`, async ({ page }) => {
  if (still) await calm(page);
  await page.goto("/getting-here");
  const view = page.getByRole("region", { name: "How to cross" });
  await view.scrollIntoViewIfNeeded();
  if (still) await view.evaluate((e) => { e.scrollLeft = e.scrollWidth; });
  else await page.locator(".journey").evaluate((e) => scrollTo({ top: e.getBoundingClientRect().bottom + scrollY - innerHeight, behavior: "instant" }));
  await expect.poll(() => page.locator(".journey-strip").evaluate((e) => Number(e.style.getPropertyValue("--wet")))).toBe(1);
  await page.getByRole("link", { name: "Book a stay" }).last().focus();
  await expect(page.getByRole("heading", { name: "Missed it?" })).toBeAttached();
});
test("the lamp finds each dish", async ({ page }) => {
  await calm(page);
  await page.goto("/table");
  await live(page, "table");
  await page.getByRole("button", { name: "Two grilled mackerel" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Two grilled mackerel" })).toBeVisible();
});
test("the road opens and closes over one evening", async ({ page }) => {
  await calm(page);
  await page.goto("/getting-here");
  const s = page.getByRole("slider", { name: "Time tonight" }), said = new Set<string>();
  for (const m of [840, 960, 1080, 1200, 1320, 1440, 1560]) { await s.fill(String(m)); await expect(s).toHaveValue(String(m)); said.add((await page.getByRole("heading", { level: 1 }).textContent())!); }
  expect([...said].sort()).toEqual(["The road is open", "The sea has the road"]);
});
test("a stay can be booked from start to finish", async ({ page }) => {
  await calm(page);
  await page.goto("/rooms/pool");
  await page.getByRole("link", { name: /^Book from/ }).click();
  await expect(page.getByRole("radio", { name: /Pool Room/ })).toBeChecked();
  await page.getByRole("button", { name: "Place demo booking" }).click();
  await expect(page.getByText("Pick the day you arrive and the day you leave")).toBeVisible();
  await page.getByRole("button", { name: "Next month" }).click();
  const days = page.getByRole("button", { name: /Road open/ });
  await days.nth(9).click(); await days.nth(11).click();
  await page.getByText("The boat, if you miss the road").click();
  await expect(page.getByRole("complementary", { name: "Your stay" })).toContainText("£650");
  await page.getByLabel("Your name").fill("Ada Test");
  await page.getByRole("button", { name: "Place demo booking" }).click();
  await expect(page.getByLabel("Email")).toBeFocused();
  await expect(page.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
  await page.getByLabel("Email").fill("ada@example.com");
  await page.getByRole("button", { name: "Place demo booking" }).click();
  await expect(page.getByRole("heading", { name: "The sea is expecting you" })).toBeFocused();
  await expect(page.getByText("Nothing was booked, charged or sent.")).toBeVisible();
});
test("chosen dates survive a reload, and old or broken links are ignored", async ({ page }) => {
  await calm(page);
  await page.goto("/book?arrive=2001-01-01&room=castle");
  await expect(page.getByText("Pick a day and we’ll tell you when the road is dry.")).toBeVisible();
  await page.getByRole("button", { name: "Next month" }).click();
  await page.getByRole("button", { name: /Road open/ }).nth(4).click();
  await expect(page).toHaveURL(/arrive=\d{4}-\d\d-05/);
  await page.reload();
  await expect(page.getByText("Now pick the day you leave.")).toBeVisible();
});
test("the menu works on a phone", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the full menu is always visible on wide screens");
  await page.goto("/about");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "The island" }).click();
  await expect(page).toHaveURL(/\/island$/);
  await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
});
test("without WebGL the page still works, with a still picture", async ({ page }) => {
  await page.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, t: string, ...a: unknown[]) { return t === "webgl2" ? null : (g as (...x: unknown[]) => unknown).call(this, t, ...a); } as typeof g; });
  await page.goto("/rooms/causeway");
  await expect(page.locator("[data-stage]")).toHaveAttribute("data-still", "true");
  await expect(page.getByRole("heading", { name: "Causeway Room" })).toBeVisible();
  await expect.poll(() => page.locator(".still img").evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(300);
});

test("nothing jumps while the booking page loads", async ({ page }) => {
  await page.addInitScript(() => { const w = window as unknown as { moved: number }; w.moved = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { w.moved += (e as unknown as { value: number }).value; })).observe({ type: "layout-shift", buffered: true }); });
  await page.goto("/book");
  await expect(page.getByRole("button", { name: "Next month" })).toBeVisible();
  await page.waitForTimeout(800);
  expect(await page.evaluate(() => (window as unknown as { moved: number }).moved)).toBeLessThan(0.05);
});
