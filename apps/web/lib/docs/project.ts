import type { DocPageDefinition } from "./types.ts"
import { code, strong } from "./types.ts"

export const projectPages: Record<
  "license" | "contributing" | "changelog" | "github",
  DocPageDefinition
> = {
  license: {
    id: "license",
    title: "License",
    keywords: ["license", "mit", "ofl", "fonts", "brand", "icons", "exported audio", "legal"],
    description: [
      "Pipiu separates its open-source sound library code from exported audio permissions, brand and website-specific visual assets, and bundled fonts.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Sound library, exported sounds & visual assets",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Sound library & adapters (MIT):"),
                " the ",
                code("@pipiu/core"),
                " engine, framework adapters (",
                code("@pipiu/react"),
                ", ",
                code("@pipiu/next"),
                ", ",
                code("@pipiu/vue"),
                ", ",
                code("@pipiu/nuxt"),
                "), and technical documentation are licensed under the MIT License.",
              ],
              [
                strong("Exported audio:"),
                " use, modify, and include synthesized sounds in personal and commercial apps, games, sites, and prototypes. Standalone audio resale remains pending owner confirmation.",
              ],
              [
                strong("Brand & website visual assets:"),
                " the Pipiu name, primary logo, wordmark, sound mark icon, social cards, and the 24 custom animated icons used on the Pipiu website to demonstrate each sound are website-specific assets excluded from the public sound library (formal legal exclusion terms pending owner confirmation).",
              ],
              [
                strong("Fonts:"),
                " Geist and Geist Mono are self-hosted under the SIL Open Font License 1.1.",
              ],
            ],
          },
          {
            type: "links",
            topPadding: true,
            items: [
              {
                label: "Read License page",
                href: "/license/",
                useSoundLink: true,
                arrow: "right",
              },
              { label: "Terms of Use", href: "/terms/" },
              { label: "Privacy Policy", href: "/privacy/" },
            ],
          },
        ],
      },
    ],
  },

  contributing: {
    id: "contributing",
    title: "Contributing",
    keywords: ["contributing", "development", "monorepo", "pnpm", "checks", "pull request"],
    description: [
      "Contributions that improve accessibility, engine reliability, framework ergonomics, and documentation are welcome. See ",
      code("CONTRIBUTING.md"),
      " for the full workflow.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Local verification checks",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Pipiu uses a pinned pnpm workspace (",
              code("pnpm@12.29.0"),
              ") and strict TypeScript. Run the full static verification suite before opening a pull request:",
            ],
          },
          {
            type: "code",
            title: "terminal",
            language: "sh",
            code: `pnpm install --frozen-lockfile
python3 docs/components/sync.py --check
pnpm docs:check
pnpm format:check
pnpm lint
pnpm typecheck
pnpm build`,
          },
          {
            type: "links",
            topPadding: true,
            items: [
              {
                label: "Open repository on GitHub",
                href: "https://github.com/codeweb-dev/pipiu",
                external: true,
                arrow: "up-right",
              },
              {
                label: "Sponsor Pipiu on GitHub Sponsors",
                href: "https://github.com/sponsors/codeweb-dev",
                external: true,
                arrow: "up-right",
              },
            ],
          },
        ],
      },
    ],
  },

  changelog: {
    id: "changelog",
    title: "Changelog",
    keywords: ["changelog", "release", "0.1.0", "npm", "updates"],
    description: [
      "Official release notes and engineering milestones tracked in ",
      code("CHANGELOG.md"),
      ". Version ",
      code("0.1.0"),
      " of all five public sound packages is published on npm.",
    ],
    blocks: [
      {
        type: "section",
        heading: "0.1.0 — Official public npm release (2026-12-17)",
        blocks: [
          {
            type: "list",
            items: [
              [
                "Published all five public sound packages (",
                code("@pipiu/core"),
                ", ",
                code("@pipiu/react"),
                ", ",
                code("@pipiu/next"),
                ", ",
                code("@pipiu/vue"),
                ", and ",
                code("@pipiu/nuxt"),
                ") on npm at version ",
                code("0.1.0"),
                " under the MIT License, with GitHub Sponsors funding metadata and standalone CDN-ready browser bundles (",
                code("dist/browser/pipiu.mjs"),
                " and ",
                code("dist/browser/pipiu.global.js"),
                ").",
              ],
              [
                "Voiced all 24 procedural presets with ASMR-inspired tactile sound design, colored noise, bandpass sweeps, and refined spatial room intimacy.",
              ],
              [
                "Zero-dependency core Web Audio engine with 24 procedural presets, tree-shakeable ",
                code("@pipiu/core/sounds/<id>"),
                " modules, and native HRTF spatial audio.",
              ],
              [
                "Interactive Playground with ADSR, waveform, 2D spatial pad, and offline 16-bit PCM WAV export at 44.1 kHz and 48 kHz.",
              ],
              [
                "SSR-safe adapters for React, Next.js, Vue, Nuxt, TypeScript, and plain HTML via jsDelivr and unpkg, while keeping the website, internal UI, and website animated icons private.",
              ],
            ],
          },
          {
            type: "links",
            topPadding: true,
            items: [
              {
                label: "@pipiu/core",
                href: "https://www.npmjs.com/package/@pipiu/core",
                external: true,
                emphasized: true,
                arrow: "up-right",
              },
              {
                label: "@pipiu/react",
                href: "https://www.npmjs.com/package/@pipiu/react",
                external: true,
                arrow: "up-right",
              },
              {
                label: "@pipiu/next",
                href: "https://www.npmjs.com/package/@pipiu/next",
                external: true,
                arrow: "up-right",
              },
              {
                label: "@pipiu/vue",
                href: "https://www.npmjs.com/package/@pipiu/vue",
                external: true,
                arrow: "up-right",
              },
              {
                label: "@pipiu/nuxt",
                href: "https://www.npmjs.com/package/@pipiu/nuxt",
                external: true,
                arrow: "up-right",
              },
            ],
          },
        ],
      },
    ],
  },

  github: {
    id: "github",
    title: "GitHub",
    keywords: ["github", "repository", "monorepo", "npm", "source", "sponsors"],
    description: [
      "Explore the Pipiu monorepo, inspect the synthesis recipes, browse the published npm packages, or report an issue on GitHub.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Repository structure",
        blocks: [
          {
            type: "code",
            title: "workspace",
            language: "text",
            code: `packages/core     # Framework-independent engine, 24 sounds, spatializer, browser bundles
packages/react    # React hooks & components
packages/next     # SSR-safe Next.js provider & navigation cleanup
packages/vue      # Vue 3 plugin, composables, SoundButton, v-sound directive
packages/nuxt     # SSR-safe Nuxt 3/4 plugin, composables & directive
brand/            # Canonical no-mascot brand SVGs, favicons, social cards & guidelines
apps/web          # Studio website, Sound Library, Playground, Docs & internal sound demos`,
          },
        ],
      },
      {
        type: "section",
        heading: "Repository & npm packages",
        blocks: [
          {
            type: "links",
            items: [
              {
                label: "github.com/codeweb-dev/pipiu",
                href: "https://github.com/codeweb-dev/pipiu",
                external: true,
                emphasized: true,
                arrow: "up-right",
              },
              {
                label: "Sponsor on GitHub Sponsors",
                href: "https://github.com/sponsors/codeweb-dev",
                external: true,
                arrow: "up-right",
              },
              {
                label: "@pipiu/core on npm",
                href: "https://www.npmjs.com/package/@pipiu/core",
                external: true,
                arrow: "up-right",
              },
              {
                label: "@pipiu/react on npm",
                href: "https://www.npmjs.com/package/@pipiu/react",
                external: true,
                arrow: "up-right",
              },
              {
                label: "@pipiu/next on npm",
                href: "https://www.npmjs.com/package/@pipiu/next",
                external: true,
                arrow: "up-right",
              },
              {
                label: "@pipiu/vue on npm",
                href: "https://www.npmjs.com/package/@pipiu/vue",
                external: true,
                arrow: "up-right",
              },
              {
                label: "@pipiu/nuxt on npm",
                href: "https://www.npmjs.com/package/@pipiu/nuxt",
                external: true,
                arrow: "up-right",
              },
            ],
          },
        ],
      },
    ],
  },
}
