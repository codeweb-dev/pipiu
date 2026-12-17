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
      " directly in vanilla JavaScript or any frontend framework with zero runtime dependencies. Play cues imperatively, attach listeners to elements with ",
      code("attachSound"),
      ", or wire an entire document declaratively with ",
      code("bindSounds"),
      ".",
    ],
    blocks: [
      {
        type: "section",
        heading: "Overview & requirements",
        blocks: [
          {
            type: "paragraph",
            content: [
              code("@pipiu/core"),
              " works anywhere ES modules run: Vite, Astro, Svelte, Solid, Web Components, Electron, or plain bundled scripts. Importing it never initializes audio until ",
              code("play()"),
              " is called.",
            ],
          },
          {
            type: "list",
            items: [
              [
                strong("Runtime:"),
                " Node.js ",
                code("18+"),
                " (ESM) and modern Web Audio browsers",
              ],
              [strong("Dependencies:"), " Zero runtime dependencies"],
              [strong("Package on npm:"), " ", code("@pipiu/core@0.1.0")],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Installation",
        blocks: [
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
        heading: "Direct API, DOM helpers & tree-shaking",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Choose the style that matches your app: direct ",
              code("pipiu.play()"),
              " calls, element bindings with cleanup functions, declarative HTML attributes, or tree-shaken single-sound modules:",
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
                label: "attachSound & bindSounds",
                language: "js",
                filename: "src/bindings.js",
                highlightLines: [4, 10, 16],
                code: `import { attachSound, bindSounds } from "@pipiu/core"

// 1. Bind a single element (returns a cleanup function)
const detach = attachSound(document.querySelector("#cta"), "click", {
  event: "click",
  options: { pitch: 1.05 },
})

// 2. Delegate across any [data-pipiu-sound] element inside a container
const unbind = bindSounds(document, {
  events: ["click", "pointerenter"],
})

// Clean up when tearing down a view
detach()
unbind()`,
              },
              {
                id: "treeshake",
                label: "Tree-shaken player",
                language: "js",
                filename: "src/minimal-audio.js",
                highlightLines: [1, 2, 3, 6],
                code: `import { createSoundPlayer } from "@pipiu/core"
import { click } from "@pipiu/core/sounds/click"
import { success } from "@pipiu/core/sounds/success"

// Bundles ONLY click and success—excludes the other 22 presets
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
              " is active, any element with ",
              code("data-pipiu-sound"),
              " automatically plays its cue with pointer/element spatial positioning:",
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
                  "Comma-separated DOM event types (defaults to click)",
                ],
              },
              {
                cells: ["data-pipiu-pitch", 'data-pipiu-pitch="1.15"', "Pitch multiplier (0.5–2)"],
              },
              { cells: ["data-pipiu-volume", 'data-pipiu-volume="0.6"', "Per-cue volume (0–1)"] },
              {
                cells: [
                  "data-pipiu-duration",
                  'data-pipiu-duration="180"',
                  "Total cue duration in ms (40–1000)",
                ],
              },
              {
                cells: ["data-pipiu-delay", 'data-pipiu-delay="100"', "Start delay in ms (0–5000)"],
              },
              {
                cells: [
                  "data-pipiu-spatial",
                  'data-pipiu-spatial="false"',
                  "Set to false to disable spatial audio on this element",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Global preferences, async feedback & cleanup",
        blocks: [
          {
            type: "code",
            title: "src/form-audio.js",
            language: "js",
            highlightLines: [1, 4, 10, 15, 18],
            code: `import { pipiu, setMuted, setVolume, spatialFromElement, stopAllSounds } from "@pipiu/core"

// Adjust shared master settings anywhere in your app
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

// Stop active cues when navigating in a single-page app
window.addEventListener("popstate", () => stopAllSounds())`,
          },
        ],
      },
      {
        type: "section",
        heading: "Common JavaScript mistakes",
        blocks: [
          {
            type: "list",
            gap: "relaxed",
            items: [
              [
                strong("Forgetting to include non-click events in bindSounds:"),
                " If an element uses ",
                code('data-pipiu-event="pointerenter"'),
                ", make sure ",
                code("pointerenter"),
                " is included in ",
                code('bindSounds(document, { events: ["click", "pointerenter"] })'),
                ".",
              ],
              [
                strong("Not storing cleanup functions:"),
                " Both ",
                code("attachSound()"),
                " and ",
                code("bindSounds()"),
                " return unsubscribe functions. Call them when removing dynamic views to prevent duplicate listeners.",
              ],
              [
                strong("Using createPipiu() when you want shared mute:"),
                " ",
                code("createPipiu()"),
                " creates an isolated engine with its own mute/volume state. Use the shared ",
                code("pipiu"),
                " singleton if you want global controls (",
                code("setMuted"),
                ", ",
                code("setVolume"),
                ") to affect everything.",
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
      "Every published Pipiu package ships self-contained strict TypeScript declarations with zero ",
      code("any"),
      " types. Sound IDs, option bounds, spatial coordinates, and playback results narrow automatically at compile time.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Requirements & installation",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Works cleanly with TypeScript 5+ under ",
              code('"moduleResolution": "bundler"'),
              " or ",
              code('"NodeNext"'),
              " with ",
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
        heading: "Typed playback & discriminated results",
        blocks: [
          {
            type: "paragraph",
            content: [
              code("SoundId"),
              " is a strict union of all 24 sound identifiers, so typos fail at compile time. ",
              code("PlayResult"),
              " is a discriminated union on ",
              code("status"),
              ": checking ",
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
    // Narrowed to: "muted" | "blocked" | "unavailable" | "cancelled" | "failed" | "disposed"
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

// createSoundPlayer preserves the literal tuple type of passed modules!
const player = createSoundPlayer([click, success], { volume: 0.45, spatial: true })

await player.play("success", { pitch: 1.05 }) // Valid: "click" | "success"
// await player.play("bubble")                // Compile-time TypeScript error`,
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
        heading: "Common TypeScript mistakes",
        blocks: [
          {
            type: "list",
            gap: "relaxed",
            items: [
              [
                strong("Passing plain string where SoundId is required:"),
                " Type sound maps as ",
                code("Record<string, SoundId>"),
                " or use ",
                code("as const"),
                " so TypeScript keeps literal sound IDs.",
              ],
              [
                strong("Widening module arrays with SoundModule[]:"),
                " Let TypeScript infer ",
                code("createSoundPlayer([click, success])"),
                " directly instead of annotating ",
                code("const mods: SoundModule[]"),
                " if you want ",
                code("player.play(...)"),
                " restricted to only those two IDs.",
              ],
              [
                strong("React SyntheticEvent mismatch:"),
                " In React, pass ",
                code("event.nativeEvent"),
                " or ",
                code("event.currentTarget"),
                " to ",
                code("spatialFromInteraction()"),
                " or ",
                code("useSound().play(overrides, source)"),
                ".",
              ],
            ],
          },
          {
            type: "links",
            topPadding: true,
            items: [
              {
                label: "Browse all TypeScript Types",
                href: "/docs/#typescript-types",
                docId: "typescript-types",
                emphasized: true,
                arrow: "right",
              },
              {
                label: "Full API Reference",
                href: "/docs/#api-reference",
                docId: "api-reference",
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
      "Use Pipiu in plain HTML files, CMS embeds, or prototypes without Node.js, npm, or a bundler. Load ",
      code("@pipiu/core@0.1.0"),
      " directly from jsDelivr or unpkg as a native browser ",
      term(
        "ES module",
        'A standard JavaScript module loaded with <script type="module"> that supports import statements directly in modern browsers.',
      ),
      " (",
      code("pipiu.mjs"),
      ") or a classic ",
      term(
        "global script",
        "An IIFE bundle loaded via a standard <script> tag that exposes all Pipiu exports on window.Pipiu.",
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
              " (~44 KB raw, zero external imports). They export the entire core API plus all 24 individual sound objects (",
              code("click"),
              ", ",
              code("bubble"),
              ", ",
              code("sparkle"),
              ", etc.):",
            ],
          },
          {
            type: "table",
            caption: "Verified CDN URLs for @pipiu/core@0.1.0",
            columns: ["Bundle", "Provider", "URL"],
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
        heading: "Complete HTML examples",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Paste either example into an ",
              code("index.html"),
              " file. Notice how ",
              code("bindSounds(document)"),
              " activates every ",
              code("data-pipiu-sound"),
              " attribute automatically while ",
              code("toggleMute()"),
              " provides a global sound switch:",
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
        heading: "Self-hosting browser bundles",
        blocks: [
          {
            type: "paragraph",
            content: [
              "If your site uses a strict Content Security Policy (",
              code("script-src 'self'"),
              ") and cannot load external CDN scripts, copy ",
              code("node_modules/@pipiu/core/dist/browser/pipiu.mjs"),
              " (or ",
              code("pipiu.global.js"),
              ") into your static assets folder and import it from ",
              code("/assets/pipiu.mjs"),
              ".",
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Common CDN & HTML mistakes",
        blocks: [
          {
            type: "list",
            gap: "relaxed",
            items: [
              [
                strong('Opening file:// directly with <script type="module">:'),
                " Browsers enforce strict CORS on module scripts loaded from local ",
                code("file://"),
                " URLs. Serve the folder over HTTP (for example ",
                code("python3 -m http.server"),
                ") or use the classic ",
                code("pipiu.global.js"),
                " script tag.",
              ],
              [
                strong("Content-Security-Policy blocking the CDN:"),
                " Allow ",
                code("https://cdn.jsdelivr.net"),
                " or ",
                code("https://unpkg.com"),
                " in ",
                code("script-src"),
                ", or self-host ",
                code("dist/browser/pipiu.mjs"),
                ".",
              ],
              [
                strong("Pinning a version:"),
                " Always pin ",
                code("@pipiu/core@0.1.0"),
                " in production CDN URLs so unexpected major changes never break a static HTML page.",
              ],
            ],
          },
        ],
      },
    ],
  },
}
