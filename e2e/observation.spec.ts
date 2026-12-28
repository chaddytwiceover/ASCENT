import { expect, test } from "@playwright/test";

for (const mobile of [false, true]) {
  test(`observation cutoff and retry on ${mobile ? "phone" : "desktop"}`, async ({
    browser,
  }) => {
    const page = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1440, height: 900 },
      hasTouch: mobile,
      reducedMotion: "reduce",
    });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript(() => {
      if (!localStorage.getItem("ascent.career")) {
        localStorage.setItem(
          "ascent.career",
          JSON.stringify({
            version: 2,
            name: "Ada",
            background: "analyst",
            seed: 7,
            completed: ["static-fire", "first-flight", "heavy-eyes"],
            bonuses: [],
            tests: [],
            bought: ["t2"],
            design: {
              Body: "b1",
              Payload: "p1",
              Tank: "t2",
              Structure: "s1",
              Engine: "e1",
            },
            log: [],
          }),
        );
      }
    });
    const button = (name: string) =>
      page.getByRole("button", { name, exact: true });
    async function launch() {
      await page
        .getByRole("combobox", { name: "Planned cutoff" })
        .selectOption("9");
      await page.getByLabel("Predicted apogee").fill("110");
      await button("Launch").click();
      await button("Launch now").click();
    }
    await page.goto("/#gentle-hands");
    await launch();
    await expect(page.locator(".readouts")).toContainText("T+1.", {
      timeout: 5000,
    });
    if (mobile) await button("Cut thrust").tap();
    else await button("Cut thrust").press("Enter");
    await expect(page.getByText(/Coasting/)).toBeVisible();
    await expect(page.getByText("Contract missed")).toBeVisible();
    await expect(page.getByText(/First observation attempt/)).toBeVisible();
    await button("Revise and retry").click();
    await launch();
    await page.getByLabel("Simulation speed").selectOption("5");
    await expect(page.getByText(/Coasting/)).toBeVisible();
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", {
        configurable: true,
        value: true,
      });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(button("Resume")).toBeVisible();
    const saved = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("ascent.flight") ?? "null"),
    );
    expect(saved.observation.plannedCutoff).toBe(9);
    expect(saved.observation.tick).toBeGreaterThanOrEqual(9 * 120);
    await page.reload();
    await expect(button("Resume")).toBeVisible();
    await page.getByLabel("Simulation speed").selectOption("5");
    await button("Resume").click();
    await expect(page.getByText("Contract met")).toBeVisible();
    await expect(page.getByText("Previous stack")).toBeVisible();
    await expect(page.getByText(/Actual cutoff 9.00 s/)).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(mobile ? 390 : 1440);
    expect(errors).toEqual([]);
    await page.close();
  });
}
