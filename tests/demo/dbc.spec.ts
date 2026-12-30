import { readFile } from "node:fs/promises";
import { addSession, expect, expectNoSidewaysScroll, open, test } from "../support/test";

test.beforeEach(({ page, baseURL }) => addSession(page, baseURL));

const SEED = "Custom_Diagnostic_UDS_OBD2.dbc";
const file = (name: string, text: string) => ({ name, mimeType: "text/plain", buffer: Buffer.from(text) });
const VALID = file(
  "mine.dbc",
  'VERSION "9.1"\nBO_ 291 Test_Msg: 8 ECU\n SG_ Speed : 0|12@1+ (0.1,0) [0|400] "km/h" X\n SG_ Mode m2 : 12|4@1- (1,-5) [-5|1.5E+1] "" X\n SG_ broken\n',
);
const INVALID = file("empty.dbc", "hello");

test("upload, view, edit, replace, download and delete", async ({ page }) => {
  await open(page, "/dbc-parser");
  const row = (name: string) => page.locator("tr", { hasText: name });
  const dialog = page.getByRole("dialog");
  const choose = async (name: string, option: string) => {
    await page.getByRole("button", { name: `Options for ${name}` }).click();
    await page.getByRole("menuitem", { name: option, exact: true }).click();
  };

  await page.getByRole("button", { name: `Options for ${SEED}` }).click();
  await expect(page.getByRole("menuitem")).toHaveCount(6);
  await expect(page.getByRole("menu")).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toBeHidden();

  await choose(SEED, "View Parsed DBC");
  await expect(dialog.getByText("0x18FF50E1")).toBeVisible();
  await page.keyboard.press("Escape");

  const downloading = page.waitForEvent("download");
  await choose(SEED, "Download DBC File");
  const download = await downloading;
  expect(download.suggestedFilename()).toBe(SEED);
  const seedText = await readFile(await download.path(), "utf8");
  expect(seedText).toContain("BO_ 2566869217 BMS_Telemetry_1: 8");

  await page.getByRole("button", { name: /Upload New DBC/ }).click();
  const upload = dialog.locator("input[type=file]");
  const save = page.getByRole("button", { name: /Save & Deploy/ });
  await expect(save).toBeDisabled();
  await upload.setInputFiles(INVALID);
  await expect(page.getByText("No CAN messages (BO_) found")).toBeVisible();
  await expect(save).toBeDisabled();
  await upload.setInputFiles(VALID);
  await expect(page.getByText("Parsed 1 messages, 2 signals")).toBeVisible();
  await page.locator("input[name=platform]").fill("Test EV");
  await save.click();
  await expect(row("mine.dbc")).toContainText("1 Msgs");

  await choose("mine.dbc", "View Parsed DBC");
  for (const text of ["0x123", "Speed", "-5 / 15", "1 malformed"]) await expect(dialog).toContainText(text);
  await page.keyboard.press("Escape");

  await choose("mine.dbc", "View / Edit DBC");
  const source = page.locator("textarea");
  await source.fill(`${await source.inputValue()}\nBO_ 292 Second: 4 ECU\n`);
  await dialog.locator("input").first().fill("renamed.dbc");
  await page.getByRole("button", { name: "Save Changes" }).click();
  await expect(row("renamed.dbc")).toContainText("2 Msgs");

  const replace = async (upload: ReturnType<typeof file>) => {
    const choosing = page.waitForEvent("filechooser");
    await choose("renamed.dbc", "Update DBC File");
    await (await choosing).setFiles(upload);
  };
  await replace(INVALID);
  await expect(page.getByText("empty.dbc has no CAN messages")).toBeVisible();
  await expect(row("renamed.dbc")).toContainText("2 Msgs");
  await replace(file(SEED, seedText));
  await expect(row("renamed.dbc")).toContainText("4 Msgs");

  for (const name of ["renamed.dbc", "Ather_450X_Gen3_CAN20B.dbc", "Hero_Vida_V1_Telemetry_v2.1.dbc", "Ola_S1_Pro_CAN_Matrix_rev4.dbc", SEED]) {
    await choose(name, "Delete DBC");
    await page.getByRole("button", { name: "Delete DBC", exact: true }).click();
    await expect(dialog).toBeHidden();
  }
  await expect(page.getByText("No DBC files yet")).toBeVisible();
  await expectNoSidewaysScroll(page);
});
