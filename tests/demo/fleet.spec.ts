import { addSession, expect, expectNoSidewaysScroll, open, test } from "../support/test";

test.beforeEach(({ page, baseURL }) => addSession(page, baseURL));

test("device filters, sorting and details", async ({ page }) => {
  await open(page, "/devices");
  const rows = page.locator("tbody button[aria-expanded]");
  await expect(rows).toHaveCount(5);
  await page.getByRole("button", { name: "Resolve triage" }).click();
  await expect(rows).toHaveCount(1);
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(rows).toHaveCount(5);

  const search = page.getByPlaceholder("Filter by Node ID, VIN, IMEI, city...");
  await search.fill("55419");
  await expect(rows).toHaveCount(1);
  await search.fill("no such device");
  await expect(page.getByText("No devices match the current filters.")).toBeVisible();
  await page.getByRole("button", { name: "Reset filters" }).click();

  await page.getByLabel("Sort:").selectOption("Battery SoC (Low First)");
  await expect(rows.first()).toHaveAttribute("aria-label", /61803/);
  const first = rows.first();
  await first.click();
  await expect(first).toHaveAttribute("aria-expanded", "true");
  await first.click();
  await expect(first).toHaveAttribute("aria-expanded", "false");
  await expectNoSidewaysScroll(page);
});

test("select all and the bulk menu", async ({ page }) => {
  await open(page, "/devices");
  await page.getByLabel("Select all devices").check();
  await expect(page.getByRole("checkbox", { name: /^Select DEV/, checked: true })).toHaveCount(5);
  const bulk = page.getByRole("button", { name: "Bulk Operations" });
  await bulk.click();
  await page.getByRole("button", { name: "Export Active Device Shadows" }).click();
  await expect(page.getByText("Export Active Device Shadows: 5 devices")).toBeVisible();
  await expect(bulk).toHaveAttribute("aria-expanded", "false");
});

test("dashboard", async ({ page }) => {
  await open(page, "/devices");
  await page.getByRole("link", { name: "Dashboard" }).click();
  await expect(page).toHaveURL("/dashboard");
  await expect(page.getByText("Firmware Manifest & Hardware Serials")).toBeVisible();
  await expectNoSidewaysScroll(page);
});

test("actions", async ({ page }) => {
  await open(page, "/actions");
  await expect(page.getByText("Execution Registry").first()).toBeVisible();
});
