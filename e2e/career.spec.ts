import { test, expect, type Page } from "@playwright/test";
async function fly(page: Page, call: string) {
  await page.getByLabel("Predicted altitude").fill(call);
  await page.getByLabel("Simulation speed").selectOption("5");
  await page.getByRole("button", { name: "Launch" }).click();
  await expect(page.locator(".debrief")).toBeVisible({ timeout: 40000 });
}
for (const width of [1440, 390])
  test(
    "career from intern to first promotion " + width,
    async ({ browser }) => {
      test.setTimeout(90000);
      const page = await browser.newPage({
        viewport: { width, height: 900 },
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
        await page.screenshot({
          path: `/tmp/career-${name}-${width}.png`,
          fullPage: true,
        });
      };
      await page.goto("/");
      await shot("recruit");
      await page.getByLabel("Name on your badge").fill("Ada");
      await page.getByText("Flight analyst").click();
      await page.getByRole("button", { name: "Start career" }).click();
      await expect(page.getByText("Engineering Intern")).toBeVisible();
      await expect(page.getByLabel("Buy Survey array")).toBeDisabled();
      await shot("hq");

      await page.getByRole("link", { name: "Accept: Static Fire" }).click();
      const launch = page.getByRole("button", { name: "Launch" });
      await expect(launch).toBeDisabled();
      await fly(page, "0");
      await expect(page.locator(".debrief")).toContainText("Contract complete");
      await expect(page.locator(".debrief")).toContainText("+50 XP, +15 RP");
      await page.getByRole("link", { name: "Back to headquarters" }).click();

      // The issued rocket is underpowered, so this attempt has to fail.
      await page.getByRole("link", { name: "Accept: First Flight" }).click();
      await fly(page, "300");
      await expect(page.locator(".debrief")).toContainText("Objective missed");
      await expect(page.locator(".debrief")).toContainText("pad held it");
      await shot("missed");
      await page.getByRole("button", { name: "Revise and retry" }).click();
      await page.getByRole("button", { name: "Open hangar" }).click();
      await expect(
        page.getByLabel("Engine", { exact: true }).locator("option[value=e3]"),
      ).toBeDisabled();
      await page.getByLabel("Engine", { exact: true }).selectOption("e1");
      await expect(page.getByText("Use design")).toBeDisabled();
      await page.getByLabel("Structure", { exact: true }).selectOption("s1");
      await page.getByText("Use design").click();
      await shot("brief");
      await fly(page, "260");
      await expect(page.locator(".debrief")).toContainText(
        "Promoted to Junior Scientist",
      );
      await shot("promoted");
      await page.getByRole("link", { name: "Back to headquarters" }).click();

      await page.getByLabel("Buy Survey array").click();
      await expect(page.getByLabel("Return Survey array")).toBeEnabled();
      await page.reload();
      await expect(page.locator(".rank")).toHaveText("Junior Scientist");
      await expect(page.getByLabel("Return Survey array")).toBeEnabled();
      await expect(page.locator(".badge-card")).toContainText("Pulse 300");
      await expect(page.locator(".log tbody tr")).toHaveCount(3);
      await shot("progress");
      await page.getByRole("link", { name: "Accept: Heavy Eyes" }).click();
      await expect(page.locator(".brief")).toContainText("requires the Survey");
      await page.goBack();
      await page.getByRole("button", { name: "Start over" }).click();
      await page.getByRole("button", { name: "Delete career" }).click();
      await expect(page.getByLabel("Name on your badge")).toBeVisible();
      expect(errors).toEqual([]);
      await page.close();
    },
  );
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
