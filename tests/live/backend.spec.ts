import { createHash } from "node:crypto";
import { backendCalls, setBackend } from "../support/backend";
import { addSession, expect, open, test } from "../support/test";

const TOKEN = "token-for-tests";

test.beforeEach(async ({ page, baseURL }) => {
  await setBackend("ok");
  await addSession(page, baseURL, TOKEN);
  page.on("dialog", (dialog) => dialog.accept());
});

test("sends the token to the backend, never to the browser", async ({ page }) => {
  await open(page, "/devices");
  await expect(page.getByText("DEV-88349-X").first()).toBeVisible();
  const calls = await backendCalls();
  expect(calls.map((c) => c.path)).toContain("/devices");
  for (const call of calls) expect(call.auth).toBe(`Bearer ${TOKEN}`);
  expect(await page.content()).not.toMatch(/localhost:4100|token-for-tests/);
});

test("creates a device and sends a command", async ({ page }) => {
  await open(page, "/devices");
  await page.getByRole("button", { name: "Create Device" }).click();
  const drawer = page.getByRole("dialog");
  for (const [name, value] of Object.entries({ imei: "864920048190001", name: "T1", serial: "S1", vin: "ME4JF50E9P1048821" })) await drawer.locator(`[name=${name}]`).fill(value);
  for (const name of ["state", "city"]) {
    const field = drawer.locator(`[name=${name}]`);
    if ((await field.evaluate((el) => el.tagName)) === "SELECT") await field.selectOption({ index: 0 });
    else await field.fill("X");
  }
  await drawer.locator("button[type=submit]").click();
  await expect(page.getByText("DEV-90001-N").first()).toBeVisible();
  await open(page, "/devices");
  await expect(page.getByText("DEV-90001-N").first()).toBeVisible();
  await page.getByRole("button", { name: "Update Firmware" }).click();
  await expect(page.getByText(/Firmware update queued for 1/)).toBeVisible();
});

test("dashboard asks for the device and range, and keeps polling", async ({ page }) => {
  await open(page, "/dashboard?device=DEV-55419-B");
  await expect(page.getByRole("heading", { name: /DEV-55419-B/ })).toBeVisible();
  await page.getByRole("button", { name: "24h" }).click();
  await expect.poll(async () => (await backendCalls()).some((c) => c.search === "?range=24h")).toBe(true);
  const before = (await backendCalls()).length;
  await expect.poll(async () => (await backendCalls()).length, { timeout: 9000 }).toBeGreaterThan(before);
  await open(page, "/dashboard?device=NOPE");
  await expect(page.getByRole("heading", { name: "Not found" })).toBeVisible();
});

test("retries failed reads but not failed writes", async ({ page }) => {
  await setBackend("flaky");
  await open(page, "/alerts");
  await expect(page.getByText("BMS Cell Voltage Delta").first()).toBeVisible();
  await setBackend("flaky");
  await page.getByRole("button", { name: "Acknowledge" }).first().click();
  await expect(page.getByText("could not complete this request")).toBeVisible();
  expect((await backendCalls()).filter((c) => c.method === "POST")).toHaveLength(1);
});

test("explains an ended session and a timeout on writes", async ({ page }) => {
  await open(page, "/alerts");
  const acknowledge = page.getByRole("button", { name: "Acknowledge" }).first();
  await setBackend("expired-writes");
  await acknowledge.click();
  await expect(page.getByText("session has ended")).toBeVisible();
  await setBackend("slow-writes");
  await acknowledge.click();
  await expect(page.getByText("Cannot reach the server")).toBeVisible();
});

test.describe("backend down", () => {
  // React #419: the server could not render the page, so the browser shows the error page.
  test.use({ allowedError: /React error #419/ });

  test("shows an error page without backend details, and recovers", async ({ page }) => {
    await setBackend("down");
    await open(page, "/devices");
    await expect(page.getByText("Could not load this page")).toBeVisible();
    await expect(page.getByRole("link", { name: "Dashboard" })).toBeVisible();
    expect(await page.content()).not.toContain("INTERNAL DETAIL");
    await setBackend("ok");
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByText("DEV-88349-X").first()).toBeVisible();
  });
});

test("uploads 5 MB firmware and schedules it", async ({ page }) => {
  const buffer = Buffer.alloc(5 * 1024 * 1024, 7);
  await open(page, "/actions");
  await page.getByRole("button", { name: "Upload Firmware Binary" }).click();
  await page.locator("input[name=version]").fill("v9.9.9");
  await page.locator('input[accept=".bin,.hex"]').setInputFiles({ name: "fw.bin", mimeType: "application/octet-stream", buffer });
  await page.getByRole("button", { name: "Upload & Deploy" }).click();
  const sha256 = createHash("sha256").update(buffer).digest("hex");
  await expect(page.locator("tr", { hasText: "v9.9.9" }).locator("td[title]").first()).toHaveAttribute("title", sha256);
  await page.getByRole("button", { name: "Schedule New Action" }).click();
  await expect(page.getByRole("dialog").locator("select[name=firmware]")).toContainText("v9.9.9");
  await page.getByRole("button", { name: /Confirm & Dispatch/ }).click();
  await expect(page.getByText("ACT-2025-0896").first()).toBeVisible();
});
