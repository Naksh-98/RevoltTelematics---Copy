import { addSession, expect, expectNoSidewaysScroll, open, test } from "../support/test";

test.beforeEach(({ page, baseURL }) => addSession(page, baseURL));

test("general settings are saved", async ({ page }) => {
  await open(page, "/settings");
  await expect(page).toHaveURL("/settings/general");
  await page.getByLabel("Project Name").fill("renamed");
  await page.getByLabel("Telemetry Sampling Rate").selectOption("50");
  const archive = page.getByRole("switch");
  await expect(archive).toHaveAttribute("aria-checked", "true");
  await archive.click();
  await page.getByRole("button", { name: "Save Changes" }).click();
  await expect(page.getByText("Settings saved")).toBeVisible();
  await open(page, "/settings/general");
  await expect(page.getByLabel("Project Name")).toHaveValue("renamed");
  await expect(page.getByLabel("Telemetry Sampling Rate")).toHaveValue("50");
  await expect(archive).toHaveAttribute("aria-checked", "false");
  await expectNoSidewaysScroll(page);
});

test("users and roles", async ({ page }) => {
  await open(page, "/settings/users");
  const dialog = page.getByRole("dialog");
  const rows = page.locator("tbody tr:visible");
  await expect(rows).toHaveCount(10);
  await page.getByRole("button", { name: /^Name/ }).click();
  await expect(rows.first()).toContainText("Sasha Bell");
  await page.getByLabel("Filter by roles").selectOption("rnd");
  await expect(rows).toHaveCount(3);
  await page.getByLabel("Filter by roles").selectOption("");

  await page.getByRole("button", { name: "Create User" }).click();
  await dialog.getByLabel("Name").fill("Vee Test");
  await dialog.getByLabel("Email").fill("user@dummy.com");
  await dialog.getByLabel("Role").selectOption("viewer");
  await dialog.getByRole("button", { name: "Create User" }).click();
  await expect(page.getByText("user@dummy.com already exists")).toBeVisible();
  await dialog.getByLabel("Email").fill("vee@example.com");
  await dialog.getByRole("button", { name: "Create User" }).click();
  await expect(rows.filter({ hasText: "vee@example.com" })).toBeVisible();

  // A role somebody has cannot be deleted.
  await page.getByRole("navigation", { name: "Settings sections" }).getByRole("link", { name: "Roles" }).click();
  await page.getByRole("button", { name: "Delete Viewer" }).click();
  await dialog.getByRole("button", { name: "Delete Role" }).click();
  await expect(page.getByText("Move this role's users")).toBeVisible();
  await expect(rows.filter({ hasText: "Viewer" })).toBeVisible();

  await page.getByRole("navigation", { name: "Settings sections" }).getByRole("link", { name: "Users" }).click();
  await page.getByRole("button", { name: "Delete Vee Test" }).click();
  await dialog.getByRole("button", { name: "Delete User" }).click();
  await expect(rows.filter({ hasText: "Vee Test" })).toHaveCount(0);

  await page.getByRole("button", { name: "Edit Alex Thorne" }).click();
  await dialog.getByLabel("Name").fill("Alex Renamed");
  await dialog.getByRole("button", { name: "Save Changes" }).click();
  await expect(page.getByRole("button", { name: "Account menu for Alex Renamed" })).toBeVisible();
  await expectNoSidewaysScroll(page);
});

test("streams", async ({ page }) => {
  await open(page, "/settings/streams");
  const dialog = page.getByRole("dialog");
  await page.getByRole("button", { name: "Create Stream" }).click();
  await dialog.getByLabel("Stream Name").fill("Bad Name");
  await dialog.getByRole("button", { name: "Create Stream" }).click();
  await expect(dialog).toBeVisible();
  await dialog.getByLabel("Stream Name").fill("motor_temp");
  await dialog.getByLabel("Retention Period").selectOption("180");
  await dialog.getByText("Paused", { exact: true }).click();
  await dialog.getByRole("button", { name: "Create Stream" }).click();
  const row = page.locator("tbody tr", { hasText: "motor_temp" });
  await expect(row).toContainText("180 days");
  await expect(row).toContainText("Paused");
  await page.getByRole("searchbox", { name: /telemetry streams/ }).fill("gps");
  await expect(page.locator("tbody tr")).toHaveCount(1);
});

test("metadata and session types", async ({ page }) => {
  await open(page, "/settings/metadata");
  const dialog = page.getByRole("dialog");
  await page.getByRole("button", { name: "Edit fleet_region" }).click();
  await dialog.getByText("Yes", { exact: true }).click();
  await dialog.getByRole("button", { name: "Save Changes" }).click();
  await expect(page.locator("tbody tr", { hasText: "fleet_region" })).toContainText("Yes");
  await open(page, "/settings/session-types");
  await expect(page.locator("tbody tr")).toHaveCount(5);
});

test("a new API key is shown once, then revoked", async ({ page }) => {
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page, "/settings/api-keys");
  const dialog = page.getByRole("dialog");
  await page.getByRole("button", { name: "Generate API Key" }).click();
  await dialog.getByLabel("Key Name").fill("Test key");
  await dialog.getByRole("button", { name: "Create Key" }).click();
  await expect(dialog.getByText("Copy your key now")).toBeVisible();
  const secret = await dialog.locator("code").innerText();
  expect(secret).toMatch(/^rv_live_[0-9a-f]{48}$/);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Copy Key" }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(secret);
  await dialog.getByRole("button", { name: "Done" }).click();
  await expect(page.locator("main")).not.toContainText(secret);
  await page.getByRole("button", { name: "Revoke Test key", exact: true }).click();
  await dialog.getByRole("button", { name: "Revoke Key" }).click();
  await expect(page.locator("tbody tr")).toHaveCount(4);
  await expectNoSidewaysScroll(page);
});
