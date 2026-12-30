import { backendCalls, setBackend } from "../support/backend";
import { addSession, expect, open, signIn, test } from "../support/test";

test.beforeEach(async () => {
  await setBackend("ok");
});

test("uses the token the backend issued", async ({ page }) => {
  await open(page, "/login");
  await signIn(page, { password: "wrong" });
  await expect(page.getByText("Email or password is incorrect")).toBeVisible();
  await signIn(page);
  await expect(page).toHaveURL("/devices");
  const token = (await page.context().cookies()).find((c) => c.name === "session")?.value;
  await expect.poll(async () => (await backendCalls()).find((c) => c.path === "/me")?.auth).toBe(`Bearer ${token}`);
  for (const call of (await backendCalls()).filter((c) => c.path === "/auth/login")) expect(call.auth).toBeNull();
  expect(await page.content()).not.toContain(token);
});

test("a forged next-action header gets no data", async ({ request }) => {
  const response = await request.get("/devices", { headers: { "next-action": "x" }, maxRedirects: 0 });
  expect(await response.text()).not.toContain("DEV-88349");
  expect((await backendCalls()).map((c) => c.path)).not.toContain("/devices");
});

test("an expired token opens the login page", async ({ page, baseURL }) => {
  await addSession(page, baseURL);
  await setBackend("expired");
  await open(page, "/devices");
  await expect(page).toHaveURL("/login?expired=1");
  await expect(page.getByText("Your session has ended")).toBeVisible();
});

test("login page tells when the backend has problems", async ({ page }) => {
  await setBackend("unhealthy");
  await open(page, "/login");
  await expect(page.getByText("System Status: Unavailable")).toBeVisible();
  await setBackend("down");
  await signIn(page);
  await expect(page.getByText("could not complete this request")).toBeVisible();
});

test("signing out works while the backend is down", async ({ page }) => {
  await open(page, "/login");
  await signIn(page);
  await expect(page).toHaveURL("/devices");
  await setBackend("down");
  await page.getByRole("button", { name: /Account menu/ }).click();
  await page.getByRole("button", { name: "Sign Out" }).click();
  await expect(page).toHaveURL("/login");
  expect((await page.context().cookies()).map((c) => c.name)).not.toContain("session");
});
