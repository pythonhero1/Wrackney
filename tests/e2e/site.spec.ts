import { expect, test, type Page } from "@playwright/test";
const slider = (page: Page) => page.getByRole("slider", { name: "Time of day" });
const live = (page: Page) => expect(page.locator("[data-stage]")).toHaveAttribute("data-live", "true", { timeout: 30_000 });
const calm = (page: Page) => page.emulateMedia({ reducedMotion: "reduce" });

test("the island comes to life, and stays the same one between pages", async ({ page }) => {
  await page.goto("/");
  await live(page);
  await page.evaluate(() => { (document.querySelector("[data-stage] canvas") as HTMLCanvasElement & { mine?: boolean }).mine = true; });
  await page.getByRole("link", { name: "See the rooms" }).first().evaluate((a: HTMLElement) => a.click());
  await expect(page.getByRole("heading", { name: "Choose a window" })).toBeVisible();
  expect(await page.evaluate(() => (document.querySelector("[data-stage] canvas") as HTMLCanvasElement & { mine?: boolean }).mine)).toBe(true);
});
test("the tide clock works from the keyboard and can be played and paused", async ({ page }) => {
  await calm(page);
  await page.goto("/about");
  const s = slider(page), before = Number(await s.inputValue());
  await s.focus(); await page.keyboard.press("ArrowRight");
  await expect(s).toHaveValue(String(before + 5));
  await expect(s).toHaveAttribute("aria-valuetext", /the road is (open|covered)/);
  await page.getByRole("button", { name: "Play the tide" }).click();
  await expect.poll(async () => Number(await s.inputValue())).not.toBe(before + 5);
  await page.getByRole("button", { name: "Pause the tide" }).click();
  await expect(page.getByRole("button", { name: "Play the tide" })).toBeVisible();
});
test("scrolling home walks from low tide to night", async ({ page }) => {
  await calm(page);
  await page.goto("/");
  const to = (name: string) => page.getByRole("heading", { name }).evaluate((e) => { const s = e.closest<HTMLElement>("[data-step]")!; scrollTo(0, s.offsetTop + s.offsetHeight / 2 - innerHeight / 2); });
  await to("Twice a day, a road comes up out of the sea");
  await expect(page.getByText("The road is open")).toBeVisible();
  await to("Then the water closes behind you");
  await expect(page.getByText("The road is covered", { exact: true })).toBeVisible();
  await to("By then the lights are on");
  await expect(slider(page)).toHaveValue("1290");
});
test("a label on the island opens its room, and the room appears", async ({ page }) => {
  await page.goto("/rooms");
  await live(page);
  const pin = page.getByRole("list", { name: "Rooms on the island" }).getByRole("link", { name: "Lamp Room" });
  await expect(page.locator(".pin[data-on=true]")).toHaveCount(4, { timeout: 20_000 });
  await pin.click();
  await expect(page).toHaveURL(/\/rooms\/lamp$/);
  await expect(page.locator(".room")).toHaveAttribute("data-in", "true", { timeout: 30_000 });
});
test("dinner follows the tide", async ({ page }) => {
  await calm(page);
  await page.goto("/table");
  await page.getByRole("button", { name: "Low tide" }).click();
  await expect(page.getByRole("heading", { name: "Low-tide supper" })).toBeVisible();
  await page.getByRole("button", { name: "High tide" }).click();
  await expect(page.getByRole("heading", { name: "Two grilled mackerel" })).toBeVisible();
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
  await expect(page.getByRole("heading", { name: "Causeway Room" })).toBeVisible();
  await expect(page.locator(".room")).toHaveAttribute("data-in", "true", { timeout: 5_000 });
});
