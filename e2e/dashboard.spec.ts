import { test, expect } from "@playwright/test";
for (const width of [1440, 820, 390, 320])
  test("dashboard " + width, async ({ browser }) => {
    const page = await browser.newPage({
      viewport: { width, height: 950 },
      hasTouch: width < 1000,
      reducedMotion: "reduce",
    });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.goto("/#sandbox");
    const start = page.getByText("Start simulation");
    await expect(start).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: "/tmp/lab" + width + ".png",
      fullPage: true,
    });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    // The camera bar must fit inside the clipped launch window.
    const edge = async (selector: string) => {
      const box = (await page.locator(selector).boundingBox())!;
      return box.x + box.width;
    };
    expect(await edge(".cam")).toBeLessThanOrEqual(await edge(".window"));
    await page.getByLabel("Simulation speed").selectOption("5");
    if (width < 1000) await start.tap();
    else await start.press("Enter");
    await expect(page.getByRole("status")).toHaveText("Complete", {
      timeout: 10000,
    });
    await expect(page.getByText("259.50", { exact: false })).toBeVisible();
    await page.getByRole("button", { name: "Reset" }).click();
    await page.getByLabel("Preset").selectOption("1");
    await start.click();
    await page.getByText("Pause", { exact: true }).click();
    await page.getByText("Resume", { exact: true }).click();
    await page.getByText("Abort", { exact: true }).click();
    await expect(page.getByRole("status")).toHaveText("Aborted");
    await expect(page.locator(".value").first()).toContainText("0.00");
    expect(errors).toEqual([]);
    await page.close();
  });
