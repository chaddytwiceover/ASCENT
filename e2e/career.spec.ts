import { test, expect, type Page } from "@playwright/test";
async function launch(page: Page, call: string, cutoff = "", warned = false) {
  await page.getByLabel("Predicted altitude").fill(call);
  await page.getByLabel("Engine cutoff").fill(cutoff);
  await page.getByRole("button", { name: "Launch", exact: true }).click();
  if (warned) {
    await page.getByRole("button", { name: "Launch anyway" }).click();
  }
  await expect(page.locator(".count")).toHaveText("3");
  await page.getByRole("button", { name: "Launch now" }).click();
}
/** Waits out the flight, skipping the parachute ride down. */
async function land(page: Page) {
  await page.getByLabel("Simulation speed").selectOption("10");
  const skip = page.getByRole("button", { name: "Skip to landing" });
  const debrief = page.locator(".debrief");
  await expect(skip.or(debrief)).toBeVisible({ timeout: 40000 });
  // The flight may land on its own between the check and the tap.
  if (await skip.isVisible())
    await skip.click({ timeout: 2000 }).catch(() => {});
  await expect(debrief).toBeVisible({ timeout: 10000 });
}
async function fly(page: Page, call: string, cutoff = "", warned = false) {
  await launch(page, call, cutoff, warned);
  await land(page);
}
for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [844, 390],
])
  test(`career from intern to the test stand ${width}x${height}`, async ({
    browser,
  }) => {
    test.setTimeout(150000);
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: width < 1000,
    });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const shot = async (name: string) => {
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      await page.screenshot({ path: `/tmp/career-${name}-${width}.png` });
    };
    const button = (name: string) =>
      page.getByRole("button", { name, exact: true });
    const nav = (name: string) =>
      page
        .getByRole("navigation", { name: "Main" })
        .getByRole("link", { name });
    await page.goto("/");
    await shot("recruit");
    await page.getByLabel("Name on your badge").fill("Ada");
    await page.getByText("Flight analyst").click();
    await button("Start career").click();
    await expect(page.locator(".rank")).toHaveText("Engineering Intern");
    await shot("hub");

    await page.getByRole("link", { name: "Accept: Static Fire" }).click();
    await expect(button("Launch")).toBeDisabled();
    await expect(page.getByRole("button", { name: /Test stand/ })).toHaveCount(
      0,
    );
    // Without a cutoff it would get light enough to lift off.
    await fly(page, "0", "25");
    const debrief = page.locator(".debrief");
    await expect(debrief).toContainText("Spot on");
    await expect(debrief).toContainText("Contract met");
    await expect(debrief.locator(".pay")).toContainText("+50 XP");
    await expect(debrief.locator(".pay")).toContainText("+15 RP");
    await page.getByRole("link", { name: "Back to hub" }).click();

    // The issued rocket is underpowered. Mara asks once, then it has to fail.
    await page.getByRole("link", { name: "Accept: First Flight" }).click();
    await fly(page, "300", "", true);
    await expect(debrief).toContainText("Contract missed");
    await expect(debrief).toContainText("the tank ran dry");
    await shot("missed");
    await button("Revise and retry").click();
    await page.getByRole("link", { name: "Hangar" }).click();
    await button("Engine: Pulse 150").click();
    await expect(button("Buy Pulse 450")).toBeDisabled();
    await button("Fit Pulse 300").click();
    await expect(button("Go to the pad")).toBeDisabled();
    await button("Structure: Lite frame").click();
    await button("Fit Vector frame").click();
    await shot("hangar");
    await page.getByRole("link", { name: "Go to the pad" }).click();
    await expect(page.getByLabel("Predicted altitude")).toBeVisible();
    await shot("brief");
    await fly(page, "3500");
    await expect(debrief).toContainText("Contract met");
    await expect(debrief).toContainText("Promoted to Test Engineer");
    await expect(debrief).toContainText("Engine off");
    await shot("promoted");
    await page.getByRole("link", { name: "Back to hub" }).click();

    // Ceiling: watch the predicted peak and stop the engine by hand.
    await page.getByRole("link", { name: "Accept: Ceiling" }).click();
    await launch(page, "1300");
    const peak = page.locator(".readout.yours .live");
    await expect
      .poll(
        async () => parseFloat((await peak.innerText()).replace(/,/g, "")),
        {
          timeout: 40000,
          intervals: [50],
        },
      )
      .toBeGreaterThan(1150);
    await page.getByRole("button", { name: "Cut engine" }).click();
    await expect(
      page.getByRole("button", { name: "Cut engine" }),
    ).toBeDisabled();
    await shot("cut");
    await land(page);
    await expect(debrief).toContainText("Contract met");
    await expect(debrief).toContainText("you stopped it by hand");
    await expect(debrief).toContainText("No bonus after a cut by hand");
    await page.getByRole("link", { name: "Back to hub" }).click();

    await page.getByRole("link", { name: "Accept: Heavy Eyes" }).click();
    await expect(page.locator(".brief")).toContainText("requires the Survey");
    await page.getByRole("link", { name: "Hangar" }).click();
    await button("Payload: Iris imager").click();
    await button("Buy Survey array").click();
    await expect(button("Payload: Survey array")).toBeVisible();
    await page.getByRole("link", { name: "Go to the pad" }).click();
    await expect(page.locator(".brief")).toContainText("from the label");

    await page.getByRole("button", { name: /Test stand/ }).click();
    await button("20 s").click();
    await page.getByLabel("Shutdown limit").fill("88");
    await button("Fire engine").click();
    await expect(button("Back to the pad")).toBeVisible({ timeout: 30000 });
    await expect(page.getByText("1 of 2 firings left")).toBeVisible();
    await shot("stand");
    await button("Back to the pad").click();
    const brief = await page.locator(".brief dl").innerText();

    // A reload keeps the test result, so it can't be rolled again.
    await page.reload();
    expect(await page.locator(".brief dl").innerText()).toBe(brief);
    await expect(
      page.getByRole("button", { name: /Test stand/ }),
    ).toContainText("1 left");
    await page.getByRole("link", { name: "Hub" }).click();
    await expect(page.locator(".rank")).toHaveText("Test Engineer");
    await nav("Log").click();
    await expect(page.locator(".flights tbody tr")).toHaveCount(4);
    await expect(page.getByRole("cell", { name: /by hand/ })).toBeVisible();
    await expect(page.getByRole("cell", { name: "88%" })).toBeVisible();
    await shot("log");
    await button("Start over").click();
    await button("Delete career").click();
    await expect(page.getByLabel("Name on your badge")).toBeVisible();
    expect(errors).toEqual([]);
    await page.close();
  });
test("remembers night mode", async ({ page }) => {
  await page.goto("/");
  const back = () =>
    page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const day = await back();
  await page.getByRole("button", { name: "Switch to night" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(await back()).not.toBe(day);
});
test("explains a damaged save and keeps a copy", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("ascent.career", '{"version":1,"name":'),
  );
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText("couldn't be read");
  expect(
    await page.evaluate(() => localStorage.getItem("ascent.career.damaged")),
  ).toContain("version");
  await expect(
    page.getByRole("button", { name: "Start career" }),
  ).toBeVisible();
});
