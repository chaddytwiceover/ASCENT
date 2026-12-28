import { test, expect, type Page } from "@playwright/test";
const canvas = (page: Page) => page.locator(".window canvas");
const telemetry = async (page: Page) =>
  parseFloat(await page.locator(".value").first().innerText());
const camera = (page: Page, name: string) =>
  page
    .getByRole("group", { name: "Camera" })
    .getByRole("button", { name, exact: true })
    .click();

test("simulator drives the 3D flight across cameras", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.goto("/#sandbox");
  await expect(canvas(page)).toBeVisible({ timeout: 15000 });
  await expect(canvas(page)).toHaveAttribute("data-altitude", "0.00");
  await page.screenshot({ path: "/tmp/flight-ready.png" });
  await page.getByText("Start simulation").click();
  await expect
    .poll(() => telemetry(page), { timeout: 20000 })
    .toBeGreaterThan(5);
  await page.getByText("Pause", { exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Paused");

  // The drawn altitude lags by less than one 1/120 s step and holds on pause.
  const drawn = await canvas(page).getAttribute("data-altitude");
  expect(Math.abs(Number(drawn) - (await telemetry(page)))).toBeLessThan(0.5);
  for (const view of ["Chase", "Onboard", "Pad"]) {
    await camera(page, view);
    await expect(canvas(page)).toHaveAttribute("data-altitude", drawn!);
    await page.screenshot({ path: "/tmp/flight-" + view + ".png" });
  }
  await camera(page, "2D");
  await expect(canvas(page)).toHaveCount(0);
  await camera(page, "Chase");
  await expect(canvas(page)).toHaveAttribute("data-altitude", drawn!);

  await page.getByLabel("Simulation speed").selectOption("5");
  await page.getByText("Resume", { exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Complete", {
    timeout: 40000,
  });
  await expect(canvas(page)).toHaveAttribute("data-altitude", "259.50");
  await page.screenshot({ path: "/tmp/flight-complete.png" });
  await camera(page, "Pad");
  await page.screenshot({ path: "/tmp/flight-high.png" });
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(canvas(page)).toHaveAttribute("data-altitude", "0.00");
  expect(errors).toEqual([]);
});

test("underpowered assembled vehicle stays on the pad", async ({ page }) => {
  test.setTimeout(60000);
  await page.goto("/#sandbox");
  await expect(canvas(page)).toBeVisible({ timeout: 15000 });
  await page.getByRole("button", { name: "Assemble vehicle" }).click();
  await page.getByRole("button", { name: "Fit Pulse 150" }).click();
  await page.getByRole("button", { name: "Payload: Iris imager" }).click();
  await page.getByRole("button", { name: "Fit Survey array" }).click();
  await page.getByText("Use design").click();
  await expect(page.getByLabel("Preset")).toHaveValue("-2");
  await page.getByLabel("Simulation speed").selectOption("5");
  await page.getByText("Start simulation").click();
  await expect(page.getByRole("status")).toHaveText("Complete", {
    timeout: 40000,
  });
  await expect(canvas(page)).toHaveAttribute("data-altitude", "0.00");
  await page.screenshot({ path: "/tmp/flight-grounded.png" });
});

test("falls back when the WebGL context is lost mid-flight", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.goto("/#sandbox");
  await expect(canvas(page)).toBeVisible({ timeout: 15000 });
  await page.getByText("Start simulation").click();
  await canvas(page).evaluate((el: HTMLCanvasElement) =>
    el.getContext("webgl2")!.getExtension("WEBGL_lose_context")!.loseContext(),
  );
  await expect(page.locator(".cam")).toContainText("3D unavailable");
  await expect(page.locator(".scene")).toBeVisible();
  await page.getByLabel("Simulation speed").selectOption("5");
  await expect(page.getByRole("status")).toHaveText("Complete", {
    timeout: 40000,
  });
  await expect(page.getByText("259.50", { exact: false })).toBeVisible();
});
