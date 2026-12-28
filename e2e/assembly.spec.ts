import { test, expect } from "@playwright/test";
for (const mobile of [false, true])
  test(
    "assembly " + (mobile ? "touch fallback" : "keyboard WebGL"),
    async ({ browser }) => {
      const page = await browser.newPage({
        viewport: { width: mobile ? 375 : 1280, height: 820 },
        hasTouch: mobile,
      });
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      if (mobile)
        await page.addInitScript(() => {
          HTMLCanvasElement.prototype.getContext = () => null;
        });
      await page.goto("/#sandbox");
      const open = page.getByRole("button", { name: "Assemble vehicle" });
      if (mobile) await open.tap();
      else await open.press("Enter");
      const dialog = page.getByRole("dialog");
      await expect(
        dialog.getByText(mobile ? "2D schematic" : "3D inspection"),
      ).toBeVisible({ timeout: 12000 });
      await page.screenshot({ path: "/tmp/assembly-" + mobile + ".png" });
      expect(
        await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBe(true);
      if (!mobile) {
        await dialog.locator("canvas").press("Shift+ArrowLeft");
        await page.getByLabel("Zoom in").click();
        await page.getByLabel("Reset view").click();
      }
      const press = async (name: string) => {
        const button = page.getByRole("button", { name });
        if (mobile) await button.tap();
        else await button.press("Enter");
      };
      await press("Structure: Vector frame");
      await press("Fit Lite frame");
      const use = page.getByText("Use design");
      await expect(use).toBeDisabled();
      await press("Engine: Pulse 300");
      await press("Fit Pulse 150");
      await expect(
        dialog.getByText("18,000 kg", { exact: true }),
      ).toBeVisible();
      if (mobile) await use.tap();
      else await use.press("Enter");
      await expect(page.getByLabel("Vehicle mass")).toHaveValue("18000");
      await expect(page.getByLabel("Engine thrust")).toHaveValue("150000");
      await page.getByText("Start simulation").click();
      await expect(page.getByText("Edit design")).toBeDisabled();
      expect(errors).toEqual([]);
      await page.close();
    },
  );
