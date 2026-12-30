import { addSession, expect, open, test } from "../support/test";

test.beforeEach(({ page, baseURL }) => addSession(page, baseURL));

test("closes on Escape and on an outside click", async ({ page }) => {
  await open(page, "/devices");
  const trigger = page.getByRole("button", { name: /Account menu/ });
  const menu = page.locator("#profile-menu");
  await trigger.click();
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await trigger.click();
  await page.mouse.click(400, 500);
  await expect(menu).toBeHidden();
});

test("opens notification settings, also from the alerts page", async ({ page }) => {
  await open(page, "/alerts?tab=rules");
  await page.getByRole("button", { name: /Account menu/ }).click();
  await page.getByRole("link", { name: "Notification Preferences" }).click();
  await expect(page.getByText("Notification Throttling")).toBeVisible();
  await expect(page.locator("#profile-menu")).toBeHidden();
});

test("fits a phone screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, "/devices");
  await page.getByRole("button", { name: /Account menu/ }).click();
  await expect(page.locator("#profile-menu")).toBeInViewport({ ratio: 1 });
});
