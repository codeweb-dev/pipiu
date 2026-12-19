import type { DocPageDefinition } from "./types.ts"
import { code, extLink, strong } from "./types.ts"

export const projectPages: Record<
  "license" | "contributing" | "changelog" | "github",
  DocPageDefinition
> = {
  license: {
    id: "license",
    title: "License",
    keywords: ["license", "mit", "ofl", "fonts", "brand", "icons", "exported audio", "legal"],
    description: [
      "How Pipiu licenses its sound packages, exported audio, self-hosted fonts, and website brand assets.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Summary",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Packages & docs (MIT):"),
                " ",
                code("@pipiu/core"),
                ", ",
                code("@pipiu/react"),
                ", ",
                code("@pipiu/next"),
                ", ",
                code("@pipiu/vue"),
                ", ",
                code("@pipiu/nuxt"),
                ", and technical documentation are MIT-licensed.",
              ],
              [
                strong("Exported audio:"),
                " Free to use and edit in personal and commercial apps, games, sites, and prototypes. Standalone audio resale remains pending owner confirmation.",
              ],
              [
                strong("Brand & website visuals:"),
                " The Pipiu name, logo, wordmark, social cards, and the 24 website animated icons are website-only assets excluded from the public sound library (formal legal terms pending owner confirmation).",
              ],
              [strong("Fonts:"), " Geist and Geist Mono are self-hosted under SIL OFL 1.1."],
            ],
          },
          {
            type: "links",
            topPadding: true,
            items: [
              {
                label: "License page",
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
    keywords: [
      "contributing",
      "community",
      "discussions",
      "issues",
      "development",
      "monorepo",
      "pnpm",
      "checks",
      "pull request",
    ],
    description: [
      "Pull requests improving accessibility, engine reliability, framework ergonomics, and docs are welcome. See ",
      code("CONTRIBUTING.md"),
      ".",
    ],
    blocks: [
      {
        type: "section",
        heading: "Community & issues",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Questions, feature requests, sound suggestions & feedback:"),
                " Join ",
                extLink("GitHub Discussions", "https://github.com/codeweb-dev/pipiu/discussions"),
                ".",
              ],
              [
                strong("Reproducible bugs:"),
                " Open a report with reproduction steps in ",
                extLink("GitHub Issues", "https://github.com/codeweb-dev/pipiu/issues"),
                ".",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Local checks",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Pipiu uses ",
              code("pnpm@12.29.0"),
              " and strict TypeScript. Run these checks before opening a PR:",
            ],
          },
          {
            type: "code",
            title: "terminal",
            language: "sh",
            code: `pnpm install --frozen-lockfile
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
                label: "GitHub repository",
                href: "https://github.com/codeweb-dev/pipiu",
                external: true,
                arrow: "up-right",
              },
              {
                label: "GitHub Sponsors",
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
    keywords: ["changelog", "release", "0.1.1", "0.1.0", "npm", "updates"],
    description: [
      "Release notes tracked in ",
      code("CHANGELOG.md"),
      ". All five public packages are prepared at ",
      code("0.1.1"),
      " (",
      code("0.1.0"),
      " is currently published on npm).",
    ],
    blocks: [
      {
        type: "section",
        heading: "0.1.1: Audio engine reliability and performance audit (2026-12-19)",
        blocks: [
          {
            type: "list",
            items: [
              [
                "Fixed concurrent ",
                code("AudioContext"),
                " unlocking by deduplicating pending ",
                code("resume()"),
                " calls behind a shared promise and preventing synchronous ",
                code("statechange"),
                " re-entrancy races.",
              ],
              [
                "Improved audio recovery after browser interruptions (",
                code("suspended"),
                ", ",
                code("interrupted"),
                ", ",
                code("closed"),
                ", ",
                code("visibilitychange"),
                ", ",
                code("pagehide"),
                ", and bfcache ",
                code("pageshow"),
                ").",
              ],
              [
                "Added configurable ",
                code('"hrtf"'),
                " (default), ",
                code('"stereo"'),
                ", and ",
                code('"off"'),
                " spatial audio modes via ",
                code("spatialMode"),
                ", ",
                code("spatial.mode"),
                ", and ",
                code("data-pipiu-spatial"),
                ".",
              ],
              [
                "Improved audio node cleanup and polyphony management, fixed negative gain ramps on delayed voices, preserved all 24 original sound presets, and improved browser compatibility handling.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "0.1.0: Official public npm release (2026-12-17)",
        blocks: [
          {
            type: "list",
            items: [
              [
                "Published ",
                code("@pipiu/core"),
                ", ",
                code("@pipiu/react"),
                ", ",
                code("@pipiu/next"),
                ", ",
                code("@pipiu/vue"),
                ", and ",
                code("@pipiu/nuxt"),
                " at ",
                code("0.1.0"),
                " (MIT) with standalone browser bundles (",
                code("dist/browser/pipiu.mjs"),
                ", ",
                code("dist/browser/pipiu.global.js"),
                ").",
              ],
              [
                "Voiced all 24 procedural cues with ASMR-inspired synthesis and native HRTF spatial audio.",
              ],
              [
                "Added tree-shakeable ",
                code("@pipiu/core/sounds/<id>"),
                " modules and offline 16-bit PCM WAV export at 44.1 kHz and 48 kHz.",
              ],
              [
                "Shipped the interactive Playground, Sound Library, and developer docs while keeping the website and animated icons private.",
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
    keywords: [
      "github",
      "repository",
      "monorepo",
      "npm",
      "source",
      "sponsors",
      "community",
      "discussions",
      "issues",
    ],
    description: [
      "Browse the Pipiu monorepo, join GitHub Discussions, report bugs in Issues, and explore published npm packages.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Repository layout",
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
brand/            # Canonical brand SVGs, favicons, social cards & guidelines
apps/web          # Studio website, Sound Library, Playground, Docs & internal sound demos`,
          },
        ],
      },
      {
        type: "section",
        heading: "Community & support",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Questions, feature requests, sound suggestions & feedback:"),
                " Start or join a conversation in ",
                extLink("GitHub Discussions", "https://github.com/codeweb-dev/pipiu/discussions"),
                ".",
              ],
              [
                strong("Reproducible bugs:"),
                " Report the affected package, environment, and reproduction steps in ",
                extLink("GitHub Issues", "https://github.com/codeweb-dev/pipiu/issues"),
                ".",
              ],
              [
                strong("Security vulnerabilities:"),
                " Report privately through ",
                extLink(
                  "GitHub Security Advisories",
                  "https://github.com/codeweb-dev/pipiu/security/advisories/new",
                ),
                ".",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Links",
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
                label: "GitHub Sponsors",
                href: "https://github.com/sponsors/codeweb-dev",
                external: true,
                arrow: "up-right",
              },
              {
                label: "@pipiu/core",
                href: "https://www.npmjs.com/package/@pipiu/core",
                external: true,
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
}
