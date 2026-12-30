import { expect, expectNoSidewaysScroll, open, signIn, test } from "../support/test";

const session = async (page: import("@playwright/test").Page) => (await page.context().cookies()).find((c) => c.name === "session");

test("signed-out visitor returns to the page they asked for", async ({ page }) => {
  await open(page, "/alerts?x=1");
  await expect(page).toHaveURL("/login?next=%2Falerts%3Fx%3D1");
  await signIn(page);
  await expect(page).toHaveURL("/alerts?x=1");
  expect(await session(page)).toMatchObject({ httpOnly: true, secure: true, sameSite: "Lax", expires: -1 });
});

test("sign-in and / both open Devices", async ({ page }) => {
  await open(page, "/");
  await expect(page).toHaveURL("/login");
  await signIn(page);
  await expect(page).toHaveURL("/devices");
  await open(page, "/");
  await expect(page).toHaveURL("/devices");
});

test("wrong password keeps the email and clears the password", async ({ page }) => {
  await open(page, "/login");
  await page.getByLabel("Remember this device").check();
  await signIn(page, { password: "wrong" });
  await expect(page.getByText("Email or password is incorrect")).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveValue("user@dummy.com");
  await expect(page.getByLabel("Password", { exact: true })).toHaveValue("");
  await expect(page.getByLabel("Remember this device")).toBeChecked();
});

test("password can be shown", async ({ page }) => {
  await open(page, "/login");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute("type", "text");
});

test("remember this device keeps the session for 30 days", async ({ page }) => {
  await open(page, "/login");
  await page.getByLabel("Remember this device").check();
  await signIn(page);
  await expect(page).toHaveURL("/devices");
  expect((await session(page))?.expires).toBeGreaterThan(Date.now() / 1000 + 29 * 86400);
});

for (const next of ["//evil.test", "/\\evil.test", "https://evil.test", "/.//evil.test"]) {
  test(`sign-in does not redirect to ${next}`, async ({ page }) => {
    await open(page, `/login?next=${encodeURIComponent(next)}`);
    await signIn(page);
    await expect(page).toHaveURL("/devices");
  });
}

test("sign out ends the session, also for the back button", async ({ page }) => {
  await open(page, "/login");
  await signIn(page);
  await expect(page).toHaveURL("/devices");
  await page.getByRole("button", { name: /Account menu/ }).click();
  await page.getByRole("button", { name: "Sign Out" }).click();
  await expect(page).toHaveURL("/login");
  expect(await session(page)).toBeUndefined();
  await page.goBack();
  await expect(page).toHaveURL(/\/login/);
});

test("forgot password does not say whether the account exists", async ({ page }) => {
  await open(page, "/login");
  await page.getByRole("link", { name: "Forgot password?" }).click();
  await page.getByLabel("Work Email").fill("nobody@example.com");
  await page.getByRole("button", { name: "Send Reset Instructions" }).click();
  await expect(page.getByText("If an account matches nobody@example.com")).toBeVisible();
  await page.getByRole("link", { name: "Back to Sign In" }).click();
  await expect(page).toHaveURL("/login");
  await expectNoSidewaysScroll(page);
});
