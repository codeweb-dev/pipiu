import { copyFileSync, mkdirSync, readdirSync, rmSync, unlinkSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { tokenCss } from "../../../packages/ui/src/tokens/generate.ts"

const root = resolve(import.meta.dirname, "../../..")
const publicDir = resolve(root, "apps/web/public")

writeFileSync(resolve(root, "packages/ui/src/tokens/generated.css"), tokenCss())

// Remove retired mascot public directory if present from earlier phases.
rmSync(resolve(publicDir, "mascot"), { recursive: true, force: true })

function copyFromDocs(source: string, directory: string, files: string[]) {
  const target = resolve(publicDir, directory)
  mkdirSync(target, { recursive: true })
  for (const file of readdirSync(target)) {
    if (!files.includes(file) && /\.(woff2|txt|svg)$/.test(file)) unlinkSync(resolve(target, file))
  }
  for (const file of files) copyFileSync(resolve(root, "docs", source, file), resolve(target, file))
}

function copyBrandFiles(directory: string, mapping: Record<string, string>) {
  const target = directory ? resolve(publicDir, directory) : publicDir
  mkdirSync(target, { recursive: true })
  for (const [destName, srcName] of Object.entries(mapping)) {
    copyFileSync(resolve(root, "brand", srcName), resolve(target, destName))
  }
}

copyFromDocs("components/fonts", "fonts", [
  "Geist.woff2",
  "Geist-OFL.txt",
  "IBMPlexMono.woff2",
  "IBMPlexMono-OFL.txt",
])

copyBrandFiles("brand", {
  "pipiu-icon.svg": "pipiu-icon.svg",
  "pipiu-wordmark.svg": "pipiu-wordmark.svg",
  "pipiu-logo.svg": "pipiu-logo.svg",
  "pipiu-logo-inverted.svg": "pipiu-logo-inverted.svg",
})

copyBrandFiles("branding", {
  "favicon.svg": "pipiu-icon.svg",
})

copyBrandFiles("", {
  "icon.svg": "pipiu-icon.svg",
  "favicon.ico": "favicon.ico",
  "favicon-16x16.png": "favicon-16x16.png",
  "favicon-32x32.png": "favicon-32x32.png",
  "apple-icon.png": "apple-icon.png",
  "icon-192.png": "icon-192.png",
  "icon-512.png": "icon-512.png",
  "icon-maskable-512.png": "icon-maskable-512.png",
  "og-image.png": "og-image.png",
  "og-sounds.png": "og-sounds.png",
  "og-playground.png": "og-playground.png",
  "og-docs.png": "og-docs.png",
  "twitter-image.png": "twitter-image.png",
})
