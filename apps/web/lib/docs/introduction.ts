import type { DocPageDefinition } from "./types.ts"
import { code, strong, term } from "./types.ts"

export const introductionPage: DocPageDefinition = {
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
      heading: "Published packages (v0.1.1)",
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
          caption: "Official Pipiu v0.1.1 npm packages",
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
}
