import { defineConfig, devices } from "@playwright/test";
import { BACKEND_URL } from "./tests/support/backend-url";

// Browser tests. They run against the production build: `npm run test:e2e` builds first.
const DEMO_PORT = 3100;
const LIVE_PORT = 3101;

const browser = { ...devices["Desktop Edge"], channel: "msedge", viewport: { width: 1440, height: 900 } };
const server = (port: number, env: Record<string, string>) => ({
  command: `npx next start -p ${port}`,
  url: `http://localhost:${port}/login`,
  // Tests change the demo data, so each run needs a fresh server.
  reuseExistingServer: false,
  env,
});

export default defineConfig({
  testDir: "./tests",
  tsconfig: "./tests/tsconfig.json",
  globalSetup: "./tests/support/fake-backend.ts",
  forbidOnly: Boolean(process.env.CI),
  // More browsers at once make a busy computer time out.
  workers: 2,
  expect: { timeout: 10_000 },
  reporter: "list",
  projects: [
    { name: "demo", testDir: "./tests/demo", use: { ...browser, baseURL: `http://localhost:${DEMO_PORT}` } },
    // One worker: these tests share the fake backend and switch how it behaves.
    { name: "live", testDir: "./tests/live", workers: 1, use: { ...browser, baseURL: `http://localhost:${LIVE_PORT}` } },
  ],
  webServer: [server(DEMO_PORT, { API_MODE: "mock" }), server(LIVE_PORT, { API_MODE: "live", API_BASE_URL: `${BACKEND_URL}/v1`, API_TIMEOUT_MS: "3000" })],
});
