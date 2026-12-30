import { expect, test as base, type Page } from "@playwright/test";

export const EMAIL = "user@dummy.com";
export const PASSWORD = "User@123";

/** Stands in for Google's 4 MB icon font: fixed-width icons, so layout stays realistic. */
const ICON_CSS = ".material-symbols-outlined{display:inline-block;width:1em;overflow:hidden;white-space:nowrap}";

export const test = base.extend<{ allowedError: RegExp | null }>({
  /** An uncaught page error the test causes on purpose. */
  allowedError: [null, { option: true }],
  page: async ({ page, allowedError }, runTest) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => allowedError?.test(e.message) || errors.push(e.message));
    await page.route(/fonts\.googleapis\.com/, (route) => route.fulfill({ contentType: "text/css", body: ICON_CSS }));
    await page.route(/tile\.openstreetmap\.org/, (route) => route.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg"/>' }));
    await runTest(page);
    expect(errors, "uncaught errors in the page").toEqual([]);
  },
});
export { expect };

/** Open a page and wait until it reacts to clicks. */
export async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

/** Skip the login form. */
export const addSession = (page: Page, baseURL: string | undefined, token = "test-token") =>
  page.context().addCookies([{ name: "session", value: token, url: baseURL }]);

export async function signIn(page: Page, { email = EMAIL, password = PASSWORD } = {}) {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign In" }).click();
}

export async function expectNoSidewaysScroll(page: Page) {
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
}
