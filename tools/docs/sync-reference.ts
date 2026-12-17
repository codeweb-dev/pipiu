import { existsSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"

type PresetRecord = {
  id: string
  name: string
  category: string
  description: string
  defaults: { duration: number }
  spatial: { label: string }
}

type CoreModule = {
  catalog: readonly PresetRecord[]
  pipiu: {
    configuration: {
      volume: number
      muted: boolean
      maxPolyphony: number
      overlap: boolean
      spatial: boolean
    }
  }
  [key: string]: unknown
}

type PackageManifest = {
  name: string
  version: string
  private?: boolean
  publishConfig?: {
    access?: string
  }
  peerDependencies?: Record<string, string>
}

const root = resolve(import.meta.dirname, "../..")

const workspaceDirs = ["core", "react", "next", "vue", "nuxt"] as const

const adapterExpectedSymbols: Record<string, readonly string[]> = {
  "@pipiu/react": [
    "PipiuProvider",
    "usePipiu",
    "useSound",
    "usePipiuControls",
    "SoundButton",
    "SoundTrigger",
  ],
  "@pipiu/next": [
    "PipiuAppProvider",
    "PipiuNextProvider",
    "createNextSoundHandler",
    "isServer",
    "isBrowser",
  ],
  "@pipiu/vue": [
    "PipiuPlugin",
    "createPipiuPlugin",
    "useSound",
    "usePipiuControls",
    "usePipiu",
    "SoundButton",
    "vSound",
  ],
  "@pipiu/nuxt": [
    "createPipiuNuxtPlugin",
    "pipiuNuxtModule",
    "useSound",
    "usePipiuControls",
    "SoundButton",
    "vSound",
  ],
}

function readUtf8(relPath: string): string {
  return readFileSync(resolve(root, relPath), "utf8")
}

function loadManifests(): PackageManifest[] {
  return workspaceDirs.map(
    (dir) => JSON.parse(readUtf8(`packages/${dir}/package.json`)) as PackageManifest,
  )
}

async function loadCore(): Promise<CoreModule> {
  const distPath = resolve(root, "packages/core/dist/index.js")
  if (!existsSync(distPath)) {
    throw new Error(
      `Missing built core entry at ${distPath}. Run "pnpm build:packages" before running docs:check.`,
    )
  }
  return (await import(pathToFileURL(distPath).href)) as CoreModule
}

function formatSoundsTable(catalog: readonly PresetRecord[]): string {
  const header =
    "| ID | Name | Category | Default Duration | Description | Spatial Profile |\n| --- | --- | --- | --- | --- | --- |"
  const rows = catalog.map(
    (item) =>
      `| \`${item.id}\` | ${item.name} | ${item.category} | ${item.defaults.duration} ms | ${item.description} | ${item.spatial.label} |`,
  )
  return `${header}\n${rows.join("\n")}`
}

function formatPackagesTable(manifests: readonly PackageManifest[]): string {
  const header = "| Package | Version | Private | Peers |\n| --- | --- | --- | --- |"
  const rows = manifests.map((pkg) => {
    const peers = pkg.peerDependencies
      ? Object.entries(pkg.peerDependencies)
          .map(([k, v]) => `${k}@${v}`)
          .join(", ")
      : "None"
    return `| \`${pkg.name}\` | \`${pkg.version}\` | \`${Boolean(pkg.private)}\` | ${peers} |`
  })
  return `${header}\n${rows.join("\n")}`
}

async function run() {
  const mode = process.argv.includes("--print") ? "print" : "check"
  const core = await loadCore()
  const manifests = loadManifests()

  if (mode === "print") {
    console.log("## 24 Sounds\n")
    console.log(formatSoundsTable(core.catalog))
    console.log("\n## Workspace Packages\n")
    console.log(formatPackagesTable(manifests))
    return
  }

  const agentsMd = readUtf8("apps/web/public/agents.md")
  const llmsTxt = readUtf8("apps/web/public/llms.txt")
  const llmsFullTxt = readUtf8("apps/web/public/llms-full.txt")
  const apiRefMd = readUtf8("docs/API_REFERENCE.md")

  const errors: string[] = []

  if (core.catalog.length !== 24) {
    errors.push(`Expected 24 sounds in catalog, found ${core.catalog.length}.`)
  }

  // 1. Verify all 24 sound IDs, durations, and descriptions
  for (const sound of core.catalog) {
    const durationText = `${sound.defaults.duration} ms`
    for (const [docName, content] of [
      ["apps/web/public/agents.md", agentsMd],
      ["apps/web/public/llms.txt", llmsTxt],
      ["apps/web/public/llms-full.txt", llmsFullTxt],
    ] as const) {
      if (!content.includes(`\`${sound.id}\``)) {
        errors.push(`${docName} is missing sound ID \`${sound.id}\`.`)
      }
    }

    for (const [docName, content] of [
      ["apps/web/public/agents.md", agentsMd],
      ["apps/web/public/llms-full.txt", llmsFullTxt],
    ] as const) {
      if (!content.includes(durationText)) {
        errors.push(`${docName} is missing duration "${durationText}" for \`${sound.id}\`.`)
      }
      if (!content.includes(sound.description)) {
        errors.push(
          `${docName} is missing catalog description "${sound.description}" for \`${sound.id}\`.`,
        )
      }
    }
  }

  // 2. Verify all 5 public package names, versions, access config, and private workspace boundaries
  const privateManifestPaths = [
    "package.json",
    "apps/web/package.json",
    "packages/ui/package.json",
  ] as const
  for (const relPath of privateManifestPaths) {
    const manifest = JSON.parse(readUtf8(relPath)) as PackageManifest
    if (manifest.private !== true) {
      errors.push(`${relPath} must remain "private": true.`)
    }
  }

  for (const pkg of manifests) {
    if (pkg.private) {
      errors.push(`Public package "${pkg.name}" unexpectedly has "private": true in package.json.`)
    }
    if (pkg.publishConfig?.access !== "public") {
      errors.push(`Public package "${pkg.name}" must set publishConfig.access to "public".`)
    }
    for (const [docName, content] of [
      ["apps/web/public/agents.md", agentsMd],
      ["apps/web/public/llms.txt", llmsTxt],
      ["apps/web/public/llms-full.txt", llmsFullTxt],
      ["docs/API_REFERENCE.md", apiRefMd],
    ] as const) {
      if (!content.includes(pkg.name)) {
        errors.push(`${docName} is missing package "${pkg.name}".`)
      }
      if (!content.includes(pkg.version)) {
        errors.push(`${docName} is missing version "${pkg.version}" for "${pkg.name}".`)
      }
      if (pkg.private && !content.includes('"private": true')) {
        errors.push(
          `${docName} does not document current "private": true status for "${pkg.name}".`,
        )
      }
      if (!pkg.private && content.includes('"private": true')) {
        errors.push(
          `${docName} still mentions '"private": true' even though "${pkg.name}" is prepared for public release.`,
        )
      }
    }
  }

  // 3. Verify all core runtime exports are documented in agents.md and docs/API_REFERENCE.md
  const coreExportKeys = Object.keys(core).filter((key) => key !== "default")
  for (const symbol of coreExportKeys) {
    if (!agentsMd.includes(symbol)) {
      errors.push(`apps/web/public/agents.md is missing core export "${symbol}".`)
    }
    if (!apiRefMd.includes(symbol)) {
      errors.push(`docs/API_REFERENCE.md is missing core export "${symbol}".`)
    }
  }

  // 4. Verify adapter symbols
  for (const [pkgName, symbols] of Object.entries(adapterExpectedSymbols)) {
    for (const symbol of symbols) {
      if (!agentsMd.includes(symbol)) {
        errors.push(`apps/web/public/agents.md is missing ${pkgName} symbol "${symbol}".`)
      }
      if (!apiRefMd.includes(symbol)) {
        errors.push(`docs/API_REFERENCE.md is missing ${pkgName} symbol "${symbol}".`)
      }
    }
  }

  // 5. Verify default configuration values in agents.md
  const cfg = core.pipiu.configuration
  if (!agentsMd.includes(`volume: ${cfg.volume}`)) {
    errors.push(`apps/web/public/agents.md is missing default volume (${cfg.volume}).`)
  }
  if (!agentsMd.includes(`maxPolyphony: ${cfg.maxPolyphony}`)) {
    errors.push(`apps/web/public/agents.md is missing default maxPolyphony (${cfg.maxPolyphony}).`)
  }

  if (errors.length > 0) {
    console.error("Reference documentation sync check failed:\n")
    for (const err of errors) {
      console.error(`- ${err}`)
    }
    process.exit(1)
  }

  console.log(
    `OK: Verified ${core.catalog.length} sounds, ${manifests.length} packages, and ${coreExportKeys.length} core exports across docs.`,
  )
}

void run().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error))
  process.exit(1)
})
