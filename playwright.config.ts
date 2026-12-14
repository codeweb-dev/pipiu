import { mkdirSync } from "node:fs"
import { resolve } from "node:path"
import { defineConfig } from "@playwright/test"

// Keep Firefox's application data out of the protected macOS user profile.
const firefoxHome = resolve("node_modules/.cache/firefox-home")
if (process.platform === "darwin") {
  // Pre-create these so macOS doesn't mark the test cache as undeletable.
  for (const dir of ["Downloads", "Library/Application Support"]) {
    mkdirSync(resolve(firefoxHome, dir), { recursive: true })
  }
}

const baseURL = "http://127.0.0.1:4173"
export default defineConfig({
  testDir: "tests",
  use: { baseURL, colorScheme: "light" },
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    {
      name: "firefox",
      use: {
        browserName: "firefox",
        launchOptions:
          process.platform === "darwin" ? { env: { CFFIXED_USER_HOME: firefoxHome } } : undefined,
      },
    },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
  webServer: [
    {
      command: "python3 -m http.server 4173 --bind 127.0.0.1 --directory apps/web/out",
      url: baseURL,
      stderr: "ignore",
    },
    {
      command: "pnpm audio",
      url: "http://127.0.0.1:4174",
      stderr: "ignore",
      reuseExistingServer: process.env.PIPIU_REUSE_AUDIO === "1",
    },
  ],
})
