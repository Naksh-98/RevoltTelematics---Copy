import { addSession, expect, expectNoSidewaysScroll, open, test } from "../support/test";

test.beforeEach(({ page, baseURL }) => addSession(page, baseURL));

test("filter, acknowledge and edit a rule", async ({ page }) => {
  await open(page, "/alerts");
  await page.getByRole("button", { name: "Filter Logs" }).click();
  await page.locator("section select").first().selectOption("Critical");
  await expect(page.locator("article")).toHaveCount(1);
  await page.locator("article").getByRole("button", { name: "Acknowledge" }).click();
  await expect(page.locator("article button:disabled").first()).toBeVisible();

  await page.getByRole("button", { name: "Edit Controller Thermal Runaway Guard" }).click();
  const threshold = page.locator("input[type=number]");
  await expect(threshold).toHaveValue("75");
  await threshold.fill("80");
  await page.getByRole("button", { name: "Save & Deploy Rule" }).click();
  const rule = page.locator("tr", { hasText: "Controller Thermal Runaway Guard" });
  await expect(rule).toContainText("80");
  await expect(rule).toContainText("30s");
  await expect(rule).toContainText("Slack #telemetry");
  await expect(rule).toContainText("Email Digest");
  await expectNoSidewaysScroll(page);
});

test("the open tab is in the URL, and an alert opens its device", async ({ page }) => {
  await open(page, "/alerts");
  await page.getByRole("button", { name: /Alert Rules & Triggers/ }).click();
  await expect(page).toHaveURL("/alerts?tab=rules");
  await page.getByRole("button", { name: /Alerts Dashboard/ }).click();
  await expect(page).toHaveURL("/alerts");
  await page.getByRole("button", { name: "View in Dashboard" }).first().click();
  await expect(page).toHaveURL(/\/dashboard\?device=/);
});
