import { test, expect, devices, type Page } from "@playwright/test";
const { userAgent, viewport, deviceScaleFactor, isMobile, hasTouch } =
  devices["iPhone 13"];
test.use({ userAgent, viewport, deviceScaleFactor, isMobile, hasTouch });
test.setTimeout(60000);

async function accept(page: Page) {
  await page.goto("/");
  await page.getByLabel("Name on your badge").fill("Ada");
  await page.getByRole("button", { name: "Start career" }).tap();
  await page.getByRole("link", { name: "Accept: Static Fire" }).tap();
  await page.getByLabel("Predicted altitude").fill("0");
  await page.getByLabel("Engine cutoff").fill("25");
}
async function lift(page: Page) {
  await page.getByRole("button", { name: "Launch", exact: true }).tap();
  await page.getByRole("button", { name: "Launch now" }).tap();
  await expect(page.getByRole("status")).toHaveText("Running");
}
/** Pretends the player switched apps. */
const hide = (page: Page, hidden: boolean) =>
  page.evaluate((value) => {
    Object.defineProperty(document, "hidden", {
      value,
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  }, hidden);
const clock = async (page: Page) =>
  parseFloat(
    (await page.locator(".readout", { hasText: "Time" }).innerText())
      .replace(/\s/g, "")
      .replace("TimeT+", ""),
  );
const log = (page: Page) =>
  page.evaluate(() =>
    JSON.parse(localStorage.getItem("ascent.career")!).log.map(
      (r: { outcome: string }) => r.outcome,
    ),
  );

test("keeps the next step on screen", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Name on your badge").fill("Ada");
  await page.getByRole("button", { name: "Start career" }).tap();
  const sign = page.getByRole("link", { name: "Accept: Static Fire" });
  for (const [width, height] of [
    [390, 664],
    [320, 568],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto("/#");
    // No scrolling first: that is the point.
    if (height > 480) await expect(sign).toBeInViewport({ ratio: 1 });
    await page.goto("/#static-fire");
    for (const target of [
      page.getByLabel("Predicted altitude"),
      page.getByRole("button", { name: "Launch", exact: true }),
    ])
      await expect(target).toBeInViewport({ ratio: 1 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await page.screenshot({ path: `/tmp/mobile-brief-${width}.png` });
  }
});

test("counts down, and can hold", async ({ page }) => {
  await accept(page);
  const launch = page.getByRole("button", { name: "Launch", exact: true });
  await launch.tap();
  await expect(page.locator(".count")).toHaveText("3");
  await page.screenshot({ path: "/tmp/mobile-count.png" });
  await page.getByRole("button", { name: "Hold" }).tap();
  await expect(launch).toBeEnabled();
  // Switching apps holds it too.
  await launch.tap();
  await hide(page, true);
  await hide(page, false);
  await expect(launch).toBeEnabled();
  await launch.tap();
  await expect(page.locator(".count")).toHaveText("1", { timeout: 4000 });
  await expect(page.getByRole("status")).toHaveText("Running", {
    timeout: 4000,
  });
  const sound = page.getByRole("button", { name: "Sound and vibration" });
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  await sound.tap();
  await expect(sound).toHaveAttribute("aria-pressed", "false");
});

test("pauses in the background and survives being closed", async ({
  page,
  context,
}) => {
  await accept(page);
  await lift(page);
  await expect.poll(() => clock(page)).toBeGreaterThan(0.5);
  await hide(page, true);
  await expect(page.getByRole("status")).toHaveText("Paused");
  const stopped = await clock(page);
  await page.waitForTimeout(700);
  await hide(page, false);
  expect(await clock(page)).toBe(stopped);

  // The phone closes the app. Opening it again at the start page returns here.
  await page.close();
  const again = await context.newPage();
  await again.goto("/");
  await expect(again.getByRole("status")).toHaveText("Paused");
  expect(await clock(again)).toBe(stopped);
  await again.getByRole("button", { name: "Resume" }).tap();
  await again.getByLabel("Simulation speed").selectOption("5");
  await expect(again.locator(".debrief")).toContainText("Spot on", {
    timeout: 30000,
  });
  expect(await log(again)).toEqual(["success"]);
  expect(
    await again.evaluate(() => localStorage.getItem("ascent.flight")),
  ).toBeNull();
});

test("asks before back throws a flight away", async ({ page }) => {
  await accept(page);
  await lift(page);
  await page.evaluate(() => history.back());
  const ask = page.getByRole("heading", { name: "Leave this flight?" });
  await expect(ask).toBeVisible();
  await expect(page).toHaveURL(/#static-fire$/);
  await page.screenshot({ path: "/tmp/mobile-leave.png" });
  await page.getByRole("button", { name: "Stay" }).tap();
  await expect(page.getByRole("status")).toHaveText("Paused");
  await page.evaluate(() => history.back());
  await expect(ask).toBeVisible();
  await page.getByRole("button", { name: "Abort and leave" }).tap();
  await expect(page.locator(".rank")).toBeVisible();
  await expect(page).not.toHaveURL(/static-fire/);
  expect(await log(page)).toEqual(["aborted"]);
});

test("plays offline once installed", async ({ page, context }) => {
  const site = "http://localhost:4174/";
  await page.goto(site);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => {}));
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await page.getByLabel("Name on your badge").fill("Ada");
  await page.getByRole("button", { name: "Start career" }).tap();
  await page.getByRole("link", { name: "Accept: Static Fire" }).tap();
  // The 3D view was never opened online, so this proves it was saved too.
  await expect(page.locator(".window canvas")).toBeVisible({ timeout: 15000 });
  await page.getByLabel("Predicted altitude").fill("0");
  await page.getByLabel("Engine cutoff").fill("25");
  await lift(page);
  const manifest = await page.evaluate(() =>
    fetch("/manifest.webmanifest").then((r) => r.json()),
  );
  for (const icon of manifest.icons)
    expect(
      await page.evaluate((src) => fetch(src).then((r) => r.ok), icon.src),
    ).toBe(true);
});
