import { addSession, expect, expectNoSidewaysScroll, open, test } from "../support/test";

test.beforeEach(({ page, baseURL }) => addSession(page, baseURL));

test("sidebar collapses to icons and stays that way", async ({ page }) => {
  await open(page, "/devices");
  const sidebar = page.getByRole("complementary");
  const width = async () => (await sidebar.boundingBox())?.width;
  expect(await width()).toBe(240);

  await page.getByRole("button", { name: "Collapse sidebar" }).click();
  await expect.poll(width).toBe(64);
  await expect(sidebar.getByText("Broker Pipe")).toBeHidden();
  await expect.poll(() => page.getByRole("main").evaluate((el) => getComputedStyle(el).paddingLeft)).toBe("64px");

  // The links still work and keep their names.
  await sidebar.getByRole("link", { name: "Dashboard" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(sidebar.getByRole("link", { name: "Dashboard" })).toHaveAttribute("aria-current", "page");

  // Collapsed from the first paint after a reload, not only once React has started.
  await page.reload({ waitUntil: "commit" });
  await expect(page.locator("html")).toHaveAttribute("data-sidebar", "collapsed");
  await expect.poll(width).toBe(64);
  await expect(page.getByRole("button", { name: "Expand sidebar" })).toHaveAttribute("aria-expanded", "false");

  // On a phone the menu slides in at full width.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await expect.poll(width).toBe(240);
  await expect(sidebar.getByText("Broker Pipe")).toBeVisible();
  await sidebar.getByRole("link", { name: "Dashboard" }).click();
  await expectNoSidewaysScroll(page);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole("button", { name: "Expand sidebar" }).click();
  await expect.poll(width).toBe(240);
});
