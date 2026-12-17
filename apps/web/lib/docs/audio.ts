import type { DocPageDefinition } from "./types.ts"
import { code, strong, term } from "./types.ts"

export const audioPages: Record<
  | "sound-library"
  | "playback"
  | "spatial-audio"
  | "customization"
  | "global-preferences"
  | "wav-export",
  DocPageDefinition
> = {
  "sound-library": {
    id: "sound-library",
    title: "Sound Library",
    keywords: [
      "sounds",
      "catalog",
      "24",
      "asmr",
      "presets",
      "tree-shaking",
      "sound id",
      "waveform",
      "click",
      "pop",
      "bubble",
      "success",
      "error",
      "toggle",
    ],
    description: [
      "Pipiu includes 24 ",
      term(
        "procedurally synthesized",
        "Each sound is calculated live with Web Audio oscillators, colored noise, and filters instead of loading MP3 or WAV files.",
      ),
      ", ASMR-inspired UI cues grouped into six functional categories. Every cue is short, tactile, and tuned to feel responsive without fatiguing the ear.",
    ],
    blocks: [
      { type: "demo", id: "sound-library" },
      {
        type: "section",
        heading: "All 24 sounds and recommended use cases",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Each sound has a stable kebab-case ",
              code("SoundId"),
              " (such as ",
              code('"toggle-on"'),
              ") and a matching single-sound module under ",
              code("@pipiu/core/sounds/<id>"),
              " whose named export uses camelCase (such as ",
              code("toggleOn"),
              ").",
            ],
          },
          {
            type: "table",
            caption: "All 24 Pipiu procedural sounds, durations, and recommended UI use cases",
            columns: ["Sound ID", "Category", "Duration", "Character & Recommended Use Cases"],
            codeColumns: [0, 2],
            rows: [
              {
                cells: [
                  "click",
                  "Interaction",
                  "55 ms",
                  "A soft, crisp mechanical switch click. Best for primary buttons, toolbar actions, and toolbar links.",
                ],
              },
              {
                cells: [
                  "tap",
                  "Interaction",
                  "75 ms",
                  "A soft, cushioned silicone tap. Best for mobile-style touch targets, quantity steppers, and card presses.",
                ],
              },
              {
                cells: [
                  "hover",
                  "Interaction",
                  "42 ms",
                  "A delicate, barely audible tactile tick. Use sparingly for deliberate focus highlights or scrubbed sliders.",
                ],
              },
              {
                cells: [
                  "pop",
                  "Interaction",
                  "105 ms",
                  "A rounded, buoyant bubble pop. Best for chips, add-to-cart buttons, pill filters, and quick reactions.",
                ],
              },
              {
                cells: [
                  "success",
                  "Feedback",
                  "270 ms",
                  "A warm, harmonious two-note confirmation. Best for saved forms, copied text, and succeeded API requests.",
                ],
              },
              {
                cells: [
                  "error",
                  "Feedback",
                  "195 ms",
                  "A soft, muted double wood knock. Best for validation failures, rejected requests, and destructive confirmations.",
                ],
              },
              {
                cells: [
                  "warning",
                  "Feedback",
                  "220 ms",
                  "A gentle, hollow two-beat pulse. Best for unsaved-changes prompts, rate limits, and cautionary notices.",
                ],
              },
              {
                cells: [
                  "complete",
                  "Feedback",
                  "350 ms",
                  "A three-note sequence with a clean finish. Best for multi-step checkouts, file uploads, and finished AI runs.",
                ],
              },
              {
                cells: [
                  "open",
                  "Navigation",
                  "165 ms",
                  "A smooth, airy unfolding rise. Best for opening modals, drawers, command palettes, and dropdown menus.",
                ],
              },
              {
                cells: [
                  "close",
                  "Navigation",
                  "140 ms",
                  "A soft, cushioned closing glide. Best for dismissing dialogs, collapsing sheets, and closing popovers.",
                ],
              },
              {
                cells: [
                  "back",
                  "Navigation",
                  "130 ms",
                  "A subtle reverse pull and soft settle. Best for back buttons, undo actions, and breadcrumb navigation.",
                ],
              },
              {
                cells: [
                  "swipe",
                  "Navigation",
                  "155 ms",
                  "A silky, directional air sweep. Best for carousel slides, tab switches, and swipe-to-dismiss cards.",
                ],
              },
              {
                cells: [
                  "toggle-on",
                  "Controls",
                  "95 ms",
                  "A crisp, springy mechanical snap on. Best for enabling switches, dark/sound toggles, and active filters.",
                ],
              },
              {
                cells: [
                  "toggle-off",
                  "Controls",
                  "90 ms",
                  "A soft, cushioned mechanical release off. Best for disabling switches and turning off feature flags.",
                ],
              },
              {
                cells: [
                  "select",
                  "Controls",
                  "82 ms",
                  "A delicate, crystalline selection tick. Best for checkboxes checked, radio options, tabs, and menu items.",
                ],
              },
              {
                cells: [
                  "deselect",
                  "Controls",
                  "75 ms",
                  "A gentle, soft release tick. Best for unchecking checkboxes, clearing filters, and removing selected tags.",
                ],
              },
              {
                cells: [
                  "sparkle",
                  "Delight",
                  "320 ms",
                  "Soft, shimmering glass particles in sequence. Best for AI generation starts, magic actions, and bookmarks.",
                ],
              },
              {
                cells: [
                  "bubble",
                  "Delight",
                  "145 ms",
                  "A natural, rounded water droplet. Best for playful confirmations, reactions, and lightweight onboarding hints.",
                ],
              },
              {
                cells: [
                  "heart",
                  "Delight",
                  "260 ms",
                  "A warm, gentle double heartbeat. Best for likes, favorites, wishlists, and sponsor appreciation.",
                ],
              },
              {
                cells: [
                  "achievement",
                  "Delight",
                  "470 ms",
                  "A rich, uplifting harmonic progression. Best for completed milestones, streaks, and unlocked rewards.",
                ],
              },
              {
                cells: [
                  "notification",
                  "Communication",
                  "285 ms",
                  "A delicate, resonant glass chime. Best for inbox alerts, reminders, and high-priority toast banners.",
                ],
              },
              {
                cells: [
                  "send",
                  "Communication",
                  "165 ms",
                  "A smooth, lightweight rising glide. Best for sending chat messages, comments, or AI prompts.",
                ],
              },
              {
                cells: [
                  "receive",
                  "Communication",
                  "185 ms",
                  "A soft, cushioned incoming landing. Best for incoming chat replies and live collaboration updates.",
                ],
              },
              {
                cells: [
                  "message",
                  "Communication",
                  "225 ms",
                  "A playful, warm double bubble pop. Best for new thread pings and unread conversation badges.",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Importing single sounds vs. the full catalog",
        blocks: [
          {
            type: "paragraph",
            content: [
              "You can trigger any cue by string ID through ",
              code("pipiu.play(id)"),
              ", or import individual ",
              code("SoundModule"),
              " entry points when you want your bundler to tree-shake unused recipes.",
            ],
          },
          {
            type: "code-tabs",
            ariaLabel: "Sound import patterns",
            tabs: [
              {
                id: "single",
                label: "Single sound",
                language: "ts",
                filename: "src/actions.ts",
                code: `import { toggleOn } from "@pipiu/core/sounds/toggle-on"
import { toggleOff } from "@pipiu/core/sounds/toggle-off"

export async function handleSwitchChange(checked: boolean) {
  await (checked ? toggleOn : toggleOff).play()
}`,
              },
              {
                id: "player",
                label: "Subset player",
                language: "ts",
                filename: "src/audio-subset.ts",
                code: `import { createSoundPlayer } from "@pipiu/core"
import { click } from "@pipiu/core/sounds/click"
import { success } from "@pipiu/core/sounds/success"
import { error } from "@pipiu/core/sounds/error"

// Only these 3 sound recipes are included in your bundle
export const uiAudio = createSoundPlayer([click, success, error])

await uiAudio.play("success")`,
              },
              {
                id: "catalog",
                label: "Full catalog",
                language: "ts",
                filename: "src/inspect-catalog.ts",
                code: `import { catalog, getSound } from "@pipiu/core"

// Safe during SSR — never initializes AudioContext
console.log(catalog.length) // 24

const bubble = getSound("bubble")
console.log(bubble?.defaults.duration) // 145
console.log(bubble?.spatial.label) // "Droplet ripple"`,
              },
            ],
          },
          {
            type: "callout",
            tone: "note",
            title: "Website animated icons are private",
            content: [
              "Pipiu's npm packages distribute sound synthesis and audio adapters only. The 24 animated icons shown on this website are private visual demos and are not exported by any ",
              code("@pipiu/*"),
              " package.",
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
                label: "Browse full Sound Library",
                href: "/sounds/",
                useSoundLink: true,
                arrow: "right",
              },
              {
                label: "Playback & Lifecycle",
                href: "/docs/#playback",
                docId: "playback",
                arrow: "right",
              },
              {
                label: "Real-World Examples",
                href: "/docs/#examples",
                docId: "examples",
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
    keywords: [
      "play",
      "pause",
      "resume",
      "stop",
      "replay",
      "autoplay",
      "audiocontext",
      "lifecycle",
      "polyphony",
      "overlap",
      "playresult",
      "dispose",
    ],
    description: [
      "Trigger sounds safely inside user interactions, inspect ",
      code("PlayResult"),
      " without try/catch boilerplate, control active playback handles, and manage Web Audio lifecycle and browser autoplay rules cleanly.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Overview",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Browsers protect users from unexpected noise through ",
              term(
                "autoplay policies",
                "Web browsers keep a new AudioContext suspended until a user clicks, taps, or presses a key inside the page.",
              ),
              ". Pipiu handles this automatically: ",
              code("AudioContext"),
              " is never created on page load or SSR. Instead, the first ",
              code("play()"),
              " call inside a click, tap, or keydown handler unlocks audio lazily, renders the cue, and releases all audio nodes automatically once the sound ends.",
            ],
          },
        ],
      },
      { type: "demo", id: "playback" },
      {
        type: "section",
        heading: "Ways to play a sound",
        blocks: [
          {
            type: "table",
            caption: "Playback entry points in @pipiu/core",
            columns: ["Method", "Best For", "Shared Global Mute & Volume"],
            codeColumns: [0],
            rows: [
              {
                cells: [
                  'pipiu.play("click", options?)',
                  "General app usage with all 24 sounds available by string ID",
                  "Yes (shared runtime)",
                ],
              },
              {
                cells: [
                  "bubble.play(options?)",
                  "Tree-shakeable single-sound imports from @pipiu/core/sounds/<id>",
                  "Yes (shared runtime)",
                ],
              },
              {
                cells: [
                  "playSound(module, options?)",
                  "Playing a dynamic SoundModule or custom Definition",
                  "Yes (shared runtime)",
                ],
              },
              {
                cells: [
                  "createPipiu(config).play(id)",
                  "Isolated audio channel with its own AudioContext, mute, and volume",
                  "No (isolated instance)",
                ],
              },
              {
                cells: [
                  "createSoundPlayer(mods).play(id)",
                  "Isolated subset engine with strict union types for only the chosen sounds",
                  "No (isolated instance)",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Inspecting PlayResult and Playback handles",
        blocks: [
          {
            type: "paragraph",
            content: [
              code("play()"),
              " always resolves to a discriminated union ",
              code("PlayResult"),
              " and never throws for autoplay blocks, mute states, or missing Web Audio. When ",
              code('result.status === "started"'),
              ", ",
              code("result.playback"),
              " exposes live controls and a ",
              code("finished"),
              " promise.",
            ],
          },
          {
            type: "code",
            title: "playback-handle.ts",
            language: "ts",
            highlightLines: [3, 5, 11],
            code: `import { pipiu } from "@pipiu/core"

const result = await pipiu.play("achievement", { duration: 470 })

if (result.status === "started") {
  const { playback } = result

  console.log(playback.state) // "playing"
  console.log(playback.position) // elapsed ms on the Web Audio clock

  const completion = await playback.finished
  // "ended" | "stopped" | "replaced" | "muted" | "interrupted" | "disposed" | "failed"
  console.log("Finished because:", completion)
} else {
  // "muted" | "blocked" | "unavailable" | "cancelled" | "failed" | "disposed"
  console.log("Did not play:", result.status)
}`,
          },
          {
            type: "table",
            caption: "PlayResult status values",
            columns: ["Status", "Meaning", "Recommended Handling"],
            codeColumns: [0],
            rows: [
              {
                cells: [
                  '"started"',
                  "Audio started (or scheduled with delay); playback handle is attached.",
                  "Await playback.finished or call stop/pause/resume if needed.",
                ],
              },
              {
                cells: [
                  '"muted"',
                  "Engine is muted or volume is 0. AudioContext was not initialized.",
                  "No action needed; keep visual feedback unchanged.",
                ],
              },
              {
                cells: [
                  '"blocked"',
                  "Browser autoplay policy suspended AudioContext outside a user gesture.",
                  "Trigger play() from a click, pointerdown, or keydown event.",
                ],
              },
              {
                cells: [
                  '"unavailable"',
                  "Running on the server (SSR) or an environment without Web Audio.",
                  "Safe no-op; no guards required.",
                ],
              },
              {
                cells: [
                  '"cancelled"',
                  "Playback was stopped or replaced while starting or waiting on delay.",
                  "Normal when users click rapidly with overlap: false.",
                ],
              },
              {
                cells: [
                  '"disposed"',
                  "dispose() was already called on this engine instance.",
                  "Create a new engine via createPipiu() if needed.",
                ],
              },
              {
                cells: [
                  '"failed"',
                  "An unexpected Web Audio runtime error occurred.",
                  "Log optionally; UI continues working silently.",
                ],
              },
            ],
          },
          {
            type: "table",
            caption: "Playback handle methods and properties",
            columns: ["Member", "Type", "Behavior"],
            codeColumns: [0, 1],
            rows: [
              {
                cells: ["state", "PlaybackState", '"playing" | "paused" | "resuming" | Completion'],
              },
              { cells: ["position", "number", "Elapsed milliseconds on the Web Audio clock."] },
              {
                cells: [
                  "finished",
                  "Promise<Completion>",
                  "Resolves once the sound ends, stops, or is replaced.",
                ],
              },
              {
                cells: [
                  "stop()",
                  "() => void",
                  'Immediately fades/stops active nodes and resolves finished with "stopped".',
                ],
              },
              {
                cells: [
                  "replay()",
                  "() => Promise<PlayResult>",
                  "Stops the current voice and replays the same sound and options from 0 ms.",
                ],
              },
              {
                cells: [
                  "pause()",
                  '() => PlaybackState | "unavailable"',
                  "Pauses at the current offset (requires OfflineAudioContext to resume cleanly).",
                ],
              },
              {
                cells: [
                  "resume()",
                  "() => Promise<PlaybackState>",
                  "Resumes a paused voice from its paused offset.",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Browser autoplay restrictions & async feedback",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Chrome, Safari, and Firefox block Web Audio if an ",
              code("AudioContext"),
              " is created inside a ",
              code("setTimeout"),
              ", ",
              code("useEffect"),
              ", or after an ",
              code("await fetch(...)"),
              " when the user has not interacted yet. To play a ",
              code('"success"'),
              " or ",
              code('"error"'),
              " cue after an async request, unlock the engine synchronously inside the button click that initiates the request:",
            ],
          },
          {
            type: "code",
            title: "async-unlock.ts",
            language: "ts",
            highlightLines: [4, 7, 10],
            code: `import { pipiu } from "@pipiu/core"

async function handleSaveClick() {
  // Unlock AudioContext inside the user gesture before awaiting network I/O
  await pipiu.initialize()

  const response = await fetch("/api/profile", { method: "POST" })
  if (response.ok) {
    await pipiu.play("success")
  } else {
    await pipiu.play("error")
  }
}`,
          },
        ],
      },
      {
        type: "section",
        heading: "Voice limiting, overlap, and lifecycle cleanup",
        blocks: [
          {
            type: "paragraph",
            content: [
              "By default, Pipiu configures ",
              code("overlap: false"),
              " and ",
              code("maxPolyphony: 4"),
              " (bounded between ",
              code("1"),
              " and ",
              code("8"),
              "). With ",
              code("overlap: false"),
              ", triggering a new sound cleanly replaces any active voice so rapid clicks never stack into harsh distortion. Enable ",
              code("overlap: true"),
              " only when you intentionally want concurrent layers (such as a rapid checklist or keyboard-like controls).",
            ],
          },
          {
            type: "code",
            title: "lifecycle.ts",
            language: "ts",
            code: `import { createPipiu } from "@pipiu/core"

const modalAudio = createPipiu({
  volume: 0.35,
  overlap: false,
  maxPolyphony: 2,
})

// Check if Web Audio exists without touching AudioContext
if (modalAudio.available()) {
  await modalAudio.play("open")
}

// Stop ringing sounds on route change or modal unmount
modalAudio.stopAll()

// Permanently close an isolated engine when tearing down a widget
await modalAudio.dispose()`,
          },
          {
            type: "callout",
            tone: "warning",
            title: "Do not dispose the shared singleton pipiu engine",
            content: [
              "Call ",
              code("stopAll()"),
              " or ",
              code("stopAllSounds()"),
              " on route transitions instead of ",
              code("pipiu.dispose()"),
              ". Disposing an engine permanently marks it ",
              code('"disposed"'),
              "—reserve ",
              code("dispose()"),
              " for isolated engines created with ",
              code("createPipiu()"),
              " or ",
              code("createSoundPlayer()"),
              ".",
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
                label: "Spatial Audio",
                href: "/docs/#spatial-audio",
                docId: "spatial-audio",
                arrow: "right",
              },
              {
                label: "Customization & ADSR",
                href: "/docs/#customization",
                docId: "customization",
                arrow: "right",
              },
              {
                label: "Troubleshooting Autoplay",
                href: "/docs/#troubleshooting",
                docId: "troubleshooting",
                arrow: "right",
              },
            ],
          },
        ],
      },
    ],
  },

  "spatial-audio": {
    id: "spatial-audio",
    title: "Spatial Audio",
    keywords: [
      "spatial",
      "3d",
      "hrtf",
      "panning",
      "panner",
      "stereopanner",
      "x",
      "y",
      "distance",
      "intensity",
      "spatialFromInteraction",
      "spatialFromElement",
      "spatialFromScreen",
    ],
    description: [
      "Spatial audio is native and enabled by default (",
      code("spatial: true"),
      "). Sounds gently originate from where the user clicked, tapped, or focused—creating physical feedback instead of flat, centered audio.",
    ],
    blocks: [
      {
        type: "section",
        heading: "What spatial audio does",
        blocks: [
          {
            type: "paragraph",
            content: [
              "In most web apps, every UI sound comes from the exact center of the speakers—even when the button sits in the top-left corner or a toast slides in from the bottom-right. Pipiu uses the browser's built-in ",
              term(
                "HRTF (Head-Related Transfer Function)",
                "A psychoacoustic filter built into Web Audio PannerNode that models left/right timing, head shadow, and subtle vertical cues.",
              ),
              " ",
              code("PannerNode"),
              " so cues subtly pan horizontally (",
              code("x"),
              "), shift vertically (",
              code("y"),
              "), and convey depth (",
              code("distance"),
              ") while staying comfortable on both headphones and laptop speakers.",
            ],
          },
        ],
      },
      { type: "demo", id: "spatial-audio" },
      {
        type: "section",
        heading: "Spatial coordinates and options",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Pass ",
              code("spatial: { x, y, distance, intensity }"),
              " to position any sound explicitly, or pass ",
              code("spatial: false"),
              " to bypass spatialization and render dry mono output.",
            ],
          },
          {
            type: "table",
            caption: "SpatialOptions parameters, defaults, and ranges",
            columns: ["Property", "Range", "Default", "Effect"],
            codeColumns: [0, 1, 2],
            rows: [
              {
                cells: [
                  "enabled",
                  "boolean",
                  "true",
                  "Set to false (or pass spatial: false directly) to disable spatialization for a cue.",
                ],
              },
              {
                cells: [
                  "x",
                  "-1 to 1",
                  "0",
                  "Horizontal position: -1 is far left, 0 is center, +1 is far right.",
                ],
              },
              {
                cells: [
                  "y",
                  "-1 to 1",
                  "0",
                  "Vertical position: -1 is bottom of viewport, 0 is middle, +1 is top of viewport.",
                ],
              },
              {
                cells: [
                  "distance",
                  "0 to 1",
                  "0.35",
                  "Perceived depth: 0 feels close and immediate; 1 feels softer and further away.",
                ],
              },
              {
                cells: [
                  "intensity",
                  "0 to 1",
                  "0.75",
                  "Wet/dry spatial strength: 0 stays nearly centered; 1 applies full 3D panning and room presence.",
                ],
              },
            ],
          },
          {
            type: "code",
            title: "manual-spatial.ts",
            language: "ts",
            highlightLines: [4, 10],
            code: `import { pipiu } from "@pipiu/core"

// Notification arriving from the top-right corner
await pipiu.play("notification", {
  spatial: { x: 0.72, y: 0.65, distance: 0.3, intensity: 0.85 },
})

// Opt out for a strictly centered mono cue
await pipiu.play("click", { spatial: false })`,
          },
        ],
      },
      {
        type: "section",
        heading: "Automatic positioning from pointer events & elements",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Instead of calculating screen coordinates manually, pass a DOM ",
              code("Event"),
              " or ",
              code("Element"),
              " into Pipiu's coordinate helpers. Framework components like ",
              code("<SoundButton>"),
              ", ",
              code("v-sound"),
              ", and ",
              code("bindSounds()"),
              " call ",
              code("spatialFromInteraction"),
              " automatically.",
            ],
          },
          {
            type: "code-tabs",
            ariaLabel: "Automatic spatial coordinate helpers",
            tabs: [
              {
                id: "interaction",
                label: "From event",
                language: "ts",
                filename: "src/button-spatial.ts",
                highlightLines: [4, 5],
                code: `import { pipiu, spatialFromInteraction } from "@pipiu/core"

button.addEventListener("click", (event) => {
  // Uses pointer (clientX/clientY) for clicks, or falls back to
  // the target element's bounding box for keyboard Enter/Space activation
  const spatial = spatialFromInteraction(event)
  void pipiu.play("pop", { spatial })
})`,
              },
              {
                id: "element",
                label: "From element",
                language: "ts",
                filename: "src/toast-spatial.ts",
                highlightLines: [5],
                code: `import { pipiu, spatialFromElement } from "@pipiu/core"

export function notifyAtElement(toastEl: HTMLElement) {
  // Computes { x, y } from toastEl.getBoundingClientRect() center
  const spatial = spatialFromElement(toastEl, { distance: 0.25, intensity: 0.85 })
  void pipiu.play("notification", { spatial })
}`,
              },
              {
                id: "screen",
                label: "From coordinates",
                language: "ts",
                filename: "src/canvas-spatial.ts",
                highlightLines: [4, 5, 6, 7, 8],
                code: `import { pipiu, spatialFromScreen } from "@pipiu/core"

export function playAtCanvasPoint(clientX: number, clientY: number) {
  const spatial = spatialFromScreen(
    { clientX, clientY, viewportWidth: window.innerWidth, viewportHeight: window.innerHeight },
    { distance: 0.2, intensity: 0.9 },
  )
  void pipiu.play("bubble", { spatial })
}`,
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "4-tier browser fallback chain",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Different browsers and audio hardware support different Web Audio nodes. Pipiu automatically selects the best available spatial path without throwing errors:",
            ],
          },
          {
            type: "list",
            items: [
              [
                strong("1. HRTF PannerNode (preferred):"),
                " full 3D horizontal, vertical, and distance modeling with subtle per-sound trajectories (for example, ",
                code("toggle-on"),
                " snaps slightly rightward and ",
                code("toggle-off"),
                " releases slightly leftward).",
              ],
              [
                strong("2. StereoPannerNode:"),
                " smooth left/right stereo panning paired with distance gain attenuation when HRTF ",
                code("PannerNode"),
                " is unavailable.",
              ],
              [
                strong("3. Equal-power ChannelMergerNode:"),
                " manual left/right gain matrix when ",
                code("StereoPannerNode"),
                " is unsupported.",
              ],
              [
                strong("4. Mono distance gain:"),
                " clean volume scaling in single-channel or constrained audio environments.",
              ],
            ],
          },
          {
            type: "paragraph",
            content: [
              "Disable spatial audio globally at any time with ",
              code("setSpatial(false)"),
              " or ",
              code("configurePipiu({ spatial: false })"),
              ".",
            ],
          },
        ],
      },
    ],
  },

  customization: {
    id: "customization",
    title: "Customization",
    keywords: [
      "pitch",
      "duration",
      "delay",
      "volume",
      "waveform",
      "sine",
      "triangle",
      "adsr",
      "attack",
      "decay",
      "sustain",
      "release",
      "envelope",
      "validateSoundOptions",
    ],
    description: [
      "Shape any of Pipiu's 24 sounds at runtime—adjusting pitch, duration, delay, waveform, and the ",
      term(
        "ADSR envelope",
        "Attack, Decay, Sustain, and Release — four parameters that control how quickly a sound fades in, settles, holds, and fades out.",
      ),
      "—without re-exporting audio files.",
    ],
    blocks: [
      { type: "demo", id: "customization" },
      {
        type: "section",
        heading: "Sound shaping in plain language",
        blocks: [
          {
            type: "paragraph",
            content: [
              "You do not need an audio engineering background to tailor Pipiu cues. Every customization option maps to a simple perceptual quality:",
            ],
          },
          {
            type: "list",
            items: [
              [
                strong("Pitch (0.5× to 2×):"),
                " makes the cue sound deeper (",
                code("0.8"),
                ") or brighter (",
                code("1.25"),
                "). Great for giving list items or ascending counters subtle variation without adding new sounds.",
              ],
              [
                strong("Duration (40–1000 ms):"),
                " controls total length including the fade-out tail. Shorter durations feel snappier; longer durations feel airier and more resonant.",
              ],
              [
                strong("Delay (0–5000 ms):"),
                " waits a precise number of milliseconds on the Web Audio clock before starting—useful for syncing a cue with a CSS transition or modal animation.",
              ],
              [
                strong("Volume (0–1):"),
                " scales this specific cue relative to the global master volume. Unlike global volume, per-sound ",
                code("volume"),
                " is also preserved inside offline WAV exports.",
              ],
              [
                strong('Waveform ("sine" or "triangle"):'),
                " ",
                code('"sine"'),
                " produces a pure, silky, rounded tone; ",
                code('"triangle"'),
                " adds gentle upper harmonics for slightly more crispness and presence.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Understanding ADSR (Attack, Decay, Sustain, Release)",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Every sound's volume rises and falls over time following a four-stage shape called an ",
              strong("ADSR envelope"),
              ":",
            ],
          },
          {
            type: "list",
            items: [
              [
                strong("Attack (0–1000 ms):"),
                " how fast the sound climbs from silence to peak loudness. Near ",
                code("0–5 ms"),
                " feels crisp and percussive (like a switch); ",
                code("20–60 ms"),
                " feels soft and airy.",
              ],
              [
                strong("Decay (0–1000 ms):"),
                " how quickly the sound drops from its initial peak down to the sustain level.",
              ],
              [
                strong("Sustain (0–1 level):"),
                " the loudness held in the middle of the cue (as a fraction of peak volume, not milliseconds). Lower sustain makes a pluck; higher sustain makes a chime.",
              ],
              [
                strong("Release (0–1000 ms):"),
                " how smoothly the sound fades back to silence at the end. Longer release adds a gentle tail.",
              ],
            ],
          },
          {
            type: "callout",
            tone: "tip",
            title: "Automatic proportional fitting",
            content: [
              "If ",
              code("attack + decay + release"),
              " exceeds ",
              code("duration"),
              ", Pipiu scales the stages proportionally so the cue always fits cleanly inside ",
              code("duration"),
              " with zero hard clipping or clicks.",
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "SoundOptions reference & validation",
        blocks: [
          {
            type: "table",
            caption: "All SoundOptions properties and supported bounds",
            columns: ["Option", "Type", "Supported Range", "Effect"],
            codeColumns: [0, 1, 2],
            rows: [
              {
                cells: [
                  "pitch",
                  "number",
                  "0.5 – 2",
                  "Multiplies preset oscillator frequencies (1 = preset default).",
                ],
              },
              {
                cells: [
                  "duration",
                  "number",
                  "40 – 1000 ms",
                  "Total cue duration including release tail.",
                ],
              },
              {
                cells: [
                  "delay",
                  "number",
                  "0 – 5000 ms",
                  "Start offset scheduled on the audio clock (default 0).",
                ],
              },
              {
                cells: [
                  "volume",
                  "number",
                  "0 – 1",
                  "Per-cue gain relative to master volume; included in WAV exports.",
                ],
              },
              {
                cells: [
                  "waveform",
                  '"sine" | "triangle"',
                  '"sine" | "triangle"',
                  "Tonal layer oscillator shape (smooth vs. brighter).",
                ],
              },
              {
                cells: [
                  "attack",
                  "number",
                  "0 – 1000 ms",
                  "Rise time from silence to peak amplitude.",
                ],
              },
              {
                cells: [
                  "decay",
                  "number",
                  "0 – 1000 ms",
                  "Fall time from peak amplitude to sustain level.",
                ],
              },
              {
                cells: [
                  "sustain",
                  "number",
                  "0 – 1",
                  "Held amplitude ratio between decay and release.",
                ],
              },
              { cells: ["release", "number", "0 – 1000 ms", "Fade-out tail duration to silence."] },
              {
                cells: [
                  "spatial",
                  "boolean | SpatialOptions",
                  "true / false / object",
                  "Spatial coordinates or false for centered mono output.",
                ],
              },
            ],
          },
          {
            type: "code",
            title: "customize-and-validate.ts",
            language: "ts",
            highlightLines: [4, 15],
            code: `import { pipiu, validateSoundOptions } from "@pipiu/core"

// Subtle pitch climbing across consecutive checklist items
export async function playStepTick(stepIndex: number) {
  const pitch = Math.min(1.4, 0.92 + stepIndex * 0.08)
  await pipiu.play("select", {
    pitch,
    duration: 90,
    waveform: "sine",
    attack: 2,
    release: 45,
  })
}

// Validate untrusted or user-supplied options before storing or rendering
const safeOptions = validateSoundOptions("bubble", {
  pitch: 1.15,
  duration: 180,
  volume: 0.75,
})`,
          },
          {
            type: "links",
            topPadding: true,
            items: [
              {
                label: "Experiment interactively in Playground",
                href: "/playground/?sound=bubble",
                useSoundLink: true,
                arrow: "right",
              },
              {
                label: "Export customized sound to WAV",
                href: "/docs/#wav-export",
                docId: "wav-export",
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
    keywords: [
      "mute",
      "volume",
      "spatial",
      "configurePipiu",
      "setMuted",
      "toggleMute",
      "setVolume",
      "setSpatial",
      "subscribePipiu",
      "localStorage",
      "preferences",
      "accessibility",
    ],
    description: [
      "Manage master volume, mute state, polyphony, overlap, and global spatial audio from one shared runtime that stays in sync across ",
      code("pipiu"),
      ", single-sound imports, and framework adapters.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Default configuration",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Every Pipiu runtime starts with conservative, ear-friendly defaults so UI audio blends softly under music, calls, or screen readers:",
            ],
          },
          {
            type: "table",
            caption: "Default Pipiu Configuration",
            columns: ["Key", "Default", "Range / Type", "Description"],
            codeColumns: [0, 1, 2],
            rows: [
              {
                cells: [
                  "volume",
                  "0.4",
                  "0 – 1",
                  "Master output gain (40% keeps UI cues subtle and comfortable).",
                ],
              },
              {
                cells: [
                  "muted",
                  "false",
                  "boolean",
                  'When true, play() skips AudioContext initialization and returns { status: "muted" }.',
                ],
              },
              {
                cells: [
                  "maxPolyphony",
                  "4",
                  "integer 1 – 8",
                  "Maximum simultaneous active voices when overlap is enabled.",
                ],
              },
              {
                cells: [
                  "overlap",
                  "false",
                  "boolean",
                  "When false, a new cue cleanly replaces the currently playing cue.",
                ],
              },
              {
                cells: [
                  "spatial",
                  "true",
                  "boolean",
                  "Enables or disables native Web Audio spatialization globally.",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "One shared runtime across imports",
        blocks: [
          {
            type: "paragraph",
            content: [
              code("pipiu"),
              ", every tree-shakeable ",
              code("@pipiu/core/sounds/<id>"),
              " module, and the global helpers (",
              code("setMuted"),
              ", ",
              code("setVolume"),
              ", ",
              code("setSpatial"),
              ", ",
              code("toggleMute"),
              ", ",
              code("configurePipiu"),
              ", ",
              code("stopAllSounds"),
              ", ",
              code("subscribePipiu"),
              ") all share a single global runtime keyed by ",
              code('Symbol.for("pipiu.core.sharedRuntime")'),
              ". Toggling mute in your header immediately silences every single-sound import everywhere in the app.",
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Persisting user preferences safely (SSR-safe)",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Always defer reading ",
              code("localStorage"),
              " until client mount (or let ",
              code("PipiuAppProvider"),
              " in ",
              code("@pipiu/next"),
              " or ",
              code("createPipiuNuxtPlugin"),
              " in ",
              code("@pipiu/nuxt"),
              " handle persistence for you via ",
              code("storageKey"),
              ").",
            ],
          },
          {
            type: "code",
            title: "src/audio/preferences.ts",
            language: "ts",
            highlightLines: [6, 17, 25],
            code: `import { configurePipiu, pipiu, setMuted, setVolume, subscribePipiu } from "@pipiu/core"

const STORAGE_KEY = "app-sound-preferences"

export function restoreAudioPreferences() {
  if (typeof window === "undefined") return

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    const saved = JSON.parse(raw) as { muted?: boolean; volume?: number; spatial?: boolean }
    configurePipiu({
      ...(typeof saved.muted === "boolean" ? { muted: saved.muted } : {}),
      ...(typeof saved.volume === "number" ? { volume: saved.volume } : {}),
      ...(typeof saved.spatial === "boolean" ? { spatial: saved.spatial } : {}),
    })
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function watchAudioPreferences() {
  return subscribePipiu((config) => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          muted: config.muted,
          volume: config.volume,
          spatial: config.spatial,
        }),
      )
    } catch {
      // Storage unavailable
    }
  })
}

// Update at any time
setVolume(0.45)
setMuted(false)
console.log(pipiu.configuration.muted) // false`,
          },
          {
            type: "callout",
            tone: "tip",
            title: "Accessibility best practice",
            content: [
              "Provide an easy-to-find mute toggle (in your navbar or settings menu), remember the user's choice, and never rely on hearing a sound as the sole indicator of an error, validation state, or status update.",
            ],
          },
        ],
      },
    ],
  },

  "wav-export": {
    id: "wav-export",
    title: "WAV Export",
    keywords: [
      "wav",
      "exportWav",
      "renderSound",
      "encodeWav",
      "offline",
      "OfflineAudioContext",
      "pcm",
      "44100",
      "48000",
      "download",
      "stereo",
      "mono",
    ],
    description: [
      "Render any customized sound offline with ",
      term(
        "OfflineAudioContext",
        "A Web Audio context that synthesizes audio directly into an in-memory buffer faster than real time instead of sending it to speakers.",
        true,
      ),
      " and encode a standard ",
      term(
        "16-bit PCM WAV",
        "An uncompressed, universally supported audio format compatible with browsers, iOS/Android apps, game engines, and video editors.",
      ),
      " buffer at ",
      code("44100"),
      " or ",
      code("48000"),
      " Hz.",
    ],
    blocks: [
      {
        type: "section",
        heading: "How offline WAV rendering works",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Pipiu uses the exact same synthesis scheduler for live preview and offline WAV rendering. Because offline rendering bypasses the live engine's master monitor gain and mute switch, exported WAV files always maintain consistent loudness—even if the user currently has preview sound muted. Spatial sounds render as ",
              strong("2-channel stereo"),
              "; passing ",
              code("spatial: false"),
              " renders ",
              strong("1-channel mono"),
              ".",
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Exporting and downloading a WAV file",
        blocks: [
          {
            type: "code-tabs",
            ariaLabel: "WAV export methods",
            tabs: [
              {
                id: "export-wav",
                label: "exportWav()",
                language: "ts",
                filename: "src/download-wav.ts",
                highlightLines: [4, 9, 15, 22],
                code: `import { exportWav, getAudioSupport } from "@pipiu/core"

export async function downloadBubbleWav() {
  if (!getAudioSupport().offlineAudio) {
    throw new Error("OfflineAudioContext is not supported in this browser.")
  }

  // 44.1 kHz, 16-bit stereo spatial PCM WAV ArrayBuffer
  const wavBuffer = await exportWav(
    "bubble",
    {
      pitch: 1.15,
      duration: 180,
      volume: 0.9,
      spatial: { x: -0.25, y: 0.15, distance: 0.25, intensity: 0.85 },
    },
    44100,
  )

  const url = URL.createObjectURL(new Blob([wavBuffer], { type: "audio/wav" }))
  const link = document.createElement("a")
  link.href = url
  link.download = "pipiu-bubble.wav"
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}`,
              },
              {
                id: "single-module",
                label: "Single sound",
                language: "ts",
                filename: "src/export-single.ts",
                highlightLines: [4, 7],
                code: `import { success } from "@pipiu/core/sounds/success"

// Export mono 48 kHz WAV straight from a single sound module
const monoWav = await success.exportWav({ spatial: false }, 48000)

// Or render an AudioBuffer for waveform visualization or custom DSP
const audioBuffer = await success.render({ pitch: 1.05 }, 44100)
console.log(audioBuffer.numberOfChannels, audioBuffer.length)`,
              },
              {
                id: "manual-encode",
                label: "renderSound + encodeWav",
                language: "ts",
                filename: "src/inspect-and-encode.ts",
                highlightLines: [4, 9],
                code: `import { encodeWav, renderSound } from "@pipiu/core"

// Step 1: Render to a Web Audio AudioBuffer
const buffer = await renderSound("sparkle", { duration: 360 }, 48000)

// Inspect peak amplitude on channel 0
const samples = buffer.getChannelData(0)
const peak = samples.reduce((max, s) => Math.max(max, Math.abs(s)), 0)

// Step 2: Encode the AudioBuffer into a 16-bit PCM WAV ArrayBuffer
const wav = encodeWav(buffer)
console.log({ peak, bytes: wav.byteLength })`,
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Sample rates, channels & browser support",
        blocks: [
          {
            type: "table",
            caption: "WAV export options and output format",
            columns: ["Parameter", "Options / Output", "Notes"],
            codeColumns: [0, 1],
            rows: [
              {
                cells: [
                  "sampleRate",
                  "44100 | 48000",
                  "Defaults to 44100 Hz (standard audio/web). Use 48000 Hz for video production.",
                ],
              },
              {
                cells: [
                  "Channels",
                  "2 (stereo) or 1 (mono)",
                  "Stereo when spatial is enabled (default); mono when spatial: false.",
                ],
              },
              {
                cells: [
                  "Bit depth",
                  "16-bit signed PCM",
                  "Standard RIFF/WAVE header, peak-safe without harsh clipping.",
                ],
              },
              {
                cells: [
                  "Environment",
                  "Browser with OfflineAudioContext",
                  "Check getAudioSupport().offlineAudio before showing download buttons.",
                ],
              },
            ],
          },
          {
            type: "links",
            topPadding: true,
            items: [
              {
                label: "Export interactively in Playground",
                href: "/playground/",
                useSoundLink: true,
                arrow: "right",
              },
              {
                label: "Check Browser Compatibility",
                href: "/docs/#browser-compatibility",
                docId: "browser-compatibility",
                arrow: "right",
              },
            ],
          },
        ],
      },
    ],
  },
}
