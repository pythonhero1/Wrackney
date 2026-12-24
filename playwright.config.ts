import { defineConfig, devices } from "@playwright/test";

const args = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  workers: process.env.CI ? 2 : 3,
  fullyParallel: true,
  reporter: "list",
  use: { baseURL: "http://localhost:3300", launchOptions: { args } },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: { command: "npx next start -p 3300", url: "http://localhost:3300", reuseExistingServer: !process.env.CI },
});
