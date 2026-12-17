import type { DocPageDefinition } from "./types.ts"
import { code, docLink, strong, term } from "./types.ts"

export const gettingStartedPages: Record<
  "introduction" | "installation" | "quick-start" | "ai-integration",
  DocPageDefinition
> = {
  introduction: {
    id: "introduction",
    title: "Introduction",
    keywords: [
      "overview",
      "procedural",
      "web audio",
      "spatial",
      "asmr",
      "sounds",
      "wav",
      "open source",
    ],
    description: [
      "Pipiu is a free, open-source library of 24 ",
      term(
        "procedurally synthesized",
        "Generated in real time with the Web Audio API instead of loading MP3 or WAV files.",
      ),
      " UI sounds with native spatial audio and offline WAV export.",
    ],
    blocks: [
      { type: "demo", id: "intro-quick" },
      {
        type: "section",
        heading: "Why procedural UI audio",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Instead of hosting and preloading MP3 files, ",
              code("@pipiu/core"),
              " generates all 24 cues in real time with zero dependencies.",
            ],
          },
          {
            type: "list",
            items: [
              [
                strong("Zero audio files:"),
                " Synthesized with Web Audio oscillators, noise, and filters.",
              ],
              [
                strong([
                  term(
                    "Tree-shakeable",
                    "Unused sounds are removed from your bundle when you import single sound modules.",
                  ),
                  " imports:",
                ]),
                " Import only what you need, such as ",
                code("@pipiu/core/sounds/bubble"),
                ".",
              ],
              [
                strong("Native spatial audio:"),
                " Enabled by default via Web Audio ",
                term(
                  "HRTF",
                  "Head-Related Transfer Function. Models left/right direction, height, and depth in 3D space.",
                ),
                " ",
                code("PannerNode"),
                " with automatic stereo fallbacks.",
              ],
              [
                strong("Runtime shaping & WAV export:"),
                " Tune pitch, duration, delay, ADSR, and 2D placement live, or export 16-bit PCM WAV files.",
              ],
              [
                strong("SSR-safe & accessible:"),
                " Never touches ",
                code("window"),
                ", ",
                code("localStorage"),
                ", or ",
                code("AudioContext"),
                " on import. Audio unlocks lazily inside user gestures.",
              ],
            ],
          },
          {
            type: "callout",
            tone: "note",
            title: "Sounds only, not an icon library",
            content: [
              "Pipiu ships UI sounds and framework audio adapters only. Pair it with your own icons or controls. The 24 animated icons on this site are private visual demos.",
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Published packages (v0.1.0)",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Use ",
              code("@pipiu/core"),
              " for JavaScript, TypeScript, or plain HTML, or add a framework adapter:",
            ],
          },
          {
            type: "table",
            caption: "Official Pipiu v0.1.0 npm packages",
            columns: ["Package", "Environment", "Includes"],
            codeColumns: [0],
            rows: [
              {
                cells: [
                  "@pipiu/core",
                  "JS, TS, HTML / CDN",
                  "Core engine, 24 sounds, spatializer, DOM helpers, WAV export, browser bundles",
                ],
              },
              {
                cells: [
                  "@pipiu/react",
                  "React 18 & 19",
                  "PipiuProvider, useSound, usePipiuControls, usePipiu, SoundButton, SoundTrigger",
                ],
              },
              {
                cells: [
                  "@pipiu/next",
                  "Next.js 14+",
                  "SSR-safe PipiuAppProvider, PipiuNextProvider, localStorage sync, route cleanup",
                ],
              },
              {
                cells: [
                  "@pipiu/vue",
                  "Vue 3.3+",
                  "createPipiuPlugin, useSound, usePipiuControls, usePipiu, SoundButton, v-sound",
                ],
              },
              {
                cells: [
                  "@pipiu/nuxt",
                  "Nuxt 3 & 4",
                  "SSR-safe createPipiuNuxtPlugin, @pipiu/nuxt/plugin, route cleanup, composables, v-sound",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Next steps",
        blocks: [
          {
            type: "links",
            items: [
              {
                label: "Install Pipiu",
                href: "/docs/#installation",
                docId: "installation",
                emphasized: true,
                arrow: "right",
              },
              {
                label: "Quick Start",
                href: "/docs/#quick-start",
                docId: "quick-start",
              },
              {
                label: "Real-World Examples",
                href: "/docs/#examples",
                docId: "examples",
              },
              {
                label: "Sound Library",
                href: "/sounds/",
                useSoundLink: true,
              },
            ],
          },
        ],
      },
    ],
  },

  installation: {
    id: "installation",
    title: "Installation",
    keywords: ["install", "npm", "pnpm", "yarn", "bun", "cdn", "jsdelivr", "unpkg", "packages"],
    description: [
      "All five Pipiu packages (",
      code("0.1.0"),
      ") are live on npm. Pick your package manager below, or load a standalone CDN bundle in plain HTML.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Requirements",
        blocks: [
          {
            type: "list",
            items: [
              [strong("Runtime:"), " Node.js ", code("18+"), " with ESM support."],
              [
                strong("Browser:"),
                " Any modern browser with Web Audio (",
                code("AudioContext"),
                " or ",
                code("webkitAudioContext"),
                ").",
              ],
              [
                strong("Peers:"),
                " All adapters require ",
                code("@pipiu/core"),
                " plus their framework (",
                code("react ^18 || ^19"),
                ", ",
                code("next >=14"),
                ", ",
                code("vue ^3.3"),
                ", or ",
                code("nuxt ^3 || ^4"),
                "). ",
                code("@pipiu/next"),
                " includes ",
                code("@pipiu/react"),
                ".",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "JavaScript & TypeScript (Core)",
        headingTooltip:
          "Use @pipiu/core alone for vanilla JS, TypeScript, Svelte, Solid, Astro, or any custom app.",
        blocks: [
          {
            type: "install",
            packages: ["@pipiu/core"],
            label: "Install @pipiu/core",
          },
        ],
      },
      {
        type: "section",
        heading: "React",
        blocks: [
          {
            type: "install",
            packages: ["@pipiu/core", "@pipiu/react"],
            label: "Install @pipiu/core and @pipiu/react",
          },
        ],
      },
      {
        type: "section",
        heading: "Next.js",
        blocks: [
          {
            type: "install",
            packages: ["@pipiu/core", "@pipiu/next"],
            label: "Install @pipiu/core and @pipiu/next",
          },
        ],
      },
      {
        type: "section",
        heading: "Vue 3",
        blocks: [
          {
            type: "install",
            packages: ["@pipiu/core", "@pipiu/vue"],
            label: "Install @pipiu/core and @pipiu/vue",
          },
        ],
      },
      {
        type: "section",
        heading: "Nuxt 3 & 4",
        blocks: [
          {
            type: "install",
            packages: ["@pipiu/core", "@pipiu/nuxt"],
            label: "Install @pipiu/core and @pipiu/nuxt",
          },
        ],
      },
      {
        type: "section",
        heading: "No build step (CDN)",
        headingTooltip:
          'Load pipiu.mjs with <script type="module">, or load pipiu.global.js in a classic <script> tag for window.Pipiu.',
        blocks: [
          {
            type: "paragraph",
            content: [
              "Load self-contained browser bundles for ",
              code("@pipiu/core@0.1.0"),
              " directly from jsDelivr or unpkg:",
            ],
          },
          {
            type: "table",
            caption: "Verified browser CDN URLs for @pipiu/core@0.1.0",
            columns: ["Format", "CDN", "URL"],
            codeColumns: [2],
            rows: [
              {
                cells: [
                  "ES Module",
                  "jsDelivr",
                  "https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.mjs",
                ],
              },
              {
                cells: [
                  "ES Module",
                  "unpkg",
                  "https://unpkg.com/@pipiu/core@0.1.0/dist/browser/pipiu.mjs",
                ],
              },
              {
                cells: [
                  "Global (window.Pipiu)",
                  "jsDelivr",
                  "https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.global.js",
                ],
              },
              {
                cells: [
                  "Global (window.Pipiu)",
                  "unpkg",
                  "https://unpkg.com/@pipiu/core@0.1.0/dist/browser/pipiu.global.js",
                ],
              },
            ],
          },
          {
            type: "links",
            items: [
              {
                label: "No Build Step guide",
                href: "/docs/#no-build-step",
                docId: "no-build-step",
                arrow: "right",
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Official npm packages",
        blocks: [
          {
            type: "links",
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
      {
        type: "section",
        heading: "Next steps",
        blocks: [
          {
            type: "links",
            items: [
              {
                label: "Quick Start",
                href: "/docs/#quick-start",
                docId: "quick-start",
                emphasized: true,
                arrow: "right",
              },
              { label: "React", href: "/docs/#react", docId: "react" },
              { label: "Next.js", href: "/docs/#nextjs", docId: "nextjs" },
              { label: "Vue", href: "/docs/#vue", docId: "vue" },
              { label: "Nuxt", href: "/docs/#nuxt", docId: "nuxt" },
            ],
          },
        ],
      },
    ],
  },

  "quick-start": {
    id: "quick-start",
    title: "Quick Start",
    keywords: ["getting started", "first sound", "beginner", "click", "gesture", "mute"],
    description: [
      "Play your first spatial sound in minutes. Call ",
      code("play()"),
      " inside a click, tap, or key handler and pass the event for automatic 3D placement.",
    ],
    blocks: [
      { type: "demo", id: "quick-start" },
      {
        type: "section",
        heading: "1. Install @pipiu/core",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Install ",
              code("@pipiu/core"),
              ", or see ",
              docLink("Installation", "installation"),
              " for framework adapters:",
            ],
          },
          {
            type: "install",
            packages: ["@pipiu/core"],
            label: "Install @pipiu/core",
          },
        ],
      },
      {
        type: "section",
        heading: "2. Play inside a user gesture",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Browsers block audio until the user interacts. Pipiu ",
              term(
                "unlocks audio lazily",
                "AudioContext is created and resumed on the first play() inside a click, tap, or key handler, never on page load.",
              ),
              ", and ",
              code("spatialFromInteraction(event)"),
              " places the sound where the user clicked:",
            ],
          },
          {
            type: "code-tabs",
            ariaLabel: "Quick start examples by framework",
            tabs: [
              {
                id: "js",
                label: "JavaScript",
                language: "ts",
                filename: "src/main.ts",
                highlightLines: [4, 5, 6],
                code: `import { pipiu, spatialFromInteraction } from "@pipiu/core"

document.querySelector("#save-button")?.addEventListener("click", (event) => {
  void pipiu.play("bubble", {
    spatial: spatialFromInteraction(event),
  })
})`,
              },
              {
                id: "tree",
                label: "Single sound",
                language: "ts",
                filename: "src/bubble-button.ts",
                highlightLines: [1, 4],
                code: `import { bubble } from "@pipiu/core/sounds/bubble"
import { spatialFromInteraction } from "@pipiu/core"

button.addEventListener("click", (event) => {
  void bubble.play({
    pitch: 1.1,
    spatial: spatialFromInteraction(event),
  })
})`,
              },
              {
                id: "react",
                label: "React",
                language: "tsx",
                filename: "src/App.tsx",
                highlightLines: [5, 6],
                code: `import { PipiuProvider, SoundButton } from "@pipiu/react"

export function App() {
  return (
    <PipiuProvider>
      <SoundButton sound="bubble">Pop bubble</SoundButton>
    </PipiuProvider>
  )
}`,
              },
              {
                id: "nextjs",
                label: "Next.js",
                language: "tsx",
                filename: "app/components/save-button.tsx",
                highlightLines: [1, 6],
                code: `"use client"

import { SoundButton } from "@pipiu/next"

export function SaveButton() {
  return <SoundButton sound="success">Save changes</SoundButton>
}`,
              },
              {
                id: "vue",
                label: "Vue",
                language: "vue",
                filename: "src/components/PopButton.vue",
                highlightLines: [2, 6],
                code: `<script setup lang="ts">
import { SoundButton } from "@pipiu/vue"
</script>

<template>
  <SoundButton sound="bubble">Pop bubble</SoundButton>
</template>`,
              },
              {
                id: "html",
                label: "HTML (CDN)",
                language: "html",
                filename: "index.html",
                highlightLines: [1, 3, 4],
                code: `<button data-pipiu-sound="bubble">Pop bubble</button>
<script type="module">
  import { bindSounds } from "https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.mjs"
  bindSounds(document)
</script>`,
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "3. Add a mute toggle",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Always offer a mute control. ",
              code("toggleMute()"),
              " updates ",
              code("pipiu"),
              ", single-sound imports, and DOM helpers together:",
            ],
          },
          {
            type: "code",
            title: "src/sound-toggle.ts",
            language: "ts",
            highlightLines: [1, 5],
            code: `import { toggleMute } from "@pipiu/core"

const muteButton = document.querySelector<HTMLButtonElement>("#mute-toggle")
muteButton?.addEventListener("click", () => {
  const muted = toggleMute()
  muteButton.textContent = muted ? "Sound off" : "Sound on"
  muteButton.setAttribute("aria-pressed", String(muted))
})`,
          },
        ],
      },
      {
        type: "section",
        heading: "Common mistakes",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Playing on page load or in a timer:"),
                " Browsers block unprompted audio and Pipiu returns ",
                code('{ status: "blocked" }'),
                ". Trigger ",
                code("play()"),
                " from a click, tap, or key handler.",
              ],
              [
                strong("Audio-only feedback:"),
                " Always pair sounds with visible UI updates for muted or silent devices.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Next steps",
        blocks: [
          {
            type: "links",
            items: [
              {
                label: "React guide",
                href: "/docs/#react",
                docId: "react",
                emphasized: true,
                arrow: "right",
              },
              {
                label: "All 24 sounds",
                href: "/docs/#sound-library",
                docId: "sound-library",
              },
              {
                label: "Real-World Examples",
                href: "/docs/#examples",
                docId: "examples",
              },
              {
                label: "Spatial Audio",
                href: "/docs/#spatial-audio",
                docId: "spatial-audio",
              },
            ],
          },
        ],
      },
    ],
  },

  "ai-integration": {
    id: "ai-integration",
    title: "AI Integration",
    keywords: ["agents.md", "llms.txt", "chatgpt", "claude", "cursor", "codex", "antigravity"],
    description: [
      "Point AI coding assistants to ",
      term(
        "agents.md",
        "A Markdown integration guide written specifically for AI coding agents.",
        true,
      ),
      " or any ",
      code("/docs/<id>.md"),
      " page so they install the published ",
      code("0.1.0"),
      " packages accurately.",
    ],
    blocks: [
      {
        type: "section",
        heading: "One-prompt setup",
        blocks: [
          { type: "ai-prompt-card" },
          {
            type: "links",
            items: [
              {
                label: "View agents.md",
                href: "/agents.md",
                rawFile: true,
                emphasized: true,
                arrow: "right",
              },
              { label: "View llms.txt", href: "/llms.txt", rawFile: true },
              { label: "View llms-full.txt", href: "/llms-full.txt", rawFile: true },
            ],
          },
          {
            type: "paragraph",
            content: [
              "Works with Codex, Claude Code, Cursor, Antigravity, and other AI editors that can fetch Markdown.",
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Copy Page, ChatGPT, and Claude",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Use ",
              strong("Copy Page"),
              " at the top of any docs page to copy clean Markdown with code blocks and install commands. Open its menu for ",
              strong("View as Markdown"),
              " (",
              code("/docs/<id>.md"),
              "), ",
              strong("Open in ChatGPT"),
              ", ",
              strong("Open in Claude"),
              ", or ",
              strong("Copy AI prompt"),
              ".",
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "What agents.md includes",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Packages & CDN URLs:"),
                " All five ",
                code("0.1.0"),
                " packages, install commands, and verified jsDelivr/unpkg bundles.",
              ],
              [
                strong("Sound mapping:"),
                " All 24 ",
                code("SoundId"),
                " cues mapped to UI actions and silent states.",
              ],
              [
                strong("SSR & accessibility:"),
                " Spatial positioning, gesture unlock, mute controls, and reduced motion.",
              ],
              [
                strong("Product boundaries:"),
                " Keeps your app's icons and styles intact and never copies Pipiu's private website icons.",
              ],
            ],
          },
        ],
      },
    ],
  },
}
