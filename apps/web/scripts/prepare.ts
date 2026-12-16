import { copyFileSync, readdirSync, unlinkSync, mkdirSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { tokenCss } from "../../../packages/ui/src/tokens/generate.ts"

const root = resolve(import.meta.dirname, "../../..")
writeFileSync(resolve(root, "packages/ui/src/tokens/generated.css"), tokenCss())

function copy(source: string, directory: string, files: string[]) {
  const target = resolve(root, "apps/web/public", directory)
  mkdirSync(target, { recursive: true })
  for (const file of readdirSync(target)) {
    if (!files.includes(file) && /\.(woff2|txt|svg)$/.test(file)) unlinkSync(resolve(target, file))
  }
  for (const file of files) copyFileSync(resolve(root, "docs", source, file), resolve(target, file))
}
copy("foundations/brand", "branding", ["wordmark.svg", "lockup.svg", "favicon.svg", "profile.svg"])
copy("foundations/brand", "mascot", ["happy.svg", "listening.svg", "success.svg"])
copy("components/fonts", "fonts", [
  "GoogleSansFlex.woff2",
  "GoogleSansFlex-OFL.txt",
  "IBMPlexMono.woff2",
  "IBMPlexMono-OFL.txt",
])
