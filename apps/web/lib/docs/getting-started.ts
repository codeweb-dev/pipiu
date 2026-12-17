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
      "Pipiu is a free, open-source UI sound library of 24 ",
      term(
        "procedurally synthesized",
        "Sounds are generated mathematically in real time with the Web Audio API instead of downloading MP3 or WAV files.",
      ),
      ", ASMR-inspired cues with native Web Audio spatial audio and offline 16-bit PCM WAV export.",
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
              "Traditional UI sound sets ship dozens of MP3 or WAV files that you have to host, preload, cache-bust, and re-export whenever you want a softer pitch or shorter tail. Pipiu replaces audio asset management with lightweight synthesis recipes inside a zero-dependency TypeScript core (",
              code("@pipiu/core"),
              ").",
            ],
          },
          {
            type: "list",
            items: [
              [
                strong("Zero audio files to host:"),
                " all 24 cues are generated mathematically using Web Audio oscillators, colored noise, and filters.",
              ],
              [
                strong([
                  term(
                    "Tree-shakeable",
                    "Unused sounds are automatically excluded from your final production bundle when you import a single sound module.",
                  ),
                  " single-sound imports:",
                ]),
                " import just ",
                code("@pipiu/core/sounds/bubble"),
                " or ",
                code("@pipiu/core/sounds/click"),
                " so your bundle ships only what you use.",
              ],
              [
                strong("Native spatial audio:"),
                " enabled by default through Web Audio ",
                term(
                  "HRTF",
                  "Head-Related Transfer Function — models how human ears perceive direction, height, and depth in 3D space.",
                ),
                " ",
                code("PannerNode"),
                " with automatic ",
                code("StereoPannerNode"),
                " and equal-power fallbacks.",
              ],
              [
                strong("Real-time shaping & WAV export:"),
                " adjust pitch, duration, delay, ADSR envelope, waveform, and 2D spatial position at runtime—or render the exact same sound offline to a 16-bit PCM WAV file.",
              ],
              [
                strong("SSR-safe & accessible by default:"),
                " importing any Pipiu package never touches ",
                code("window"),
                ", ",
                code("document"),
                ", ",
                code("localStorage"),
                ", or ",
                code("AudioContext"),
                ". Audio unlocks lazily inside user gestures and respects global mute controls.",
              ],
            ],
          },
          {
            type: "callout",
            tone: "note",
            title: "Sounds only, not an icon library",
            content: [
              "Pipiu distributes UI sounds and framework audio adapters only. Pair Pipiu with any icon library (such as Lucide, Heroicons, or custom SVGs) or native controls. The 24 animated icons shown on this website are private visual demos used solely to illustrate each sound.",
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
              "Start with ",
              code("@pipiu/core"),
              " for JavaScript, TypeScript, or plain HTML, and add a framework adapter when using React, Next.js, Vue 3, or Nuxt 3/4:",
            ],
          },
          {
            type: "table",
            caption: "Official Pipiu v0.1.0 npm packages",
            columns: ["Package", "Environment", "Key Features"],
            codeColumns: [0],
            rows: [
              {
                cells: [
                  "@pipiu/core",
                  "JS, TS, HTML / CDN",
                  "Zero-dependency engine, 24 sounds, spatializer, DOM helpers, WAV export, browser bundles",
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
                  "Next.js 14+ (App & Pages)",
                  "SSR-safe PipiuAppProvider, PipiuNextProvider, localStorage hydration, route cleanup",
                ],
              },
              {
                cells: [
                  "@pipiu/vue",
                  "Vue 3.3+",
                  "createPipiuPlugin, useSound, usePipiuControls, usePipiu, SoundButton, v-sound directive",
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
                label: "Quick Start (3-minute guide)",
                href: "/docs/#quick-start",
                docId: "quick-start",
              },
              {
                label: "Real-World Examples",
                href: "/docs/#examples",
                docId: "examples",
              },
              {
                label: "Browse Sound Library",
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
      "All five public Pipiu sound packages (",
      code("0.1.0"),
      ") are published on npm. Choose your package manager once—Pipiu remembers your preference across documentation pages—or load the standalone browser bundles directly from jsDelivr or unpkg.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Requirements",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Runtime / Bundler:"),
                " Node.js ",
                code("18+"),
                " with ES modules support (Vite, Next.js, Nuxt, Rollup, esbuild, Webpack 5, Bun, or native browser ESM).",
              ],
              [
                strong("Browser:"),
                " Any modern desktop or mobile browser supporting the Web Audio API (",
                code("AudioContext"),
                " or ",
                code("webkitAudioContext"),
                ").",
              ],
              [
                strong("Peer dependencies:"),
                " Every framework adapter requires ",
                code("@pipiu/core"),
                " alongside its framework peer (",
                code("react ^18 || ^19"),
                ", ",
                code("next >=14"),
                ", ",
                code("vue ^3.3"),
                ", or ",
                code("nuxt ^3 || ^4"),
                "). ",
                code("@pipiu/next"),
                " installs ",
                code("@pipiu/react"),
                " automatically.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "JavaScript & TypeScript (Core)",
        headingTooltip:
          "Install @pipiu/core alone when building with vanilla JavaScript, TypeScript, Svelte, Solid, Astro, or any custom frontend.",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Install the zero-dependency core engine, all 24 procedural sounds, DOM helpers, spatializer, and offline WAV exporter:",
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
        heading: "React",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Install ",
              code("@pipiu/core"),
              " and ",
              code("@pipiu/react"),
              " for React 18 or 19 hooks, ",
              code("PipiuProvider"),
              ", and accessible trigger components:",
            ],
          },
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
            type: "paragraph",
            content: [
              "Install ",
              code("@pipiu/core"),
              " and ",
              code("@pipiu/next"),
              " for App Router or Pages Router (",
              code("@pipiu/react"),
              " is installed automatically as a runtime dependency):",
            ],
          },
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
            type: "paragraph",
            content: [
              "Install ",
              code("@pipiu/core"),
              " and ",
              code("@pipiu/vue"),
              " for Vue 3.3+ plugins, composables, ",
              code("SoundButton"),
              ", and the ",
              code("v-sound"),
              " directive:",
            ],
          },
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
            type: "paragraph",
            content: [
              "Install ",
              code("@pipiu/core"),
              " and ",
              code("@pipiu/nuxt"),
              " for SSR-safe Nuxt plugins, hydration-safe preferences, and automatic route-change audio cleanup:",
            ],
          },
          {
            type: "install",
            packages: ["@pipiu/core", "@pipiu/nuxt"],
            label: "Install @pipiu/core and @pipiu/nuxt",
          },
        ],
      },
      {
        type: "section",
        heading: "No build step (CDN bundles)",
        headingTooltip:
          'Load dist/browser/pipiu.mjs inside <script type="module">, or load dist/browser/pipiu.global.js in a classic <script> tag to access window.Pipiu.',
        blocks: [
          {
            type: "paragraph",
            content: [
              "Using plain HTML without a bundler? Load ",
              code("@pipiu/core@0.1.0"),
              " directly from ",
              code("jsDelivr"),
              " or ",
              code("unpkg"),
              ". Both bundles are self-contained with zero external imports:",
            ],
          },
          {
            type: "table",
            caption: "Verified browser CDN URLs for @pipiu/core@0.1.0",
            columns: ["Format", "CDN", "Verified URL"],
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
                label: "Read the No Build Step guide",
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
                label: "Continue to Quick Start",
                href: "/docs/#quick-start",
                docId: "quick-start",
                emphasized: true,
                arrow: "right",
              },
              {
                label: "React guide",
                href: "/docs/#react",
                docId: "react",
              },
              {
                label: "Next.js guide",
                href: "/docs/#nextjs",
                docId: "nextjs",
              },
              {
                label: "Vue guide",
                href: "/docs/#vue",
                docId: "vue",
              },
              {
                label: "Nuxt guide",
                href: "/docs/#nuxt",
                docId: "nuxt",
              },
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
      "Play your first spatial UI sound in under three minutes. You only need two rules to succeed with Web Audio: trigger ",
      code("play()"),
      " inside a user interaction handler, and pass the event for automatic spatial positioning.",
    ],
    blocks: [
      { type: "demo", id: "quick-start" },
      {
        type: "section",
        heading: "Step 1: Install @pipiu/core",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Start by adding ",
              code("@pipiu/core"),
              " to your project (or add a framework adapter from the ",
              docLink("Installation", "installation"),
              " page):",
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
        heading: "Step 2: Play a sound inside a user gesture",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Browsers block audio until the visitor clicks, taps, or presses a key. Pipiu ",
              term(
                "unlocks Web Audio lazily",
                "AudioContext is only created and resumed on the first play() call inside a user gesture—never on page load.",
              ),
              ", so calling ",
              code("pipiu.play()"),
              " inside a click handler is all the setup you need. Passing ",
              code("spatialFromInteraction(event)"),
              " makes the sound originate from the button's screen position:",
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
                label: "Tree-shaken",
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
        heading: "Step 3: Add a global mute control",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Always give users a quick way to silence interface sounds. Pipiu's shared runtime keeps mute and volume synchronized across ",
              code("pipiu.play()"),
              ", tree-shaken ",
              code("@pipiu/core/sounds/*"),
              " imports, and DOM helpers:",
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
        heading: "Common first-time mistakes",
        blocks: [
          {
            type: "list",
            gap: "relaxed",
            items: [
              [
                strong("Calling play() on page load or inside a timer:"),
                " Browsers block unprompted audio and Pipiu returns ",
                code('{ status: "blocked" }'),
                " without throwing. Always call ",
                code("play()"),
                " from a click, tap, or keydown handler.",
              ],
              [
                strong("Relying on sound as the only feedback:"),
                " Some users browse muted or without speakers. Always pair audio cues with visible UI state changes.",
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
                label: "Explore your framework guide (React)",
                href: "/docs/#react",
                docId: "react",
                emphasized: true,
                arrow: "right",
              },
              {
                label: "All 24 sounds & use cases",
                href: "/docs/#sound-library",
                docId: "sound-library",
              },
              {
                label: "Real-World Examples",
                href: "/docs/#examples",
                docId: "examples",
              },
              {
                label: "Spatial Audio guide",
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
      "Use Pipiu's public ",
      term(
        "agents.md",
        "A clean Markdown integration specification written specifically for AI coding agents.",
        true,
      ),
      " guide and per-page Markdown endpoints so AI coding assistants install the exact published ",
      code("0.1.0"),
      " packages and wire spatial sounds thoughtfully.",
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
                label: "View raw agents.md",
                href: "/agents.md",
                rawFile: true,
                emphasized: true,
                arrow: "right",
              },
              {
                label: "View llms.txt",
                href: "/llms.txt",
                rawFile: true,
              },
              {
                label: "View llms-full.txt",
                href: "/llms-full.txt",
                rawFile: true,
              },
            ],
          },
          {
            type: "paragraph",
            content: [
              "Works with Codex, Claude Code, Cursor, Antigravity, or any assistant that can read a Markdown URL and edit your project.",
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Using Copy Page, ChatGPT, and Claude",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Every documentation page includes a ",
              strong("Copy Page"),
              " toolbar beside the page title. Click ",
              strong("Copy Page"),
              " to copy clean Markdown (with complete package manager commands and code blocks, minus navigation chrome), or open the menu for ",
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
        heading: "What agents.md covers",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Published npm packages & verified CDN URLs:"),
                " documents all five live ",
                code("0.1.0"),
                " npm packages (",
                code("@pipiu/core"),
                ", ",
                code("@pipiu/react"),
                ", ",
                code("@pipiu/next"),
                ", ",
                code("@pipiu/vue"),
                ", and ",
                code("@pipiu/nuxt"),
                "), exact install commands, and verified jsDelivr/unpkg browser bundles.",
              ],
              [
                strong("Meaningful sound mapping:"),
                " maps all 24 ",
                code("SoundId"),
                " cues to buttons, toggles, selections, dialogs, async ",
                code("success"),
                "/",
                code("error"),
                " states, and silent scroll or streaming states.",
              ],
              [
                strong("SSR, spatial audio & accessibility:"),
                " enforces native spatial positioning (",
                code("spatialFromInteraction"),
                "), lazy gesture unlock, persistent Sound on/off toggles, and ",
                code("prefers-reduced-motion"),
                " awareness.",
              ],
              [
                strong("Strict product boundaries:"),
                " preserves the host app's design system and icons, never copies Pipiu's private website animated icons or brand assets, and stays separate from the repository's internal contributor ",
                code("AGENTS.md"),
                ".",
              ],
            ],
          },
        ],
      },
    ],
  },
}
