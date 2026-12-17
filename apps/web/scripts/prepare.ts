import { execFileSync } from "node:child_process"
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from "node:fs"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { tokenCss } from "../../../packages/ui/src/tokens/generate.ts"
import { renderDocPageMarkdown, type DocSoundSummary } from "../lib/docs-markdown.ts"
import { flatDocItems } from "../lib/docs-navigation.ts"

const root = resolve(import.meta.dirname, "../../..")
const publicDir = resolve(root, "apps/web/public")

const workspaceDependencies: ReadonlyArray<readonly [pkg: string, outputs: readonly string[]]> = [
  ["@pipiu/core", ["packages/core/dist/index.js"]],
  ["@pipiu/react", ["packages/react/dist/index.js"]],
]

for (const [pkg, outputs] of workspaceDependencies) {
  if (outputs.some((file) => !existsSync(resolve(root, file)))) {
    execFileSync("pnpm", ["--filter", pkg, "build"], { cwd: root, stdio: "inherit" })
  }
}

function resolveConfiguredSiteUrl(): string | undefined {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (!raw) return undefined
  try {
    const parsed = new URL(raw)
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return undefined
    return parsed.toString().replace(/\/+$/, "")
  } catch {
    return undefined
  }
}

const coreEntryUrl = pathToFileURL(resolve(root, "packages/core/dist/index.js")).href
const coreModule = (await import(coreEntryUrl)) as { catalog: readonly DocSoundSummary[] }
const configuredSiteUrl = resolveConfiguredSiteUrl()

const docsPublicDir = resolve(publicDir, "docs")
mkdirSync(docsPublicDir, { recursive: true })
const expectedDocFilenames = new Set(flatDocItems.map((item) => `${item.id}.md`))
for (const existing of readdirSync(docsPublicDir)) {
  if (!expectedDocFilenames.has(existing) && existing.endsWith(".md")) {
    unlinkSync(resolve(docsPublicDir, existing))
  }
}
for (const item of flatDocItems) {
  const markdown = renderDocPageMarkdown(item.id, {
    siteUrl: configuredSiteUrl,
    sounds: coreModule.catalog,
  })
  writeFileSync(resolve(docsPublicDir, `${item.id}.md`), markdown)
}

const generatedTokensPath = resolve(root, "packages/ui/src/tokens/generated.css")
writeFileSync(generatedTokensPath, tokenCss())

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
  if (directory) {
    const expected = new Set(Object.keys(mapping))
    for (const file of readdirSync(target)) {
      if (!expected.has(file) && /\.(svg|png|ico)$/.test(file)) {
        unlinkSync(resolve(target, file))
      }
    }
  }
  for (const [destName, srcName] of Object.entries(mapping)) {
    copyFileSync(resolve(root, "brand", srcName), resolve(target, destName))
  }
}

copyFromDocs("components/fonts", "fonts", [
  "Geist.woff2",
  "Geist-OFL.txt",
  "GeistMono.woff2",
  "GeistMono-OFL.txt",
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

for (const requiredAsset of [
  "apps/web/styles/sound-icons.css",
  "packages/ui/src/tokens/generated.css",
  "apps/web/public/docs/introduction.md",
]) {
  const assetPath = resolve(root, requiredAsset)
  if (!existsSync(assetPath)) {
    throw new Error(`Missing required CSS asset before starting web app: ${requiredAsset}`)
  }
}
