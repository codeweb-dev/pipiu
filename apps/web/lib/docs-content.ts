import type { DocPageId } from "./docs-navigation.ts"

export type DocInline =
  | string
  | { type: "code"; text: string }
  | { type: "term"; text: string; tooltip: string; code?: boolean }
  | { type: "strong"; content: string | readonly DocInline[] }
  | { type: "link"; label: string; href: string; external?: boolean; docId?: DocPageId }

export type DocLinkItem = {
  label: string
  href: string
  external?: boolean
  rawFile?: boolean
  docId?: DocPageId
  emphasized?: boolean
  arrow?: "right" | "up-right"
  useSoundLink?: boolean
}

export type DocDemoId =
  | "intro-quick"
  | "quick-start"
  | "react"
  | "nextjs"
  | "vue"
  | "nuxt"
  | "javascript"
  | "no-build-step"
  | "sound-library"
  | "playback"
  | "spatial-audio"
  | "customization"

export type DocSectionBlock =
  | { type: "paragraph"; content: readonly DocInline[] }
  | { type: "list"; items: readonly (readonly DocInline[])[]; gap?: "normal" | "relaxed" }
  | { type: "code"; title: string; language: string; code: string; label?: string }
  | {
      type: "code-tabs"
      ariaLabel: string
      tabs: readonly { id: string; label: string; language: string; code: string }[]
    }
  | {
      type: "table"
      caption: string
      columns: readonly [string, string]
      rows: readonly (readonly [string, string, string?])[]
    }
  | { type: "links"; items: readonly DocLinkItem[]; topPadding?: boolean }
  | { type: "ai-prompt-card" }

export type DocBlock =
  | { type: "demo"; id: DocDemoId }
  | {
      type: "section"
      heading: string
      headingTooltip?: string
      blocks: readonly DocSectionBlock[]
    }
  | { type: "links"; items: readonly DocLinkItem[] }

export type DocPageDefinition = {
  id: DocPageId
  title: string
  description: readonly DocInline[]
  blocks: readonly DocBlock[]
}

const code = (text: string): DocInline => ({ type: "code", text })
const term = (text: string, tooltip: string, isCode = false): DocInline => ({
  type: "term",
  text,
  tooltip,
  ...(isCode ? { code: true } : {}),
})
const strong = (content: string | readonly DocInline[]): DocInline => ({
  type: "strong",
  content,
})

export const docPages: Record<DocPageId, DocPageDefinition> = {
  introduction: {
    id: "introduction",
    title: "Introduction",
    description: [
      "Pipiu is a framework-independent UI sound library of 24 ",
      term(
        "procedurally synthesized",
        "Sounds are generated live using math and Web Audio nodes instead of downloading MP3 or WAV files.",
      ),
      " cues and a native Web Audio spatial engine. Every cue is rendered mathematically at runtime or offline to WAV without loading external audio files.",
    ],
    blocks: [
      { type: "demo", id: "intro-quick" },
      {
        type: "section",
        heading: "Architecture",
        blocks: [
          {
            type: "paragraph",
            content: [
              "The zero-dependency core package (",
              code("@pipiu/core"),
              ") runs in plain JavaScript, TypeScript, and browser ESM scripts without initializing audio on import or during SSR. Thin adapters bring idiomatic ergonomics to React, Next.js, Vue, and Nuxt while sharing the exact same 24 sound recipes and spatializer.",
            ],
          },
          {
            type: "list",
            items: [
              [
                strong("Zero audio assets:"),
                " procedural Web Audio oscillators, shaped noise, and filters keep bundle weight small.",
              ],
              [
                strong([
                  term(
                    "Tree-shakeable",
                    "Unused sounds are automatically excluded from your final app bundle when you import a single sound module.",
                  ),
                  " sounds:",
                ]),
                " import a single cue from ",
                code("@pipiu/core/sounds/bubble"),
                " without bundling unused definitions.",
              ],
              [
                strong("Native spatial audio:"),
                " ",
                term(
                  "HRTF",
                  "Head-Related Transfer Function — models how human ears perceive direction and depth in 3D space.",
                ),
                " 3D positioning with automatic ",
                code("StereoPannerNode"),
                " and equal-power fallbacks.",
              ],
              [
                strong("Accessible by default:"),
                " audio activates only inside user gestures, respects global mute, and pairs with visual feedback.",
              ],
              [
                strong("Sounds, not icons:"),
                " Pipiu distributes UI sounds and audio adapters only. Pair Pipiu with any icon library (such as Lucide, Heroicons, or custom SVGs) or native controls; the animated icons shown on this website are internal assets used to visually demonstrate each sound.",
              ],
            ],
          },
        ],
      },
      {
        type: "links",
        items: [
          {
            label: "Read Installation",
            href: "/docs/#installation",
            docId: "installation",
            emphasized: true,
            arrow: "right",
          },
          {
            label: "Browse Sound Library",
            href: "/sounds/",
            useSoundLink: true,
          },
          {
            label: "AI Integration (agents.md)",
            href: "/docs/#ai-integration",
            docId: "ai-integration",
          },
        ],
      },
    ],
  },

  installation: {
    id: "installation",
    title: "Installation",
    description: [
      "Pipiu’s five public sound packages (",
      code("0.1.0"),
      ") are published on npm. Install ",
      code("@pipiu/core"),
      " alone for JavaScript/TypeScript, add your framework adapter, or load the standalone browser bundles from jsDelivr or unpkg for HTML projects without a bundler.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Install by framework",
        headingTooltip:
          "Use @pipiu/core alone for vanilla JavaScript/TypeScript, or install a framework adapter alongside @pipiu/core from npm.",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Install the core engine plus your framework adapter with npm, pnpm, yarn, or bun:",
            ],
          },
          {
            type: "code-tabs",
            ariaLabel: "Package installation by framework",
            tabs: [
              {
                id: "core",
                label: "Core (JS / TS)",
                language: "sh",
                code: `# Core engine, 24 sounds, spatializer, DOM helpers, WAV export
npm install @pipiu/core
# pnpm add @pipiu/core
# yarn add @pipiu/core
# bun add @pipiu/core`,
              },
              {
                id: "react",
                label: "React",
                language: "sh",
                code: `# React 18/19 hooks, PipiuProvider, SoundButton, SoundTrigger
npm install @pipiu/core @pipiu/react
# pnpm add @pipiu/core @pipiu/react
# yarn add @pipiu/core @pipiu/react
# bun add @pipiu/core @pipiu/react`,
              },
              {
                id: "next",
                label: "Next.js",
                language: "sh",
                code: `# SSR-safe App Router & Pages Router provider + hooks (@pipiu/react included)
npm install @pipiu/core @pipiu/next
# pnpm add @pipiu/core @pipiu/next
# yarn add @pipiu/core @pipiu/next
# bun add @pipiu/core @pipiu/next`,
              },
              {
                id: "vue",
                label: "Vue",
                language: "sh",
                code: `# Vue 3 plugin, composables, v-sound directive, SoundButton
npm install @pipiu/core @pipiu/vue
# pnpm add @pipiu/core @pipiu/vue
# yarn add @pipiu/core @pipiu/vue
# bun add @pipiu/core @pipiu/vue`,
              },
              {
                id: "nuxt",
                label: "Nuxt",
                language: "sh",
                code: `# SSR-safe Nuxt 3/4 plugin, module, composables, and directive
npm install @pipiu/core @pipiu/nuxt
# pnpm add @pipiu/core @pipiu/nuxt
# yarn add @pipiu/core @pipiu/nuxt
# bun add @pipiu/core @pipiu/nuxt`,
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
        heading: "Browser bundles (no build step & CDN)",
        headingTooltip:
          'Load dist/browser/pipiu.mjs for modern <script type="module"> imports, or dist/browser/pipiu.global.js (also the jsDelivr/unpkg default) to expose window.Pipiu in classic script tags.',
        blocks: [
          {
            type: "paragraph",
            content: [
              code("@pipiu/core"),
              " ships two zero-dependency minified browser bundles in ",
              code("dist/browser/"),
              ", served directly over ",
              code("jsDelivr"),
              " and ",
              code("unpkg"),
              ":",
            ],
          },
          {
            type: "code",
            title: "CDN URLs (@pipiu/core@0.1.0)",
            language: "text",
            code: `# Native ES module (<script type="module">)
https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.mjs
https://unpkg.com/@pipiu/core@0.1.0/dist/browser/pipiu.mjs

# Global window.Pipiu IIFE (<script>, also package default on jsDelivr & unpkg)
https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.global.js
https://unpkg.com/@pipiu/core@0.1.0/dist/browser/pipiu.global.js`,
          },
        ],
      },
      {
        type: "section",
        heading: "Local workspace build",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Contributing to the ",
              term(
                "monorepo",
                "A single repository containing the five publishable sound packages alongside the private website and internal tooling.",
              ),
              " or building from source? Install and build all five sound packages locally:",
            ],
          },
          {
            type: "code",
            title: "terminal",
            language: "sh",
            code: `pnpm install --frozen-lockfile\npnpm build:packages`,
          },
        ],
      },
    ],
  },

  "quick-start": {
    id: "quick-start",
    title: "Quick Start",
    description: [
      "Trigger any sound inside a user interaction handler. Pipiu ",
      term(
        "unlocks Web Audio lazily",
        "Browsers block audio until a user clicks, taps, or presses a key. Pipiu waits for that first gesture before starting AudioContext.",
      ),
      " on the first gesture and applies spatial positioning automatically when passed an event.",
    ],
    blocks: [
      { type: "demo", id: "quick-start" },
      {
        type: "section",
        heading: "Minimal examples",
        blocks: [
          {
            type: "code-tabs",
            ariaLabel: "Quick start by framework",
            tabs: [
              {
                id: "js",
                label: "JavaScript",
                language: "ts",
                code: `import { pipiu, spatialFromInteraction } from "@pipiu/core"

document.querySelector("#sound-button")?.addEventListener("click", (event) => {
  void pipiu.play("bubble", {
    spatial: spatialFromInteraction(event),
  })
})`,
              },
              {
                id: "tree",
                label: "Tree-shaken",
                language: "ts",
                code: `import { bubble } from "@pipiu/core/sounds/bubble"

button.addEventListener("click", () => {
  void bubble.play({ pitch: 1.15 })
})`,
              },
              {
                id: "react",
                label: "React",
                language: "tsx",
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
                id: "vue",
                label: "Vue",
                language: "vue",
                code: `<script setup lang="ts">
import { SoundButton } from "@pipiu/vue"
</script>

<template>
  <SoundButton sound="bubble">Pop bubble</SoundButton>
</template>`,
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
    description: [
      "Use the public ",
      term(
        "agents.md",
        "Instructions that help AI coding agents integrate Pipiu into your project.",
        true,
      ),
      " guide to let an AI coding agent inspect your project, install the matching Pipiu package, and integrate spatial UI sounds across meaningful interactions.",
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
            ],
          },
          {
            type: "paragraph",
            content: [
              "Works with coding agents such as Codex, Claude Code, Cursor, Antigravity, or any assistant that can read a Markdown URL.",
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "What the guide covers",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Published npm packages & CDN:"),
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
                "), package-manager install commands, and verified no-build CDN bundles.",
              ],
              [
                strong("Meaningful sound mapping:"),
                " maps all 24 ",
                code("SoundId"),
                " cues to clicks, toggles, selections, modals, async ",
                code("success"),
                "/",
                code("error"),
                " outcomes, and silent streaming or scroll states.",
              ],
              [
                strong("Native spatial & preferences:"),
                " keeps spatial audio enabled by default with ",
                code("spatialFromInteraction"),
                ", adds a persistent Sound on/off toggle, and respects autoplay and accessibility rules.",
              ],
              [
                strong("Product & documentation boundaries:"),
                " preserves the host app's existing UI and icons, never copies Pipiu's internal website icons or branding, and stays separate from the repository's internal ",
                code("AGENTS.md"),
                ".",
              ],
            ],
          },
        ],
      },
    ],
  },

  react: {
    id: "react",
    title: "React",
    description: [
      code("@pipiu/react"),
      " provides hooks and accessible components backed by ",
      term(
        "useSyncExternalStore",
        "A React hook that safely subscribes components to external audio state without tearing or extra re-renders.",
        true,
      ),
      ". Wrap your app in ",
      code("PipiuProvider"),
      " or use ",
      code("useSound"),
      ", ",
      code("usePipiuControls"),
      ", and ",
      code("SoundButton"),
      " standalone.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Setup",
        headingTooltip:
          "Requires React 18 or 19 alongside @pipiu/core. Wrap your root component in PipiuProvider so hooks and SoundButton share one audio runtime.",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Install ",
              code("@pipiu/core"),
              " and ",
              code("@pipiu/react"),
              " (React 18 or 19 peer dependency):",
            ],
          },
          {
            type: "code",
            title: "terminal",
            language: "sh",
            code: `npm install @pipiu/core @pipiu/react\n# pnpm add @pipiu/core @pipiu/react | yarn add @pipiu/core @pipiu/react | bun add @pipiu/core @pipiu/react`,
          },
          {
            type: "links",
            items: [
              {
                label: "@pipiu/react on npm",
                href: "https://www.npmjs.com/package/@pipiu/react",
                external: true,
                arrow: "up-right",
              },
              {
                label: "@pipiu/core on npm",
                href: "https://www.npmjs.com/package/@pipiu/core",
                external: true,
                arrow: "up-right",
              },
            ],
          },
        ],
      },
      { type: "demo", id: "react" },
      {
        type: "section",
        heading: "Hooks & components",
        blocks: [
          {
            type: "code-tabs",
            ariaLabel: "React integration examples",
            tabs: [
              {
                id: "hooks",
                label: "Hooks",
                language: "tsx",
                code: `import { PipiuProvider, usePipiuControls, useSound } from "@pipiu/react"

function LikeButton() {
  const { play, isPlaying } = useSound("heart", { pitch: 1.05 })
  return (
    <button type="button" onClick={(event) => void play(undefined, event.nativeEvent)}>
      {isPlaying ? "Liked!" : "Like"}
    </button>
  )
}

function MuteToggle() {
  const { muted, toggleMute } = usePipiuControls()
  return (
    <button type="button" onClick={toggleMute}>
      {muted ? "Unmute" : "Mute"}
    </button>
  )
}

export function App() {
  return (
    <PipiuProvider defaults={{ volume: 0.45, spatial: true }}>
      <LikeButton />
      <MuteToggle />
    </PipiuProvider>
  )
}`,
              },
              {
                id: "components",
                label: "SoundButton",
                language: "tsx",
                code: `import { SoundButton, SoundTrigger } from "@pipiu/react"

export function Actions() {
  return (
    <div className="flex gap-2">
      <SoundButton sound="send" soundOptions={{ pitch: 1.05 }}>
        Send message
      </SoundButton>

      <SoundTrigger sound="hover" trigger="pointerEnter">
        <span>Hoverable badge</span>
      </SoundTrigger>
    </div>
  )
}`,
              },
              {
                id: "treeshake",
                label: "Single Sound",
                language: "tsx",
                code: `import { bubble } from "@pipiu/core/sounds/bubble"
import { useSound } from "@pipiu/react"

export function BubbleTrigger() {
  const { play } = useSound(bubble)
  return (
    <button type="button" onClick={(event) => void play(undefined, event.nativeEvent)}>
      Bubble
    </button>
  )
}`,
              },
            ],
          },
        ],
      },
    ],
  },

  nextjs: {
    id: "nextjs",
    title: "Next.js",
    description: [
      code("@pipiu/next"),
      " is built for ",
      term(
        "SSR",
        "Server-Side Rendering — HTML is rendered on the server first where browser APIs like window and AudioContext do not exist.",
      ),
      " and static exports. It avoids ",
      code("window"),
      " and ",
      code("AudioContext"),
      " on the server, syncs preferences after hydration, and stops active previews automatically when navigating routes.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Setup",
        headingTooltip:
          'Add "use client" in App Router components that call hooks or handle clicks, and mount PipiuAppProvider in your root layout.',
        blocks: [
          {
            type: "paragraph",
            content: [
              "Install ",
              code("@pipiu/next"),
              " alongside ",
              code("@pipiu/core"),
              " (",
              code("@pipiu/react"),
              " is included automatically) and mount ",
              code("PipiuAppProvider"),
              " in your root App Router layout:",
            ],
          },
          {
            type: "code",
            title: "terminal",
            language: "sh",
            code: `npm install @pipiu/core @pipiu/next\n# pnpm add @pipiu/core @pipiu/next | yarn add @pipiu/core @pipiu/next | bun add @pipiu/core @pipiu/next`,
          },
          {
            type: "links",
            items: [
              {
                label: "@pipiu/next on npm",
                href: "https://www.npmjs.com/package/@pipiu/next",
                external: true,
                arrow: "up-right",
              },
              {
                label: "@pipiu/core on npm",
                href: "https://www.npmjs.com/package/@pipiu/core",
                external: true,
                arrow: "up-right",
              },
            ],
          },
        ],
      },
      { type: "demo", id: "nextjs" },
      {
        type: "section",
        heading: "App Router & Pages Router",
        blocks: [
          {
            type: "code-tabs",
            ariaLabel: "Next.js integration examples",
            tabs: [
              {
                id: "app-router",
                label: "app/layout.tsx",
                language: "tsx",
                code: `import type { ReactNode } from "react"
import { PipiuAppProvider } from "@pipiu/next/navigation"

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <PipiuAppProvider
          defaults={{ volume: 0.4, spatial: true }}
          storageKey="pipiu-preferences"
          stopOnRouteChange
        >
          {children}
        </PipiuAppProvider>
      </body>
    </html>
  )
}`,
              },
              {
                id: "client",
                label: "Client Component",
                language: "tsx",
                code: `"use client"

import { SoundButton, usePipiuControls, useSound } from "@pipiu/next"

export function SaveToolbar() {
  const { play } = useSound("success")
  const { muted, toggleMute } = usePipiuControls()

  return (
    <div>
      <SoundButton sound="click">Inspect</SoundButton>
      <button type="button" onClick={(event) => void play(undefined, event.nativeEvent)}>
        Save changes
      </button>
      <button type="button" onClick={toggleMute}>
        {muted ? "Sound off" : "Sound on"}
      </button>
    </div>
  )
}`,
              },
              {
                id: "pages",
                label: "Pages Router",
                language: "tsx",
                code: `import type { AppProps } from "next/app"
import { useRouter } from "next/router"
import { PipiuNextProvider } from "@pipiu/next"

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter()
  return (
    <PipiuNextProvider pathname={router.asPath} storageKey="pipiu-preferences">
      <Component {...pageProps} />
    </PipiuNextProvider>
  )
}`,
              },
            ],
          },
        ],
      },
    ],
  },

  vue: {
    id: "vue",
    title: "Vue",
    description: [
      code("@pipiu/vue"),
      " ships Vue 3 composables (",
      code("useSound"),
      ", ",
      code("usePipiuControls"),
      ", ",
      code("usePipiu"),
      "), the ",
      code("createPipiuPlugin"),
      " app plugin, the ",
      code("v-sound"),
      " directive, and ",
      code("SoundButton"),
      ".",
    ],
    blocks: [
      {
        type: "section",
        heading: "Setup",
        headingTooltip:
          "Requires Vue 3.3 or newer. Register createPipiuPlugin once in main.ts so composables and v-sound share global mute and volume state.",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Install ",
              code("@pipiu/core"),
              " and ",
              code("@pipiu/vue"),
              " (peer dependency ",
              code("vue ^3.3.0"),
              ") and register the plugin in ",
              code("main.ts"),
              ":",
            ],
          },
          {
            type: "code",
            title: "terminal",
            language: "sh",
            code: `npm install @pipiu/core @pipiu/vue\n# pnpm add @pipiu/core @pipiu/vue | yarn add @pipiu/core @pipiu/vue | bun add @pipiu/core @pipiu/vue`,
          },
          {
            type: "code",
            title: "src/main.ts",
            language: "ts",
            code: `import { createApp } from "vue"\nimport { createPipiuPlugin } from "@pipiu/vue"\nimport App from "./App.vue"\n\nconst app = createApp(App)\napp.use(createPipiuPlugin({ defaults: { volume: 0.45, spatial: true } }))\napp.mount("#app")`,
          },
          {
            type: "links",
            items: [
              {
                label: "@pipiu/vue on npm",
                href: "https://www.npmjs.com/package/@pipiu/vue",
                external: true,
                arrow: "up-right",
              },
              {
                label: "@pipiu/core on npm",
                href: "https://www.npmjs.com/package/@pipiu/core",
                external: true,
                arrow: "up-right",
              },
            ],
          },
        ],
      },
      { type: "demo", id: "vue" },
      {
        type: "section",
        heading: "Composables & directives",
        blocks: [
          {
            type: "code-tabs",
            ariaLabel: "Vue integration examples",
            tabs: [
              {
                id: "composables",
                label: "Composables",
                language: "vue",
                code: `<script setup lang="ts">
import { usePipiuControls, useSound } from "@pipiu/vue"

const { play, isPlaying } = useSound("success", { pitch: 1.05 })
const { muted, toggleMute, volume, setVolume } = usePipiuControls()
</script>

<template>
  <button type="button" @click="(event) => void play(undefined, event)">
    {{ isPlaying ? "Playing..." : "Save" }}
  </button>

  <button type="button" @click="toggleMute">
    {{ muted ? "Unmute" : "Mute" }}
  </button>

  <input
    type="range"
    min="0"
    max="1"
    step="0.05"
    :value="volume"
    @input="(e) => setVolume(Number((e.target as HTMLInputElement).value))"
  />
</template>`,
              },
              {
                id: "directive",
                label: "v-sound & SoundButton",
                language: "vue",
                code: `<script setup lang="ts">
import { SoundButton } from "@pipiu/vue"
</script>

<template>
  <button v-sound="'click'" type="button">Simple click</button>
  <button v-sound="{ id: 'bubble', pitch: 1.2 }" type="button">High bubble</button>
  <button v-sound:pointerenter="'hover'" type="button">Hover cue</button>
  <SoundButton sound="pop">Open modal</SoundButton>
</template>`,
              },
              {
                id: "treeshake",
                label: "Single Sound",
                language: "vue",
                code: `<script setup lang="ts">
import { bubble } from "@pipiu/core/sounds/bubble"
import { useSound } from "@pipiu/vue"

const { play } = useSound(bubble)
</script>

<template>
  <button type="button" @click="(event) => void play(undefined, event)">
    Bubble
  </button>
</template>`,
              },
            ],
          },
        ],
      },
    ],
  },

  nuxt: {
    id: "nuxt",
    title: "Nuxt",
    description: [
      code("@pipiu/nuxt"),
      " is designed for Nuxt 3 and Nuxt 4 ",
      term(
        "universal rendering",
        "Pages render on the server first and then hydrate in the browser; Pipiu defers AudioContext and localStorage until client hydration.",
      ),
      ". Server renders skip ",
      code("AudioContext"),
      " and storage access, hydrate cleanly, and clear active sounds on route transitions.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Setup",
        headingTooltip:
          "Supports Nuxt 3 and 4. Register createPipiuNuxtPlugin in plugins/ or enable @pipiu/nuxt/plugin in nuxt.config.ts for SSR safety and route cleanup.",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Install ",
              code("@pipiu/core"),
              " and ",
              code("@pipiu/nuxt"),
              ", then create a Nuxt plugin or enable the built-in plugin entry in ",
              code("nuxt.config.ts"),
              ":",
            ],
          },
          {
            type: "code",
            title: "terminal",
            language: "sh",
            code: `npm install @pipiu/core @pipiu/nuxt\n# pnpm add @pipiu/core @pipiu/nuxt | yarn add @pipiu/core @pipiu/nuxt | bun add @pipiu/core @pipiu/nuxt`,
          },
          {
            type: "code-tabs",
            ariaLabel: "Nuxt setup files",
            tabs: [
              {
                id: "plugin",
                label: "plugins/pipiu.ts",
                language: "ts",
                code: `import { defineNuxtPlugin } from "#app"
import { createPipiuNuxtPlugin } from "@pipiu/nuxt"

export default defineNuxtPlugin(
  createPipiuNuxtPlugin({
    defaults: { volume: 0.45, spatial: true },
    storageKey: "pipiu-preferences",
    stopOnRouteChange: true,
  }),
)`,
              },
              {
                id: "config",
                label: "nuxt.config.ts",
                language: "ts",
                code: `export default defineNuxtConfig({
  plugins: ["@pipiu/nuxt/plugin"],
})`,
              },
            ],
          },
          {
            type: "links",
            items: [
              {
                label: "@pipiu/nuxt on npm",
                href: "https://www.npmjs.com/package/@pipiu/nuxt",
                external: true,
                arrow: "up-right",
              },
              {
                label: "@pipiu/core on npm",
                href: "https://www.npmjs.com/package/@pipiu/core",
                external: true,
                arrow: "up-right",
              },
            ],
          },
        ],
      },
      { type: "demo", id: "nuxt" },
      {
        type: "section",
        heading: "Page & component usage",
        blocks: [
          {
            type: "code",
            title: "pages/index.vue",
            language: "vue",
            code: `<script setup lang="ts">
import { SoundButton, usePipiuControls, useSound } from "@pipiu/nuxt"

const { play, isPlaying } = useSound("notification")
const { muted, toggleMute } = usePipiuControls()
</script>

<template>
  <main>
    <SoundButton sound="click">Tap</SoundButton>
    <button type="button" @click="(event) => void play(undefined, event)">
      {{ isPlaying ? "Chime active" : "Trigger notification" }}
    </button>
    <button v-sound="'pop'" type="button">Directive cue</button>
    <button type="button" @click="toggleMute">
      {{ muted ? "Unmute" : "Mute" }}
    </button>
  </main>
</template>`,
          },
        ],
      },
    ],
  },

  javascript: {
    id: "javascript",
    title: "JavaScript",
    description: [
      "Use ",
      code("@pipiu/core"),
      " directly in vanilla JavaScript or TypeScript with zero framework dependencies. Attach listeners to individual elements or bind entire containers with ",
      code("bindSounds"),
      ".",
    ],
    blocks: [
      {
        type: "section",
        heading: "Setup",
        blocks: [
          {
            type: "code",
            title: "terminal",
            language: "sh",
            code: `npm install @pipiu/core\n# pnpm add @pipiu/core | yarn add @pipiu/core | bun add @pipiu/core`,
          },
          {
            type: "links",
            items: [
              {
                label: "@pipiu/core on npm",
                href: "https://www.npmjs.com/package/@pipiu/core",
                external: true,
                arrow: "up-right",
              },
            ],
          },
        ],
      },
      { type: "demo", id: "javascript" },
      {
        type: "section",
        heading: "Direct API & DOM helpers",
        blocks: [
          {
            type: "code-tabs",
            ariaLabel: "JavaScript examples",
            tabs: [
              {
                id: "direct",
                label: "Direct API",
                language: "ts",
                code: `import { pipiu, spatialFromInteraction } from "@pipiu/core"

const button = document.querySelector("#save")
button?.addEventListener("click", async (event) => {
  const result = await pipiu.play("success", {
    pitch: 1.05,
    spatial: spatialFromInteraction(event),
  })
  if (result.status === "started") {
    await result.playback.finished
  }
})`,
              },
              {
                id: "attach",
                label: "attachSound & bindSounds",
                language: "ts",
                code: `import { attachSound, bindSounds, setMuted } from "@pipiu/core"

// 1. Attach to a specific element (returns cleanup function)
const detach = attachSound(saveButton, "click", {
  options: { pitch: 1.1 },
})

// 2. Or delegate across any [data-pipiu-sound] element
const unbind = bindSounds(document, {
  events: ["click", "pointerenter"],
})

// Global mute control
setMuted(false)`,
              },
              {
                id: "treeshake",
                label: "Tree-shaken",
                language: "ts",
                code: `import { click } from "@pipiu/core/sounds/click"
import { createSoundPlayer } from "@pipiu/core"

// Play directly via shared runtime
await click.play({ volume: 0.45 })

// Or isolate a minimal player with only needed sounds
const player = createSoundPlayer([click], { volume: 0.5 })
await player.play("click")`,
              },
            ],
          },
        ],
      },
    ],
  },

  typescript: {
    id: "typescript",
    title: "TypeScript",
    description: [
      "Pipiu ships strict TypeScript declarations across every package. Sound IDs, options, spatial coordinates, and playback results narrow automatically with zero ",
      code("any"),
      " types.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Setup",
        blocks: [
          {
            type: "code",
            title: "terminal",
            language: "sh",
            code: `npm install @pipiu/core\n# pnpm add @pipiu/core | yarn add @pipiu/core | bun add @pipiu/core`,
          },
          {
            type: "links",
            items: [
              {
                label: "@pipiu/core on npm",
                href: "https://www.npmjs.com/package/@pipiu/core",
                external: true,
                arrow: "up-right",
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Typed playback & discriminated results",
        blocks: [
          {
            type: "code-tabs",
            ariaLabel: "TypeScript examples",
            tabs: [
              {
                id: "strict",
                label: "Typed IDs & Options",
                language: "ts",
                code: `import {
  pipiu,
  spatialFromInteraction,
  type PlayResult,
  type SoundId,
  type SoundOptions,
} from "@pipiu/core"

const cue: SoundId = "bubble"
const options: SoundOptions = {
  pitch: 1.1,
  duration: 180,
  delay: 0,
  spatial: { x: -0.25, y: 0.1, distance: 0.3, intensity: 0.8 },
}

export async function triggerCue(event: PointerEvent): Promise<PlayResult> {
  const result = await pipiu.play(cue, {
    ...options,
    spatial: spatialFromInteraction(event),
  })

  if (result.status === "started") {
    const reason = await result.playback.finished
    console.info("Completed:", reason)
  }

  return result
}`,
              },
              {
                id: "module",
                label: "Tree-shaken SoundModule",
                language: "ts",
                code: `import { createSoundPlayer, type SoundModule } from "@pipiu/core"
import { click } from "@pipiu/core/sounds/click"
import { success } from "@pipiu/core/sounds/success"

const modules: readonly SoundModule[] = [click, success]
const player = createSoundPlayer(modules, { volume: 0.45, spatial: true })

await player.play("success", { pitch: 1.05 })`,
              },
            ],
          },
        ],
      },
    ],
  },

  "no-build-step": {
    id: "no-build-step",
    title: "No Build Step",
    description: [
      "Use Pipiu in plain HTML files without npm or a bundler. Load ",
      code("@pipiu/core"),
      " directly from jsDelivr or unpkg as a native browser ",
      term(
        "ES module",
        'A standard JavaScript module loaded with <script type="module"> that supports import/export directly in browsers.',
      ),
      " (",
      code("pipiu.mjs"),
      ") or a classic ",
      term(
        "global script",
        "An IIFE bundle loaded with a regular <script> tag that attaches all exports to window.Pipiu.",
      ),
      " (",
      code("pipiu.global.js"),
      ").",
    ],
    blocks: [
      {
        type: "section",
        heading: "Verified CDN bundles",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Both standalone minified browser bundles are published inside ",
              code("@pipiu/core@0.1.0"),
              " under ",
              code("dist/browser/"),
              " with zero external imports. ",
              code("unpkg"),
              " and ",
              code("jsdelivr"),
              " package fields also resolve directly to ",
              code("dist/browser/pipiu.global.js"),
              ":",
            ],
          },
          {
            type: "code",
            title: "CDN URLs (@pipiu/core@0.1.0)",
            language: "text",
            code: `# ES Module (<script type="module">)
https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.mjs
https://unpkg.com/@pipiu/core@0.1.0/dist/browser/pipiu.mjs

# Global window.Pipiu IIFE (<script>)
https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.global.js
https://unpkg.com/@pipiu/core@0.1.0/dist/browser/pipiu.global.js`,
          },
          {
            type: "links",
            items: [
              {
                label: "@pipiu/core on npm",
                href: "https://www.npmjs.com/package/@pipiu/core",
                external: true,
                arrow: "up-right",
              },
            ],
          },
        ],
      },
      { type: "demo", id: "no-build-step" },
      {
        type: "section",
        heading: "HTML integration",
        blocks: [
          {
            type: "code-tabs",
            ariaLabel: "No build step HTML examples",
            tabs: [
              {
                id: "esm",
                label: "ES Module (jsDelivr)",
                language: "html",
                code: `<!doctype html>
<html lang="en">
  <body>
    <button data-pipiu-sound="pop">Pop</button>
    <button data-pipiu-sound="toggle-on" data-pipiu-pitch="1.1">Enable</button>
    <button id="custom">Play Sparkle</button>

    <script type="module">
      import {
        bindSounds,
        sparkle,
      } from "https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.mjs"

      bindSounds(document)
      document.getElementById("custom")?.addEventListener("click", () => {
        void sparkle.play({ volume: 0.6 })
      })
    </script>
  </body>
</html>`,
              },
              {
                id: "iife",
                label: "Global Script (jsDelivr)",
                language: "html",
                code: `<!doctype html>
<html lang="en">
  <body>
    <button id="btn">Click sound</button>
    <button id="mute">Mute</button>

    <script src="https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.global.js"></script>
    <script>
      const { pipiu, attachSound, toggleMute } = window.Pipiu

      attachSound(document.getElementById("btn"), "click")
      document.getElementById("mute")?.addEventListener("click", () => {
        const muted = toggleMute()
        console.log("Muted:", muted)
      })
    </script>
  </body>
</html>`,
              },
              {
                id: "unpkg",
                label: "ES Module (unpkg)",
                language: "html",
                code: `<!doctype html>
<html lang="en">
  <body>
    <button data-pipiu-sound="bubble">Bubble</button>

    <script type="module">
      import { bindSounds } from "https://unpkg.com/@pipiu/core@0.1.0/dist/browser/pipiu.mjs"

      bindSounds(document)
    </script>
  </body>
</html>`,
              },
            ],
          },
          {
            type: "paragraph",
            content: [
              "Prefer self-hosting? Copy ",
              code("dist/browser/pipiu.mjs"),
              " or ",
              code("dist/browser/pipiu.global.js"),
              " from the installed ",
              code("@pipiu/core"),
              " package into your static assets directory and import it from a relative path.",
            ],
          },
        ],
      },
    ],
  },

  "sound-library": {
    id: "sound-library",
    title: "Sound Library",
    description: [
      "Pipiu includes 24 procedural UI sounds organized across six categories: Interaction, Feedback, Navigation, Controls, Delight, and Communication. Import the full catalog or individual tree-shakeable modules.",
    ],
    blocks: [
      { type: "demo", id: "sound-library" },
      {
        type: "section",
        heading: "Tree-shakeable imports",
        blocks: [
          {
            type: "code",
            title: "individual-sounds.ts",
            language: "ts",
            code: `import { bubble } from "@pipiu/core/sounds/bubble"\nimport { toggleOn } from "@pipiu/core/sounds/toggle-on"\nimport { catalog } from "@pipiu/core"\n\n// Play a single imported module\nawait bubble.play()\n\n// Or inspect metadata without initializing audio\nconsole.log(catalog.length) // 24`,
          },
          {
            type: "links",
            items: [
              {
                label: "Open full Sound Library with waveforms & WAV export",
                href: "/sounds/",
                useSoundLink: true,
                arrow: "right",
              },
            ],
          },
        ],
      },
    ],
  },

  playback: {
    id: "playback",
    title: "Playback",
    description: [
      "Pipiu defaults to 40% master volume and replaces older cues automatically so rapid clicks stay clean. Control global mute, volume, overlap, ",
      term(
        "polyphony",
        "How many overlapping sounds can play at the same time (capped up to 8 voices when overlap is enabled).",
      ),
      ", and pause/resume transport from one shared runtime.",
    ],
    blocks: [
      { type: "demo", id: "playback" },
      {
        type: "section",
        heading: "Global controls & transport",
        blocks: [
          {
            type: "code",
            title: "controls.ts",
            language: "ts",
            code: `import { pipiu, setMuted, toggleMute, setVolume, stopAllSounds } from "@pipiu/core"

// Global runtime helpers (work with both pipiu and @pipiu/core/sounds/*)
setVolume(0.5)
setMuted(false)
const nowMuted = toggleMute()
stopAllSounds()

// Engine configuration & playback handle transport
pipiu.configure({ overlap: true, maxPolyphony: 4, spatial: true })
const result = await pipiu.play("achievement", { duration: 900 })
if (result.status === "started") {
  result.playback.pause()
  await result.playback.resume()
}`,
          },
        ],
      },
    ],
  },

  "spatial-audio": {
    id: "spatial-audio",
    title: "Spatial Audio",
    description: [
      "Spatialization is enabled natively by default. Each sound blends its own spatial trajectory with coordinates you pass via ",
      code("spatial"),
      ", rendering through Web Audio ",
      term(
        "HRTF",
        "Head-Related Transfer Function — simulates how sound reaches both ears from a 3D position.",
      ),
      " ",
      term(
        "PannerNode",
        "A built-in Web Audio node that places sound in 3D space relative to the listener.",
        true,
      ),
      " with automatic ",
      code("StereoPannerNode"),
      " and gain-matrix fallbacks.",
    ],
    blocks: [
      { type: "demo", id: "spatial-audio" },
      {
        type: "section",
        heading: "Screen & element positioning",
        blocks: [
          {
            type: "code",
            title: "spatial.ts",
            language: "ts",
            code: `import { pipiu, spatialFromElement, spatialFromScreen } from "@pipiu/core"

// 1. Derive coordinates from pointer events
button.addEventListener("click", (event) => {
  void pipiu.play("click", { spatial: spatialFromScreen(event) })
})

// 2. Or anchor to an element's center (ideal for keyboard triggers)
void pipiu.play("pop", { spatial: spatialFromElement(button) })

// 3. Opt out per sound or globally
await pipiu.play("success", { spatial: false })`,
          },
        ],
      },
    ],
  },

  customization: {
    id: "customization",
    title: "Customization",
    description: [
      "Shape pitch, duration, start delay, waveform, and ",
      term(
        "ADSR envelope",
        "Attack, Decay, Sustain, and Release — four timing and level stages that shape a sound's volume over its lifetime.",
      ),
      " on any sound call or offline WAV export without mutating the preset defaults.",
    ],
    blocks: [
      { type: "demo", id: "customization" },
      {
        type: "section",
        heading: "Options & WAV export",
        blocks: [
          {
            type: "table",
            caption: "Per-sound playback options",
            columns: ["Option", "Range / Effect"],
            rows: [
              [
                "pitch",
                "0.5–2× preset frequency scale",
                "Changes how high or low the sound feels by multiplying its frequencies.",
              ],
              [
                "duration",
                "40–1000 ms including tail",
                "Sets total sound length in milliseconds, including the release fade-out.",
              ],
              [
                "delay",
                "0–5000 ms start offset",
                "Waits this many milliseconds before the sound starts playing.",
              ],
              [
                "volume",
                "0–1 per-cue gain",
                "Sets this cue's volume relative to master volume; included in WAV exports.",
              ],
              [
                "waveform",
                '"sine" or "triangle" for tonal layers',
                "Sine sounds smooth and rounded; triangle adds brighter upper harmonics.",
              ],
              [
                "attack, decay, release",
                "0–1000 ms each, proportional fit",
                "Attack controls rise time, decay controls initial drop, and release controls fade-out.",
              ],
              [
                "sustain",
                "0–1 envelope sustain level",
                "Sets the steady volume held between decay and release.",
              ],
              [
                "spatial",
                "boolean or { x, y, distance, intensity }",
                "Positions the sound relative to the listener, or pass false for mono output.",
              ],
            ],
          },
          {
            type: "code",
            title: "export-wav.ts",
            language: "ts",
            code: `import { exportWav } from "@pipiu/core"\n\nconst wav = await exportWav("bubble", { pitch: 1.1, duration: 180 }, 44100)\nconst file = new Blob([wav], { type: "audio/wav" })`,
          },
          {
            type: "links",
            items: [
              {
                label: "Open Bubble in Playground",
                href: "/playground/?sound=bubble",
                useSoundLink: true,
                arrow: "right",
              },
            ],
          },
        ],
      },
    ],
  },

  "global-preferences": {
    id: "global-preferences",
    title: "Global Preferences",
    description: [
      "Keep one global mute and volume preference across every component, route, and single sound import. Audio activates strictly inside user gestures and never during SSR.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Shared runtime & localStorage sync",
        blocks: [
          {
            type: "code",
            title: "preferences.ts",
            language: "ts",
            code: `import { configurePipiu, pipiu, setMuted, setVolume, subscribePipiu } from "@pipiu/core"

const STORAGE_KEY = "pipiu-preferences"

// Restore preferences safely in the browser after mount
if (typeof window !== "undefined") {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null")
    if (saved && typeof saved.muted === "boolean" && typeof saved.volume === "number") {
      configurePipiu({ muted: saved.muted, volume: saved.volume })
    }
  } catch {
    // Ignore restricted storage environments
  }
}

// Subscribe to global updates (both pipiu and @pipiu/core/sounds/* share this state)
const unsubscribe = subscribePipiu((config) => {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ muted: config.muted, volume: config.volume }),
    )
  } catch {
    // Storage unavailable
  }
})

setVolume(0.45)
setMuted(false)
console.log(pipiu.configuration.muted)
unsubscribe()`,
          },
        ],
      },
    ],
  },

  "wav-export": {
    id: "wav-export",
    title: "WAV Export",
    description: [
      "Render any sound offline with ",
      term(
        "OfflineAudioContext",
        "A Web Audio context that renders audio straight into memory faster than real time instead of playing through speakers.",
        true,
      ),
      " and encode a standard ",
      term(
        "16-bit PCM WAV",
        "An uncompressed audio file format widely supported across browsers, video editors, and game engines.",
      ),
      " buffer at ",
      code("44100"),
      " or ",
      code("48000"),
      " Hz. Spatial sounds export as 2-channel stereo; passing ",
      code("spatial: false"),
      " exports 1-channel mono.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Render & download WAV locally",
        blocks: [
          {
            type: "code",
            title: "wav-download.ts",
            language: "ts",
            code: `import { encodeWav, exportWav, renderSound } from "@pipiu/core"

// 1. Direct WAV ArrayBuffer (44.1 kHz, 16-bit stereo spatial PCM)
const wavBuffer = await exportWav("bubble", {
  pitch: 1.15,
  duration: 180,
  spatial: { x: -0.3, y: 0.2, distance: 0.25, intensity: 0.85 },
})

// 2. Or inspect the AudioBuffer before encoding
const audioBuffer = await renderSound("success", { spatial: false }, 48000)
const monoWav = encodeWav(audioBuffer)

// 3. Trigger a browser download and revoke the object URL afterwards
const url = URL.createObjectURL(new Blob([wavBuffer], { type: "audio/wav" }))
const anchor = document.createElement("a")
anchor.href = url
anchor.download = "pipiu-bubble.wav"
anchor.click()
setTimeout(() => URL.revokeObjectURL(url), 1000)`,
          },
        ],
      },
    ],
  },

  "api-reference": {
    id: "api-reference",
    title: "API Reference",
    description: [
      "Core functions, playback result states, and adapter exports across all supported packages.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Core exports (@pipiu/core)",
        blocks: [
          {
            type: "table",
            caption: "Core package exports",
            columns: ["Symbol", "Purpose"],
            rows: [
              ["pipiu / createPipiu()", "Play, configure, mute, stop, and dispose audio engines"],
              [
                "@pipiu/core/sounds/<id>",
                "Tree-shakeable single SoundModule (.play, .render, .exportWav)",
                "Import just one sound so bundlers exclude the other 23 presets.",
              ],
              ["createSoundPlayer(mods)", "Isolated engine bundling only the passed SoundModules"],
              [
                "spatialFromInteraction(src)",
                "Compute { x, y, distance } from pointer or element",
                "Turns a click or element's screen position into spatial coordinates automatically.",
              ],
              [
                "attachSound / bindSounds",
                "DOM listener and data-pipiu-sound attribute delegation",
              ],
              [
                "setMuted / toggleMute / setVolume",
                "Global runtime controls shared with single sounds",
              ],
              [
                "exportWav / renderSound",
                "Offline 16-bit PCM WAV export at 44.1 or 48 kHz",
                "Download or process uncompressed audio without playing it live.",
              ],
              [
                "getAudioSupport()",
                "SSR-safe Web Audio, OfflineAudioContext, and HRTF checks",
                "Safely check browser capabilities before showing WAV export or spatial UI.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Playback result & fallbacks",
        blocks: [
          {
            type: "paragraph",
            content: [
              code("play()"),
              " never throws for browser autoplay blocks or missing Web Audio. Inspect ",
              code("result.status"),
              " to keep visual feedback consistent:",
            ],
          },
          {
            type: "code",
            title: "playback-result.ts",
            language: "ts",
            code: `const result = await pipiu.play("success")

if (result.status === "started") {
  const completion = await result.playback.finished
  // "ended" | "stopped" | "replaced" | "muted" | "interrupted" | "disposed" | "failed"
} else {
  // "muted" | "blocked" | "unavailable" | "cancelled" | "failed" | "disposed"
}`,
          },
        ],
      },
      {
        type: "section",
        heading: "Framework adapters",
        blocks: [
          {
            type: "table",
            caption: "Framework adapter exports",
            columns: ["Package", "Key Exports"],
            rows: [
              [
                "@pipiu/react",
                "PipiuProvider, usePipiu, useSound, usePipiuControls, SoundButton, SoundTrigger",
              ],
              [
                "@pipiu/next",
                "PipiuAppProvider, PipiuNextProvider, createNextSoundHandler, React exports",
              ],
              [
                "@pipiu/vue",
                "PipiuPlugin, createPipiuPlugin, useSound, usePipiuControls, usePipiu, SoundButton, vSound",
              ],
              [
                "@pipiu/nuxt",
                "createPipiuNuxtPlugin, pipiuNuxtModule, useSound, usePipiuControls, SoundButton, vSound",
              ],
            ],
          },
        ],
      },
    ],
  },

  "typescript-types": {
    id: "typescript-types",
    title: "TypeScript Types",
    description: [
      "Core interfaces and union types exported by ",
      code("@pipiu/core"),
      " for strict TypeScript applications.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Key definitions",
        blocks: [
          {
            type: "code",
            title: "types.d.ts",
            language: "ts",
            code: `import type {
  AudioSupport,
  Configuration,
  PlayResult,
  Playback,
  Preset,
  SampleRate,
  SoundId,
  SoundModule,
  SoundOptions,
  SpatialOptions,
} from "@pipiu/core"`,
          },
        ],
      },
    ],
  },

  "browser-compatibility": {
    id: "browser-compatibility",
    title: "Browser Compatibility",
    description: [
      "Pipiu relies on standard Web Audio APIs with graceful fallbacks when optional features such as HRTF panning or ",
      term(
        "OfflineAudioContext",
        "Used for rendering WAV files and resuming paused sounds; falls back gracefully when unavailable.",
        true,
      ),
      " are unavailable.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Feature matrix",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("AudioContext & Safari:"),
                " automatically falls back to ",
                code("webkitAudioContext"),
                " when present and unlocks inside user gestures.",
              ],
              [
                strong("Spatial audio fallbacks:"),
                " prefers ",
                code("PannerNode"),
                " (",
                code("HRTF"),
                "), falling back cleanly to ",
                code("StereoPannerNode"),
                ", then an equal-power ",
                code("ChannelMergerNode"),
                " matrix, then mono distance gain.",
              ],
              [
                strong("Offline WAV & Pause/Resume:"),
                " requires ",
                code("OfflineAudioContext"),
                ". Call ",
                code("getAudioSupport()"),
                " before showing WAV download controls in restricted environments.",
              ],
            ],
          },
        ],
      },
    ],
  },

  troubleshooting: {
    id: "troubleshooting",
    title: "Troubleshooting",
    description: [
      "Common questions when integrating Web Audio UI cues across browsers and SSR frameworks.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Common scenarios",
        blocks: [
          {
            type: "list",
            gap: "relaxed",
            items: [
              [
                strong([code('result.status === "blocked"'), ":"]),
                " the browser’s ",
                term(
                  "autoplay policy",
                  "Browsers block audio triggered on page load or timers until the user clicks, taps, or presses a key.",
                ),
                " requires an active pointer or keyboard gesture. Trigger ",
                code("play()"),
                " directly inside ",
                code("click"),
                " or ",
                code("keydown"),
                " handlers rather than timers or mount effects.",
              ],
              [
                strong("SSR mismatch or ReferenceError:"),
                " never read ",
                code("localStorage"),
                " during initial render. Use ",
                code("@pipiu/next"),
                " or ",
                code("@pipiu/nuxt"),
                ", or restore preferences inside ",
                code("useEffect"),
                " / ",
                code("onMounted"),
                ".",
              ],
              [
                strong("Muted state or zero volume:"),
                " when ",
                code("muted: true"),
                " or ",
                code("volume: 0"),
                ", ",
                code("play()"),
                " skips initializing ",
                code("AudioContext"),
                " and returns ",
                code('{ status: "muted" }'),
                ".",
              ],
            ],
          },
        ],
      },
    ],
  },

  license: {
    id: "license",
    title: "License",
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
                " Geist and IBM Plex Mono are self-hosted under the SIL Open Font License 1.1.",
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
            type: "code",
            title: "terminal",
            language: "sh",
            code: `pnpm install --frozen-lockfile\npython3 docs/components/sync.py --check\npnpm format:check\npnpm lint\npnpm typecheck\npnpm build`,
          },
        ],
      },
    ],
  },

  changelog: {
    id: "changelog",
    title: "Changelog",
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

export function getDocPage(id: DocPageId): DocPageDefinition {
  return docPages[id] ?? docPages.introduction
}
