import { existsSync, statSync } from "node:fs"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(import.meta.dirname, "../../..")

function assertNonEmptyFile(relPath: string) {
  const fullPath = resolve(root, relPath)
  if (!existsSync(fullPath)) {
    throw new Error(`Missing required build output: ${relPath}`)
  }
  if (statSync(fullPath).size <= 0) {
    throw new Error(`Build output is empty: ${relPath}`)
  }
}

// Exercise the actual ESM entry points from the consumer's workspace without browser globals.
for (const name of [
  "window",
  "document",
  "localStorage",
  "AudioContext",
  "OfflineAudioContext",
  "webkitAudioContext",
]) {
  Object.defineProperty(globalThis, name, {
    configurable: true,
    get() {
      throw new Error("Browser global accessed on import: " + name)
    },
  })
}

for (const name of [
  "@pipiu/core",
  "@pipiu/core/sounds",
  "@pipiu/core/sounds/bubble",
  "@pipiu/react",
]) {
  await import(name)
}

for (const name of ["@pipiu/ui/styles.css"]) {
  const resolvedPath = fileURLToPath(import.meta.resolve(name))
  if (statSync(resolvedPath).size <= 0) {
    throw new Error("Resolved CSS export is empty: " + name)
  }
}

await import("../../../packages/next/dist/index.js")

const requiredPackageOutputs = [
  "packages/core/dist/index.js",
  "packages/core/dist/index.d.ts",
  "packages/core/dist/sounds/index.js",
  "packages/core/dist/sounds/index.d.ts",
  "packages/core/dist/browser/pipiu.mjs",
  "packages/core/dist/browser/pipiu.global.js",
  "packages/react/dist/index.js",
  "packages/react/dist/index.d.ts",
  "packages/next/dist/index.js",
  "packages/next/dist/index.d.ts",
  "packages/next/dist/navigation.js",
  "packages/next/dist/navigation.d.ts",
  "packages/vue/dist/index.js",
  "packages/vue/dist/index.d.ts",
  "packages/nuxt/dist/index.js",
  "packages/nuxt/dist/index.d.ts",
  "packages/nuxt/dist/plugin.js",
  "packages/nuxt/dist/plugin.d.ts",
]

for (const output of requiredPackageOutputs) {
  assertNonEmptyFile(output)
}

const requiredStaticOutputs = [
  "apps/web/out/index.html",
  "apps/web/out/sounds/index.html",
  "apps/web/out/playground/index.html",
  "apps/web/out/demo/index.html",
  "apps/web/out/demo/projects/index.html",
  "apps/web/out/demo/tasks/index.html",
  "apps/web/out/demo/team/index.html",
  "apps/web/out/demo/inbox/index.html",
  "apps/web/out/demo/settings/index.html",
  "apps/web/out/docs/index.html",
  "apps/web/out/sponsor/index.html",
  "apps/web/out/terms/index.html",
  "apps/web/out/privacy/index.html",
  "apps/web/out/license/index.html",
  "apps/web/out/404.html",
  "apps/web/out/agents.md",
  "apps/web/out/llms.txt",
  "apps/web/out/llms-full.txt",
  "apps/web/out/docs/introduction.md",
  "apps/web/out/robots.txt",
  "apps/web/out/sitemap.xml",
  "apps/web/out/manifest.webmanifest",
  "apps/web/out/og-image.png",
  "apps/web/out/favicon.ico",
  "apps/web/out/videos/pipiu-launch.mp4",
]

for (const output of requiredStaticOutputs) {
  assertNonEmptyFile(output)
}

console.log(
  `OK: Verified SSR-safe exports, ${requiredPackageOutputs.length} package build artifacts, and ${requiredStaticOutputs.length} static export outputs.`,
)
export {}
