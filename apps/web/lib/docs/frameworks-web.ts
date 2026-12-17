import type { DocPageDefinition } from "./types.ts"
import { code, strong, term } from "./types.ts"

export const webFrameworkPages: Record<
  "javascript" | "typescript" | "no-build-step",
  DocPageDefinition
> = {
  javascript: {
    id: "javascript",
    title: "JavaScript",
    keywords: [
      "javascript",
      "vanilla",
      "core",
      "attachSound",
      "bindSounds",
      "data-pipiu-sound",
      "createSoundPlayer",
      "createPipiu",
    ],
    description: [
      "Use ",
      code("@pipiu/core"),
      " in vanilla JavaScript or any frontend framework with zero dependencies. Call ",
      code("pipiu.play()"),
      ", bind elements with ",
      code("attachSound"),
      ", or wire HTML attributes with ",
      code("bindSounds"),
      ".",
    ],
    blocks: [
      {
        type: "section",
        heading: "Installation",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Works anywhere ES modules run (Vite, Astro, Svelte, Solid, Web Components, Electron). Requires Node.js ",
              code("18+"),
              " and zero runtime dependencies.",
            ],
          },
          {
            type: "install",
            packages: ["@pipiu/core"],
            label: "Install @pipiu/core",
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
        heading: "Usage patterns",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Pick direct calls, DOM element bindings with cleanup functions, or a tree-shaken subset player:",
            ],
          },
          {
            type: "code-tabs",
            ariaLabel: "JavaScript integration patterns",
            tabs: [
              {
                id: "direct",
                label: "Direct API",
                language: "js",
                filename: "src/audio.js",
                highlightLines: [1, 5, 6, 7],
                code: `import { pipiu, spatialFromInteraction } from "@pipiu/core"

const saveButton = document.querySelector("#save")
saveButton?.addEventListener("click", async (event) => {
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
                id: "dom",
                label: "DOM helpers",
                language: "js",
                filename: "src/bindings.js",
                highlightLines: [4, 10, 16],
                code: `import { attachSound, bindSounds } from "@pipiu/core"

// Bind a single element (returns a cleanup function)
const detach = attachSound(document.querySelector("#cta"), "click", {
  event: "click",
  options: { pitch: 1.05 },
})

// Delegate across any [data-pipiu-sound] element
const unbind = bindSounds(document, {
  events: ["click", "pointerenter"],
})

// Clean up when tearing down a view
detach()
unbind()`,
              },
              {
                id: "treeshake",
                label: "Subset player",
                language: "js",
                filename: "src/minimal-audio.js",
                highlightLines: [1, 2, 3, 6],
                code: `import { createSoundPlayer } from "@pipiu/core"
import { click } from "@pipiu/core/sounds/click"
import { success } from "@pipiu/core/sounds/success"

// Bundles only click and success, excluding the other 22 presets
const player = createSoundPlayer([click, success], { volume: 0.45 })
await player.play("click")`,
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Declarative data-pipiu-* attributes",
        blocks: [
          {
            type: "paragraph",
            content: [
              "When ",
              code("bindSounds(document)"),
              " is active, elements with ",
              code("data-pipiu-sound"),
              " play automatically with spatial positioning:",
            ],
          },
          {
            type: "table",
            caption: "Supported data-pipiu-* HTML attributes",
            columns: ["Attribute", "Example", "Effect"],
            codeColumns: [0, 1],
            rows: [
              {
                cells: ["data-pipiu-sound", 'data-pipiu-sound="pop"', "SoundId to play (required)"],
              },
              {
                cells: [
                  "data-pipiu-event",
                  'data-pipiu-event="pointerenter"',
                  "Comma-separated events (defaults to click)",
                ],
              },
              {
                cells: [
                  "data-pipiu-pitch",
                  'data-pipiu-pitch="1.15"',
                  "Pitch multiplier (0.5 to 2)",
                ],
              },
              {
                cells: ["data-pipiu-volume", 'data-pipiu-volume="0.6"', "Per-cue volume (0 to 1)"],
              },
              {
                cells: [
                  "data-pipiu-duration",
                  'data-pipiu-duration="180"',
                  "Duration in ms (40 to 1000)",
                ],
              },
              { cells: ["data-pipiu-delay", 'data-pipiu-delay="100"', "Delay in ms (0 to 5000)"] },
              {
                cells: [
                  "data-pipiu-spatial",
                  'data-pipiu-spatial="false"',
                  "Disable spatial audio for this element",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Global controls, async feedback & cleanup",
        blocks: [
          {
            type: "code",
            title: "src/form-audio.js",
            language: "js",
            highlightLines: [1, 4, 10, 15, 18],
            code: `import { pipiu, setMuted, setVolume, spatialFromElement, stopAllSounds } from "@pipiu/core"

// Update shared master settings anywhere
setVolume(0.5)
setMuted(false)

const form = document.querySelector("#checkout-form")
form?.addEventListener("submit", async (event) => {
  event.preventDefault()
  const spatial = spatialFromElement(form)
  void pipiu.play("tap", { spatial })

  try {
    const res = await fetch("/api/checkout", { method: "POST" })
    if (!res.ok) throw new Error("Request failed")
    void pipiu.play("success", { spatial })
  } catch {
    void pipiu.play("error", { spatial })
  }
})

// Stop active sounds on navigation
window.addEventListener("popstate", () => stopAllSounds())`,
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
                strong("Missing custom events in bindSounds:"),
                " If you use ",
                code('data-pipiu-event="pointerenter"'),
                ", include ",
                code('"pointerenter"'),
                " in ",
                code('bindSounds(document, { events: ["click", "pointerenter"] })'),
                ".",
              ],
              [
                strong("Not calling cleanup:"),
                " Call the unsubscribe function returned by ",
                code("attachSound()"),
                " or ",
                code("bindSounds()"),
                " when removing dynamic views.",
              ],
              [
                strong("createPipiu() vs shared pipiu:"),
                " ",
                code("createPipiu()"),
                " has isolated mute and volume state. Use ",
                code("pipiu"),
                " when you want global controls to apply everywhere.",
              ],
            ],
          },
        ],
      },
    ],
  },

  typescript: {
    id: "typescript",
    title: "TypeScript",
    keywords: [
      "typescript",
      "types",
      "SoundId",
      "SoundOptions",
      "PlayResult",
      "SoundModule",
      "strict",
    ],
    description: [
      "All Pipiu packages ship strict TypeScript declarations with zero ",
      code("any"),
      " types. Sound IDs, option bounds, and playback results narrow at compile time.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Installation",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Works with TypeScript 5+ using ",
              code('"moduleResolution": "bundler"'),
              " or ",
              code('"NodeNext"'),
              " and ",
              code('"strict": true'),
              ":",
            ],
          },
          {
            type: "install",
            packages: ["@pipiu/core"],
            label: "Install @pipiu/core for TypeScript",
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
        heading: "Typed playback & narrowing",
        blocks: [
          {
            type: "paragraph",
            content: [
              code("SoundId"),
              " catches invalid sound names at compile time, and checking ",
              code('result.status === "started"'),
              " narrows ",
              code("result.playback"),
              " safely:",
            ],
          },
          {
            type: "code-tabs",
            ariaLabel: "TypeScript usage examples",
            tabs: [
              {
                id: "strict",
                label: "PlayResult",
                language: "ts",
                filename: "src/audio/trigger.ts",
                highlightLines: [12, 23, 29],
                code: `import {
  pipiu,
  spatialFromInteraction,
  type Completion,
  type PlayResult,
  type SoundId,
  type SoundOptions,
} from "@pipiu/core"

const cue: SoundId = "bubble"
const defaults: SoundOptions = {
  pitch: 1.1,
  duration: 180,
  delay: 0,
  spatial: { x: -0.25, y: 0.1, distance: 0.3, intensity: 0.8 },
}

export async function triggerCue(event: PointerEvent): Promise<PlayResult> {
  const result = await pipiu.play(cue, {
    ...defaults,
    spatial: spatialFromInteraction(event),
  })

  if (result.status === "started") {
    const completion: Completion = await result.playback.finished
    console.info("Completed:", completion)
  } else {
    // "muted" | "blocked" | "unavailable" | "cancelled" | "failed" | "disposed"
    console.info("Did not start:", result.status)
  }

  return result
}`,
              },
              {
                id: "narrow-player",
                label: "Subset player",
                language: "ts",
                filename: "src/audio/player.ts",
                highlightLines: [5, 7],
                code: `import { createSoundPlayer } from "@pipiu/core"
import { click } from "@pipiu/core/sounds/click"
import { success } from "@pipiu/core/sounds/success"

// Preserves the literal union of passed sound modules
const player = createSoundPlayer([click, success], { volume: 0.45, spatial: true })

await player.play("success", { pitch: 1.05 }) // Valid: "click" | "success"
// await player.play("bubble")                // Compile-time error`,
              },
              {
                id: "dom-types",
                label: "DOM & WAV",
                language: "ts",
                filename: "src/audio/export.ts",
                highlightLines: [6, 12],
                code: `import {
  attachSound,
  exportWav,
  type AttachSoundOptions,
  type SampleRate,
} from "@pipiu/core"

export function bindAction(button: HTMLButtonElement) {
  const config: AttachSoundOptions = {
    event: "click",
    options: { pitch: 1.08 },
    onPlay(result) {
      if (result.status === "started") console.debug(result.playback.state)
    },
  }
  return attachSound(button, "click", config)
}

export async function renderClickWav(sampleRate: SampleRate = 44100): Promise<ArrayBuffer> {
  return exportWav("click", { spatial: false }, sampleRate)
}`,
              },
            ],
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
                strong("Plain string where SoundId is expected:"),
                " Type sound maps as ",
                code("Record<string, SoundId>"),
                " or use ",
                code("as const"),
                ".",
              ],
              [
                strong("Widening module tuples:"),
                " Let TypeScript infer ",
                code("createSoundPlayer([click, success])"),
                " instead of annotating ",
                code("SoundModule[]"),
                ".",
              ],
              [
                strong("React SyntheticEvent:"),
                " Pass ",
                code("event.nativeEvent"),
                " or ",
                code("event.currentTarget"),
                " into spatial helpers.",
              ],
            ],
          },
          {
            type: "links",
            topPadding: true,
            items: [
              {
                label: "TypeScript Types",
                href: "/docs/#typescript-types",
                docId: "typescript-types",
                emphasized: true,
                arrow: "right",
              },
              { label: "API Reference", href: "/docs/#api-reference", docId: "api-reference" },
            ],
          },
        ],
      },
    ],
  },

  "no-build-step": {
    id: "no-build-step",
    title: "No Build Step",
    keywords: [
      "html",
      "cdn",
      "jsdelivr",
      "unpkg",
      "script",
      "pipiu.mjs",
      "pipiu.global.js",
      "window.Pipiu",
      "no bundler",
    ],
    description: [
      "Use Pipiu in plain HTML without npm or a bundler. Load ",
      code("@pipiu/core@0.1.0"),
      " as a browser ",
      term("ES module", 'Loaded with <script type="module"> using standard import syntax.'),
      " (",
      code("pipiu.mjs"),
      ") or ",
      term("global script", "Loaded with a classic <script> tag and exposed on window.Pipiu."),
      " (",
      code("pipiu.global.js"),
      ").",
    ],
    blocks: [
      {
        type: "section",
        heading: "CDN bundles",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Both minified bundles (~44 KB raw, zero external imports) export the full core API and all 24 sound modules:",
            ],
          },
          {
            type: "table",
            caption: "Verified CDN URLs for @pipiu/core@0.1.0",
            columns: ["Bundle", "CDN", "URL"],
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
        heading: "HTML examples",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Drop any example below into ",
              code("index.html"),
              ". ",
              code("bindSounds(document)"),
              " wires every ",
              code("data-pipiu-sound"),
              " button automatically:",
            ],
          },
          {
            type: "code-tabs",
            ariaLabel: "No build step HTML integration examples",
            tabs: [
              {
                id: "esm-jsdelivr",
                label: "ESM (jsDelivr)",
                language: "html",
                filename: "index.html",
                highlightLines: [4, 5, 10, 11, 12, 14],
                code: `<!doctype html>
<html lang="en">
  <body>
    <button data-pipiu-sound="pop">Pop</button>
    <button data-pipiu-sound="toggle-on" data-pipiu-pitch="1.1">Enable</button>
    <button id="custom">Play Sparkle</button>
    <button id="mute" aria-pressed="false">Sound on</button>

    <script type="module">
      import {
        bindSounds,
        sparkle,
        toggleMute,
      } from "https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.mjs"

      bindSounds(document)

      document.getElementById("custom")?.addEventListener("click", () => {
        void sparkle.play({ volume: 0.6 })
      })

      const muteBtn = document.getElementById("mute")
      muteBtn?.addEventListener("click", () => {
        const muted = toggleMute()
        muteBtn.textContent = muted ? "Sound off" : "Sound on"
        muteBtn.setAttribute("aria-pressed", String(muted))
      })
    </script>
  </body>
</html>`,
              },
              {
                id: "iife-jsdelivr",
                label: "Global script",
                language: "html",
                filename: "index.html",
                highlightLines: [7, 9, 11],
                code: `<!doctype html>
<html lang="en">
  <body>
    <button id="btn">Click sound</button>
    <button id="mute">Mute</button>

    <script src="https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.global.js"></script>
    <script>
      const { attachSound, toggleMute } = window.Pipiu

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
                id: "esm-unpkg",
                label: "ESM (unpkg)",
                language: "html",
                filename: "index.html",
                highlightLines: [7, 9],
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
        ],
      },
      {
        type: "section",
        heading: "Self-hosting & common mistakes",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Strict CSP:"),
                " Copy ",
                code("node_modules/@pipiu/core/dist/browser/pipiu.mjs"),
                " into your static assets and import it locally, or allow jsDelivr/unpkg in ",
                code("script-src"),
                ".",
              ],
              [
                strong("Local file:// URLs:"),
                " Serve over HTTP (for example ",
                code("python3 -m http.server"),
                ") when using ",
                code('<script type="module">'),
                ", or use ",
                code("pipiu.global.js"),
                ".",
              ],
              [
                strong("Pin version 0.1.0:"),
                " Always pin ",
                code("@pipiu/core@0.1.0"),
                " in production CDN URLs.",
              ],
            ],
          },
        ],
      },
    ],
  },
}
