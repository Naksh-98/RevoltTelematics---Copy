import { readFile } from "node:fs/promises";
import type { Page } from "@playwright/test";
import { addSession, expect, expectNoSidewaysScroll, open, test } from "../support/test";

test.beforeEach(({ page, baseURL }) => addSession(page, baseURL));

const dialogOf = (page: Page) => page.getByRole("dialog");
const panel = (page: Page, name: string) => page.getByRole("region", { name, exact: true });

async function createDashboard(page: Page, kind: "One device" | "Whole fleet" = "One device") {
  const name = `Board ${crypto.randomUUID().slice(0, 8)}`;
  await open(page, "/dashboard");
  await page.getByRole("button", { name: "New Dashboard" }).click();
  await dialogOf(page).getByLabel("Name").fill(name);
  await dialogOf(page).getByText(kind).click();
  await dialogOf(page).getByRole("button", { name: "Create Dashboard" }).click();
  await expect(page.getByRole("heading", { name })).toBeVisible();
  return name;
}

async function addPanel(page: Page, type: string, title: string, fill?: () => Promise<void>) {
  const dialog = dialogOf(page);
  await page.getByRole("button", { name: /^Add (First )?Panel$/ }).first().click();
  await dialog.getByRole("group", { name: "Panel Type" }).locator("label", { hasText: type }).click();
  await dialog.getByLabel(/^Title/).fill(title);
  await fill?.();
  await dialog.getByRole("button", { name: "Add Panel" }).click();
  await expect(dialog).toBeHidden();
  await expect(panel(page, title)).toBeVisible();
}

test("switch between the default and a custom dashboard", async ({ page }) => {
  await open(page, "/dashboard?device=DEV-55419-B");
  await page.getByRole("button", { name: /Switch dashboard, now Vehicle Overview/ }).click();
  await page.getByRole("link", { name: "Battery & Thermal" }).click();
  await expect(page).toHaveURL("/dashboard/battery-and-thermal?device=DEV-55419-B");
  await expect(page.getByLabel("Device:")).toHaveValue("DEV-55419-B");
  await expect(page.getByText("City: Chennai")).toBeVisible();
  await expect(panel(page, "State of charge")).toContainText("%");

  const chart = panel(page, "Temperatures");
  await expect(chart).toContainText("Upper limit 65 °C");
  await chart.getByRole("group").focus();
  await page.keyboard.press("ArrowLeft");
  for (const label of ["Motor temperature", "Controller temperature", "Pack temperature"]) await expect(chart.getByRole("status")).toContainText(label);

  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download Temperatures as CSV" }).click();
  const csv = await readFile(await (await downloading).path(), "utf8");
  expect(csv.split("\r\n")).toHaveLength(62);
  expect(csv).toContain("time,Motor temperature (°C),Controller temperature (°C),Pack temperature (°C)");

  await page.getByRole("button", { name: "24h", exact: true }).click();
  await expect(page).toHaveURL(/range=24h/);
  await page.getByLabel("Device:").selectOption("DEV-61803-D");
  await expect(page).toHaveURL(/device=DEV-61803-D&range=24h/);
  await expectNoSidewaysScroll(page);
});

test("a page that loads slower than the refresh interval still opens", async ({ page }) => {
  test.slow();
  await open(page, "/dashboard");
  await page.route(/\/dashboard\/battery-and-thermal\?/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 6000));
    await route.continue().catch(() => {});
  });
  await page.getByRole("button", { name: /Switch dashboard/ }).click();
  await page.getByRole("link", { name: "Battery & Thermal" }).click();
  await expect(page.getByRole("heading", { name: "Battery & Thermal" })).toBeVisible({ timeout: 30_000 });
});

test("build a device dashboard with every kind of panel", async ({ page }) => {
  test.slow();
  await page.route("https://status.example.com/**", (route) => route.fulfill({ contentType: "text/html", body: "<p>Embedded page</p>" }));
  await createDashboard(page);
  const dialog = dialogOf(page);
  await expect(page.getByText("This dashboard is empty")).toBeVisible();

  await addPanel(page, "Line chart", "Heat", async () => {
    await expect(dialog.getByRole("button", { name: "Add Panel" })).toBeDisabled();
    await dialog.getByLabel("Motor temperature").check();
    // One axis, so one unit.
    await expect(dialog.getByLabel("State of charge")).toBeDisabled();
    await dialog.getByLabel("Pack temperature").check();
    await dialog.getByLabel("Lower Limit Line").fill("5");
    await dialog.getByLabel("Shade below the line").check();
  });
  await expect(panel(page, "Heat")).toContainText("Lower limit 5 °C");

  await addPanel(page, "Bar chart", "Speed by mode", async () => {
    await dialog.getByRole("radio", { name: "Speed km/h" }).check();
    await dialog.getByLabel("One Bar For Each").selectOption({ label: "Ride mode" });
  });
  await expect(panel(page, "Speed by mode").getByRole("img", { name: /^Eco: .* km\/h/ })).toBeVisible();

  await addPanel(page, "Histogram", "Spread", async () => {
    await dialog.getByRole("radio", { name: "Speed km/h" }).check();
    await dialog.getByLabel("Number of Bars").fill("6");
  });
  await expect(panel(page, "Spread").getByRole("img")).toHaveCount(6);

  await addPanel(page, "Single value", "Readings in Sport", async () => {
    await dialog.getByRole("radio", { name: "Speed km/h" }).check();
    await dialog.getByLabel("Calculation").selectOption({ label: "Count" });
    await dialog.getByRole("button", { name: "Add Filter" }).click();
    await dialog.getByLabel("Filter 1 field").selectOption({ label: "Ride mode" });
    await dialog.getByLabel("Filter 1 comparison").selectOption({ label: "is" });
    await dialog.getByLabel("Filter 1 value").selectOption({ label: "Sport" });
    await dialog.getByLabel("Text After").fill("times");
  });
  const inSport = Number((await panel(page, "Readings in Sport").locator("p > span").first().textContent())?.trim());
  expect(inSport).toBeGreaterThan(0);
  expect(inSport).toBeLessThan(61);

  await addPanel(page, "Gauge", "Volts", async () => {
    await dialog.getByLabel("Pack voltage").check();
    await expect(dialog.getByLabel("Gauge End")).toHaveValue("58");
    await dialog.getByLabel("Motor temperature").check();
    await expect(dialog.getByLabel("Gauge End")).toHaveValue("80");
    await dialog.getByLabel("Pack voltage").check();
  });
  await addPanel(page, "Table", "Height", async () => {
    await dialog.getByLabel("Altitude").check();
    await dialog.getByLabel("Satellites").check();
    await dialog.getByLabel("Whole numbers as hexadecimal").check();
  });
  await expect(panel(page, "Height").locator("tbody tr")).toHaveCount(61);
  await expect(panel(page, "Height").locator("tbody")).toContainText("0x");

  await addPanel(page, "State timeline", "Modes", async () => {
    await dialog.getByLabel("Ride mode").check();
    await dialog.getByLabel("Click a state to open its time range").check();
  });
  await addPanel(page, "LED", "Lights", async () => {
    await dialog.getByLabel("Ignition").check();
    await dialog.getByLabel("Charging").check();
  });
  await expect(panel(page, "Lights")).toContainText(/Ignition(On|Off)/);
  await addPanel(page, "Locate devices", "Position");
  await panel(page, "Position").getByRole("button", { name: /^Show DEV-/ }).click();
  await expect(panel(page, "Position")).toContainText("City: Bangalore");
  await addPanel(page, "Track device", "Trip");
  await expect(panel(page, "Trip")).toContainText(/Distance: \d+\.\d km/);
  await addPanel(page, "Sessions", "Drives", async () => {
    await expect(dialog.getByLabel("Session Type").getByRole("option", { name: "Drive Cycle" })).toBeAttached();
    await dialog.getByRole("checkbox", { name: "Speed km/h" }).check();
  });
  await expect(panel(page, "Drives").locator("tbody tr")).toHaveCount(5);
  await addPanel(page, "Alerts", "Problems", () => dialog.getByLabel("Severity").selectOption("Critical").then(() => {}));
  await expect(panel(page, "Problems")).toContainText("BMS Cell Voltage Delta");
  await addPanel(page, "Logs", "Lines");
  await panel(page, "Lines").getByLabel("Search logs").fill("no such line");
  await expect(panel(page, "Lines")).toContainText("No matching lines");
  await addPanel(page, "Stream status", "Pipes", () => dialog.getByLabel("ota_diagnostics").check());
  await expect(panel(page, "Pipes")).toContainText("Active: 0 of 1");
  await addPanel(page, "Text", "Note", async () => {
    await dialog.getByLabel("Text", { exact: true }).last().fill("<b>Call the hub</b>");
    await dialog.getByLabel("Text Size").selectOption("large");
  });
  await expect(page.getByText("<b>Call the hub</b>")).toBeVisible();
  await addPanel(page, "Web page", "Status page", async () => {
    await dialog.getByLabel("Page Address").fill("http://status.example.com/");
    await expect(dialog.getByRole("button", { name: "Add Panel" })).toBeDisabled();
    await dialog.getByLabel("Page Address").fill("https://status.example.com/");
  });
  await expect(panel(page, "Status page").frameLocator("iframe").getByText("Embedded page")).toBeVisible();
  await expect(page.getByRole("region")).toHaveCount(16);

  // A click on a state opens just that period.
  await panel(page, "Modes").getByRole("button", { name: /^Open / }).first().click();
  await expect(page).toHaveURL(/range=\d+-\d+/);

  await panel(page, "Heat").getByRole("button", { name: "Enlarge Heat" }).click();
  expect((await panel(page, "Heat").boundingBox())?.width).toBe(1440);
  await page.keyboard.press("Escape");
  await expect(panel(page, "Heat").getByRole("button", { name: "Enlarge Heat" })).toBeVisible();
  await expectNoSidewaysScroll(page);
});

test("arrange, clone, restore and delete", async ({ page }) => {
  const name = await createDashboard(page);
  const dialog = dialogOf(page);
  await addPanel(page, "Gauge", "Volts", () => dialog.getByLabel("Pack voltage").check());
  await addPanel(page, "Gauge", "Charge", () => dialog.getByLabel("State of charge").check());

  await page.getByRole("button", { name: "Edit Panels" }).click();
  await page.getByRole("button", { name: "Move Charge earlier" }).click();
  await expect(page.getByRole("region").first()).toHaveAccessibleName("Charge");
  await page.getByRole("button", { name: "Edit Volts" }).click();
  await dialog.getByLabel(/^Title/).fill("Pack");
  await dialog.getByRole("button", { name: "Save Panel" }).click();
  await page.getByRole("button", { name: "Clone Pack" }).click();
  await expect(panel(page, "Pack (copy)")).toBeVisible();
  await page.getByRole("button", { name: "Delete Charge" }).click();
  await dialog.getByRole("button", { name: "Delete Panel" }).click();
  await expect(page.getByRole("region")).toHaveCount(2);

  await page.getByRole("button", { name: "Version history" }).click();
  await expect(dialog.getByRole("listitem")).toHaveCount(7);
  await dialog.getByLabel("Name of version 3").fill("Two gauges");
  await dialog.getByLabel("Name of version 3").press("Enter");
  await expect(page.getByText("Version renamed")).toBeVisible();
  await dialog.getByRole("listitem").filter({ has: page.getByLabel("Name of version 3") }).getByRole("button", { name: "Restore" }).click();
  await expect(dialog).toBeHidden();
  await expect(panel(page, "Volts")).toBeVisible();
  await expect(panel(page, "Charge")).toBeVisible();

  await page.getByRole("button", { name: "Dashboard settings" }).click();
  await dialog.getByLabel("Name").fill(`${name} renamed`);
  await dialog.getByRole("group", { name: "Filter Devices By" }).getByLabel("City").check();
  await dialog.getByRole("group", { name: "Show Device Details" }).getByLabel("Firmware").check();
  await dialog.getByRole("group", { name: "Links to Other Dashboards" }).getByLabel("Fleet Overview").check();
  await dialog.getByLabel("Keep the time range fixed").check();
  await dialog.getByRole("button", { name: "Save Changes" }).click();
  await expect(page.getByRole("heading", { name: `${name} renamed` })).toBeVisible();
  await expect(page.getByRole("button", { name: "24h", exact: true })).toBeHidden();
  await expect(page.getByText(/Firmware: v/)).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Linked dashboards" }).getByRole("link", { name: "Fleet Overview" })).toHaveAttribute("target", "_blank");
  await page.getByLabel("City:").selectOption("Pune");
  await expect(page.getByLabel("Device:")).toHaveValue("DEV-77210-C");

  await open(page, page.url());
  await expect(page.getByRole("region").first()).toHaveAccessibleName("Volts");
  await page.getByRole("button", { name: "Clone dashboard" }).click();
  await dialog.getByRole("button", { name: "Create Copy" }).click();
  await expect(page.getByRole("heading", { name: `Copy of ${name} renamed` })).toBeVisible();
  await expect(page.getByRole("region")).toHaveCount(2);

  await page.getByRole("button", { name: "Delete dashboard" }).click();
  await expect(dialog.getByRole("button", { name: "Delete Dashboard" })).toBeDisabled();
  await dialog.getByRole("textbox").fill(`Copy of ${name} renamed`);
  await dialog.getByRole("button", { name: "Delete Dashboard" }).click();
  await expect(page).toHaveURL(/\/dashboard\?device=/);
  await page.getByRole("button", { name: /Switch dashboard/ }).click();
  const list = page.getByRole("navigation", { name: "Dashboards" });
  await expect(list.getByRole("link", { name: `${name} renamed` })).toHaveCount(1);
  await expect(list.getByRole("link", { name: `Copy of ${name}` })).toHaveCount(0);
});

test("names must be unique", async ({ page }) => {
  await open(page, "/dashboard");
  await page.getByRole("button", { name: "New Dashboard" }).click();
  await dialogOf(page).getByLabel("Name").fill("battery & thermal");
  await dialogOf(page).getByRole("button", { name: "Create Dashboard" }).click();
  await expect(page.getByText("battery & thermal already exists")).toBeVisible();
});

test("fleet dashboard: filter, pulse and map", async ({ page }) => {
  await open(page, "/dashboard/fleet-overview");
  await expect(page.getByLabel("Device:")).toBeHidden();
  await expect(panel(page, "Where devices are")).toContainText("5 devices on the map");
  await expect(panel(page, "Average speed by city").getByRole("img", { name: /^Pune: / })).toBeVisible();

  await panel(page, "Device pulse").getByRole("button", { name: /Under a day/ }).click();
  await expect(dialogOf(page).getByRole("link", { name: "DEV-77210-C" })).toHaveAttribute("href", "/dashboard?device=DEV-77210-C");
  const downloading = page.waitForEvent("download");
  await dialogOf(page).getByRole("button", { name: "Download Details" }).click();
  expect(await readFile(await (await downloading).path(), "utf8")).toContain("DEV-77210-C,Ultraviolette F77 Spec");
  await dialogOf(page).getByRole("button", { name: "Close" }).click();

  await page.getByLabel("City:").selectOption("Pune");
  await expect(page).toHaveURL(/meta\.city=Pune/);
  await expect(panel(page, "Where devices are")).toContainText("1 device on the map");
  await expect(panel(page, "Average speed by city").getByRole("img")).toHaveCount(1);
  await expectNoSidewaysScroll(page);
});

test("fleet dashboards offer only panels that suit a fleet", async ({ page }) => {
  await createDashboard(page, "Whole fleet");
  await page.getByRole("button", { name: "Add First Panel" }).click();
  const types = dialogOf(page).getByRole("group", { name: "Panel Type" });
  await expect(types.getByText("Device pulse")).toBeVisible();
  await expect(types.getByText("Gauge")).toHaveCount(0);
});

test("custom time ranges can be saved, reused and removed", async ({ page }) => {
  await createDashboard(page);
  const dialog = dialogOf(page);
  const custom = page.getByRole("button", { name: "Custom time range" });
  await addPanel(page, "Table", "Speeds", () => dialog.getByRole("checkbox", { name: "Speed km/h" }).check());

  await custom.click();
  await dialog.getByRole("button", { name: "Time Ago" }).click();
  await dialog.getByLabel("From").selectOption("15m");
  await dialog.getByLabel("To").selectOption("30m");
  await expect(dialog.getByRole("button", { name: "Apply" })).toBeDisabled();
  await dialog.getByLabel("From").selectOption("45m");
  await dialog.getByLabel("Save As").fill("Just before");
  await dialog.getByRole("button", { name: "Apply" }).click();
  await expect(page).toHaveURL(/range=45m-30m/);
  await expect(custom).toHaveText(/Just before/);

  await page.getByRole("button", { name: "1h", exact: true }).click();
  await expect(page).toHaveURL(/range=1h/);
  await custom.click();
  await dialog.getByRole("button", { name: "Just before", exact: true }).click();
  await expect(page).toHaveURL(/range=45m-30m/);
  await custom.click();
  await dialog.getByRole("button", { name: "Remove Just before" }).click();
  await expect(dialog.getByRole("button", { name: "Just before", exact: true })).toBeHidden();

  // Dates are read in the workspace's timezone: 10:00 in India is 04:30 UTC.
  await dialog.getByLabel("From").fill("2026-01-05T10:00");
  await dialog.getByLabel("To").fill("2026-01-05T12:00");
  await dialog.getByRole("button", { name: "Apply" }).click();
  await expect(page).toHaveURL(new RegExp(`range=${Date.UTC(2026, 0, 5, 4, 30)}-${Date.UTC(2026, 0, 5, 6, 30)}`));
  await expect(panel(page, "Speeds").locator("tbody")).toContainText("05 Jan, 12:00:00");
});

test("a broken time range in the address falls back to the default", async ({ page }) => {
  await open(page, "/dashboard/battery-and-thermal?range=zzz");
  await expect(panel(page, "Pack voltage")).toContainText("Last 6h");
});

test("compare two devices side by side", async ({ page }) => {
  await open(page, "/dashboard/battery-and-thermal?device=DEV-88349-X");
  await page.getByRole("link", { name: "Compare" }).click();
  const [left, right] = ["Left side", "Right side"].map((name) => page.getByRole("group", { name }));
  await expect(left.getByLabel("Device:")).toHaveValue("DEV-88349-X");
  await right.getByLabel("Device:").selectOption("DEV-55419-B");
  await expect(page).toHaveURL(/device=DEV-88349-X&device2=DEV-55419-B/);
  await right.getByRole("button", { name: "24h", exact: true }).click();
  await expect(page).toHaveURL(/range2=24h/);
  await expect(right.getByRole("region", { name: "Pack voltage" })).toContainText("Last 24h");
  await expect(left.getByRole("region", { name: "Pack voltage" })).toContainText("Last 6h");
  await expectNoSidewaysScroll(page);
});

test("a view-only dashboard has no edit buttons", async ({ page }) => {
  await open(page, "/dashboard/quality-review");
  await expect(page.getByText("View only")).toBeVisible();
  await expect(panel(page, "Cell voltage delta")).toBeVisible();
  for (const name of ["Add Panel", "Edit Panels", "Dashboard settings", "Version history", "Delete dashboard"]) await expect(page.getByRole("button", { name })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Clone dashboard" })).toBeVisible();
});

test("unknown dashboard", async ({ page }) => {
  await open(page, "/dashboard/nope");
  await expect(page.getByRole("heading", { name: "Not found" })).toBeVisible();
});
