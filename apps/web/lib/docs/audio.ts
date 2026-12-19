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
      "All 24 ",
      term(
        "procedurally synthesized",
        "Generated live with Web Audio oscillators, noise, and filters instead of MP3 or WAV files.",
      ),
      " UI cues across six categories. Short, tactile, and gentle enough for everyday apps.",
    ],
    blocks: [
      { type: "demo", id: "sound-library" },
      {
        type: "section",
        heading: "All 24 sounds",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Play any sound by its kebab-case ",
              code("SoundId"),
              " (like ",
              code('"toggle-on"'),
              "), or import its camelCase module from ",
              code("@pipiu/core/sounds/<id>"),
              " (like ",
              code("toggleOn"),
              ").",
            ],
          },
          {
            type: "table",
            caption: "All 24 Pipiu procedural sounds, durations, and recommended UI use cases",
            columns: ["Sound ID", "Category", "Duration", "Best for"],
            codeColumns: [0, 2],
            rows: [
              { cells: ["click", "Interaction", "55 ms", "Primary buttons and toolbar actions."] },
              {
                cells: ["tap", "Interaction", "75 ms", "Soft touch targets, cards, and steppers."],
              },
              {
                cells: ["hover", "Interaction", "42 ms", "Deliberate focus or scrubbed sliders."],
              },
              { cells: ["pop", "Interaction", "105 ms", "Chips, add-to-cart, and pill filters."] },
              {
                cells: ["success", "Feedback", "270 ms", "Saved forms, copies, and OK responses."],
              },
              {
                cells: ["error", "Feedback", "195 ms", "Validation errors and failed requests."],
              },
              {
                cells: ["warning", "Feedback", "220 ms", "Unsaved changes and caution notices."],
              },
              {
                cells: [
                  "complete",
                  "Feedback",
                  "350 ms",
                  "Uploads, checkouts, and finished AI runs.",
                ],
              },
              {
                cells: ["open", "Navigation", "165 ms", "Modals, drawers, menus, and palettes."],
              },
              {
                cells: ["close", "Navigation", "140 ms", "Dismissing dialogs, sheets, and menus."],
              },
              { cells: ["back", "Navigation", "130 ms", "Back buttons, undo, and breadcrumbs."] },
              {
                cells: ["swipe", "Navigation", "155 ms", "Tab switches, carousels, and gestures."],
              },
              {
                cells: ["toggle-on", "Controls", "95 ms", "Turning switches and features on."],
              },
              {
                cells: ["toggle-off", "Controls", "90 ms", "Turning switches and features off."],
              },
              {
                cells: ["select", "Controls", "82 ms", "Checkboxes checked, radios, and tabs."],
              },
              {
                cells: ["deselect", "Controls", "75 ms", "Unchecking boxes and clearing filters."],
              },
              {
                cells: ["sparkle", "Delight", "320 ms", "AI actions, magic tools, and bookmarks."],
              },
              {
                cells: ["bubble", "Delight", "145 ms", "Playful confirmations and reactions."],
              },
              { cells: ["heart", "Delight", "260 ms", "Likes, favorites, and wishlists."] },
              {
                cells: ["achievement", "Delight", "470 ms", "Milestones, streaks, and rewards."],
              },
              {
                cells: ["notification", "Communication", "285 ms", "Inbox alerts and toast cues."],
              },
              {
                cells: ["send", "Communication", "165 ms", "Sending messages, comments, prompts."],
              },
              {
                cells: ["receive", "Communication", "185 ms", "Incoming replies and live updates."],
              },
              {
                cells: ["message", "Communication", "225 ms", "New thread pings and badges."],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Single sounds vs. full catalog",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Use ",
              code("pipiu.play(id)"),
              " for convenience, or import individual ",
              code("SoundModule"),
              " files so bundlers drop unused sounds:",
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

// Safe during SSR (never initializes AudioContext)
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
              "Pipiu packages ship sounds and audio adapters only. The 24 animated icons on this website are private visual demos.",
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
                label: "Browse Sound Library",
                href: "/sounds/",
                useSoundLink: true,
                arrow: "right",
              },
              { label: "Playback", href: "/docs/#playback", docId: "playback", arrow: "right" },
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
      "chain",
      "combine",
      "sequence",
      "delay",
    ],
    description: [
      "Play cues inside user gestures, inspect ",
      code("PlayResult"),
      " without try/catch, and control playback lifecycle cleanly.",
    ],
    blocks: [
      {
        type: "section",
        heading: "How playback works",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Browsers enforce ",
              term(
                "autoplay policies",
                "AudioContext stays suspended until the user clicks, taps, or presses a key.",
              ),
              ". Pipiu creates ",
              code("AudioContext"),
              " lazily on the first ",
              code("play()"),
              " inside a user gesture and releases all nodes automatically when the cue ends.",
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
            columns: ["Method", "Best for", "Shared mute"],
            codeColumns: [0],
            rows: [
              { cells: ['pipiu.play("click", opts?)', "Any of the 24 cues by ID", "Yes"] },
              { cells: ["bubble.play(opts?)", "Tree-shaken single-sound import", "Yes"] },
              { cells: ["playSound(mod, opts?)", "Dynamic SoundModule or Definition", "Yes"] },
              {
                cells: ["createPipiu(cfg).play(id)", "Isolated channel with its own state", "No"],
              },
              {
                cells: [
                  "createSoundPlayer(mods).play(id)",
                  "Isolated subset with narrowed types",
                  "No",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "PlayResult and Playback handles",
        blocks: [
          {
            type: "paragraph",
            content: [
              code("play()"),
              " never throws for mute states or autoplay blocks. It resolves to ",
              code("PlayResult"),
              ", and attaches ",
              code("result.playback"),
              " when ",
              code('result.status === "started"'),
              ":",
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
            columns: ["Status", "Meaning", "What to do"],
            codeColumns: [0],
            rows: [
              { cells: ['"started"', "Audio started or scheduled.", "Await playback.finished."] },
              { cells: ['"muted"', "Muted or volume is 0.", "Keep visual UI normal."] },
              {
                cells: ['"blocked"', "Called outside a user gesture.", "Call inside click/key."],
              },
              { cells: ['"unavailable"', "SSR or no Web Audio.", "Safe no-op."] },
              { cells: ['"cancelled"', "Stopped or replaced early.", "Normal on fast clicks."] },
              { cells: ['"disposed"', "dispose() was already called.", "Create a new engine."] },
              { cells: ['"failed"', "Unexpected Web Audio error.", "Log optionally."] },
            ],
          },
          {
            type: "table",
            caption: "Playback handle members",
            columns: ["Member", "Type", "Behavior"],
            codeColumns: [0, 1],
            rows: [
              {
                cells: ["state", "PlaybackState", '"playing" | "paused" | "resuming" | Completion'],
              },
              { cells: ["position", "number", "Elapsed ms on the Web Audio clock."] },
              { cells: ["finished", "Promise<Completion>", "Resolves when playback ends."] },
              { cells: ["stop()", "() => void", 'Stops audio with reason "stopped".'] },
              { cells: ["replay()", "() => Promise<PlayResult>", "Replays from 0 ms."] },
              {
                cells: [
                  "pause()",
                  '() => PlaybackState | "unavailable"',
                  "Pauses at current offset (needs OfflineAudioContext).",
                ],
              },
              { cells: ["resume()", "() => Promise<PlaybackState>", "Resumes a paused voice."] },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Autoplay & async feedback",
        blocks: [
          {
            type: "paragraph",
            content: [
              "To play ",
              code('"success"'),
              " or ",
              code('"error"'),
              " after ",
              code("await fetch(...)"),
              ", call ",
              code("pipiu.initialize()"),
              " (or play a ",
              code('"tap"'),
              " cue) inside the click handler first:",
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
        heading: "Chaining & combining sounds",
        blocks: [
          {
            type: "paragraph",
            content: [
              "You can chain or layer any of the 24 cues during live playback with ",
              code("@pipiu/core"),
              " (for example, ",
              code("send"),
              " followed by ",
              code("success"),
              " or ",
              code("error"),
              "). Choose the approach that matches how the two cues relate:",
            ],
          },
          {
            type: "list",
            items: [
              [
                strong("Async UI flow:"),
                " Play the first cue inside the click handler to unlock ",
                code("AudioContext"),
                ", then play ",
                code("success"),
                " or ",
                code("error"),
                " when your async task settles.",
              ],
              [
                strong("Back-to-back sequence:"),
                " Await ",
                code('first.playback.finished === "ended"'),
                " before triggering the second cue. Works with default ",
                code("overlap: false"),
                " and skips the follow-up if the first cue was stopped or replaced.",
              ],
              [
                strong("Fixed-timing schedule:"),
                " Pass ",
                code("delay"),
                " (",
                code("0"),
                " to ",
                code("5000"),
                " ms) with ",
                code("overlap: true"),
                " so both cues are scheduled on the Web Audio clock.",
              ],
            ],
          },
          {
            type: "code-tabs",
            ariaLabel: "Chaining and combining two sounds",
            tabs: [
              {
                id: "finished",
                label: "Back-to-back",
                filename: "chain-finished.ts",
                language: "ts",
                highlightLines: [5, 7, 8],
                code: `import { pipiu, spatialFromInteraction } from "@pipiu/core"

async function sendAndConfirm(event: MouseEvent, ok: boolean) {
  const spatial = spatialFromInteraction(event)
  const first = await pipiu.play("send", { spatial })

  if (first.status === "started" && (await first.playback.finished) === "ended") {
    await pipiu.play(ok ? "success" : "error", { spatial })
  }
}`,
              },
              {
                id: "delay",
                label: "Fixed delay",
                filename: "chain-delay.ts",
                language: "ts",
                highlightLines: [4, 8, 9],
                code: `import { createPipiu, spatialFromInteraction } from "@pipiu/core"

// Enable overlap on a dedicated engine so the delayed cue does not replace the first
const composerAudio = createPipiu({ overlap: true })

function playSendResult(event: MouseEvent, ok: boolean) {
  const spatial = spatialFromInteraction(event)
  void composerAudio.play("send", { spatial })
  void composerAudio.play(ok ? "success" : "error", { delay: 220, spatial })
}`,
              },
            ],
          },
          {
            type: "callout",
            tone: "note",
            title: "Overlap and WAV export behavior",
            content: [
              "With default ",
              code("overlap: false"),
              ", calling ",
              code("play()"),
              " a second time immediately replaces the active voice, so ",
              code("delay"),
              " pairs require ",
              code("overlap: true"),
              " (on a dedicated ",
              code("createPipiu({ overlap: true })"),
              " engine or via ",
              code("pipiu.configure({ overlap: true })"),
              "). Combining cues applies to live playback: ",
              code("renderSound()"),
              " and ",
              code("exportWav()"),
              " render one cue per call.",
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Overlap, polyphony & cleanup",
        blocks: [
          {
            type: "paragraph",
            content: [
              "By default ",
              code("overlap: false"),
              " and ",
              code("maxPolyphony: 4"),
              " (range ",
              code("1..8"),
              "). New cues cleanly replace active ones so rapid clicks never stack into distortion.",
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

if (modalAudio.available()) {
  await modalAudio.play("open")
}

// Stop ringing sounds on route change or modal unmount
modalAudio.stopAll()

// Permanently close an isolated engine
await modalAudio.dispose()`,
          },
          {
            type: "callout",
            tone: "warning",
            title: "Do not dispose the shared pipiu singleton",
            content: [
              "Use ",
              code("stopAll()"),
              " or ",
              code("stopAllSounds()"),
              " on route changes. Reserve ",
              code("dispose()"),
              " for isolated engines from ",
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
                label: "Customization",
                href: "/docs/#customization",
                docId: "customization",
                arrow: "right",
              },
              {
                label: "Troubleshooting",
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
      "Spatial audio is enabled by default (",
      code("spatial: true"),
      "). Sounds subtly originate from where you click, tap, or focus instead of flat centered audio.",
    ],
    blocks: [
      {
        type: "section",
        heading: "How it works",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Pipiu routes each cue through Web Audio's ",
              term(
                "HRTF",
                "Head-Related Transfer Function. Models left/right timing, head shadow, and subtle vertical depth.",
              ),
              " ",
              code("PannerNode"),
              " using horizontal (",
              code("x"),
              "), vertical (",
              code("y"),
              "), and depth (",
              code("distance"),
              ") coordinates.",
            ],
          },
        ],
      },
      { type: "demo", id: "spatial-audio" },
      {
        type: "section",
        heading: "Coordinates & options",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Pass ",
              code("spatial: { x, y, distance, intensity }"),
              " to place a cue manually, or ",
              code("spatial: false"),
              " for centered mono:",
            ],
          },
          {
            type: "table",
            caption: "SpatialOptions parameters, defaults, and ranges",
            columns: ["Property", "Range", "Default", "Effect"],
            codeColumns: [0, 1, 2],
            rows: [
              { cells: ["enabled", "boolean", "true", "Set false to bypass spatial audio."] },
              {
                cells: [
                  "mode",
                  '"hrtf" | "stereo" | "off"',
                  '"hrtf"',
                  "Choose HRTF 3D, lighter stereo panning, or full bypass.",
                ],
              },
              { cells: ["x", "-1 to 1", "0", "Left (-1), center (0), right (+1)."] },
              { cells: ["y", "-1 to 1", "0", "Bottom (-1), middle (0), top (+1)."] },
              { cells: ["distance", "0 to 1", "0.35", "Close (0) to softer and further (1)."] },
              { cells: ["intensity", "0 to 1", "0.75", "Subtle (0) to full 3D stage (1)."] },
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

// Opt out for centered mono output
await pipiu.play("click", { spatial: false })`,
          },
        ],
      },
      {
        type: "section",
        heading: "Automatic positioning helpers",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Pass an ",
              code("Event"),
              " or ",
              code("Element"),
              " to compute coordinates automatically (",
              code("<SoundButton>"),
              ", ",
              code("v-sound"),
              ", and ",
              code("bindSounds()"),
              " do this for you):",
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
  // Uses pointer position for clicks, or target element center for keyboard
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
  // Computes { x, y } from getBoundingClientRect() center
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
        heading: "Browser fallback chain",
        blocks: [
          {
            type: "paragraph",
            content: ["Pipiu automatically picks the best spatial node available in the browser:"],
          },
          {
            type: "list",
            items: [
              [
                strong("1. HRTF PannerNode:"),
                " Full 3D left/right, vertical, and distance modeling.",
              ],
              [strong("2. StereoPannerNode:"), " Left/right panning with distance gain."],
              [strong("3. Equal-power ChannelMergerNode:"), " Manual stereo gain matrix."],
              [strong("4. Mono distance gain:"), " Clean volume scaling on mono outputs."],
            ],
          },
          {
            type: "paragraph",
            content: [
              "Disable spatial audio globally anytime with ",
              code("setSpatial(false)"),
              " or ",
              code("configurePipiu({ spatial: false })"),
              ", or switch modes with ",
              code('configurePipiu({ spatialMode: "stereo" })'),
              " (lighter ",
              code("StereoPannerNode"),
              " panning) or ",
              code('configurePipiu({ spatialMode: "off" })'),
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
      "Shape any sound live by adjusting pitch, duration, delay, waveform, and its ",
      term(
        "ADSR envelope",
        "Attack, Decay, Sustain, and Release. Controls how quickly a sound fades in, settles, holds, and fades out.",
      ),
      " without re-exporting audio files.",
    ],
    blocks: [
      { type: "demo", id: "customization" },
      {
        type: "section",
        heading: "Sound shaping in plain words",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Pitch (0.5x to 2x):"),
                " Deeper (",
                code("0.8"),
                ") or brighter (",
                code("1.25"),
                "). Ideal for subtle list or step variation.",
              ],
              [
                strong("Duration (40 to 1000 ms):"),
                " Total length including fade-out. Shorter feels snappier; longer feels airier.",
              ],
              [
                strong("Delay (0 to 5000 ms):"),
                " Waits on the Web Audio clock before starting, useful for syncing with CSS transitions.",
              ],
              [
                strong("Volume (0 to 1):"),
                " Per-cue gain relative to master volume. Preserved in WAV exports.",
              ],
              [
                strong('Waveform ("sine" | "triangle"):'),
                " ",
                code('"sine"'),
                " is pure and smooth; ",
                code('"triangle"'),
                " adds subtle crispness.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "ADSR envelope",
        blocks: [
          {
            type: "paragraph",
            content: ["Four controls shape a sound's loudness over time:"],
          },
          {
            type: "list",
            items: [
              [
                strong("Attack (0 to 1000 ms):"),
                " Fade-in time. ",
                code("0 to 5 ms"),
                " feels crisp; ",
                code("20 to 60 ms"),
                " feels soft.",
              ],
              [strong("Decay (0 to 1000 ms):"), " Drop from initial peak to sustain level."],
              [
                strong("Sustain (0 to 1):"),
                " Held loudness ratio in the middle (not milliseconds).",
              ],
              [strong("Release (0 to 1000 ms):"), " Fade-out tail back to silence."],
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
              ", Pipiu scales the stages proportionally so the sound never clips or clicks.",
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "SoundOptions reference",
        blocks: [
          {
            type: "table",
            caption: "All SoundOptions properties and supported bounds",
            columns: ["Option", "Type", "Range", "Effect"],
            codeColumns: [0, 1, 2],
            rows: [
              { cells: ["pitch", "number", "0.5 to 2", "Frequency multiplier (1 = default)."] },
              { cells: ["duration", "number", "40 to 1000 ms", "Total cue duration."] },
              { cells: ["delay", "number", "0 to 5000 ms", "Start offset (default 0)."] },
              { cells: ["volume", "number", "0 to 1", "Per-cue gain (kept in WAV)."] },
              {
                cells: [
                  "waveform",
                  '"sine" | "triangle"',
                  '"sine" | "triangle"',
                  "Smooth vs. brighter oscillator shape.",
                ],
              },
              { cells: ["attack", "number", "0 to 1000 ms", "Fade-in rise time."] },
              { cells: ["decay", "number", "0 to 1000 ms", "Peak-to-sustain fall time."] },
              { cells: ["sustain", "number", "0 to 1", "Held amplitude ratio."] },
              { cells: ["release", "number", "0 to 1000 ms", "Fade-out tail time."] },
              {
                cells: [
                  "spatial",
                  "boolean | SpatialOptions",
                  "bool or object",
                  "3D coordinates or false for mono.",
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

// Gentle pitch climb across checklist steps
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

// Clamp and validate user-supplied options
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
                label: "Try in Playground",
                href: "/playground/?sound=bubble",
                useSoundLink: true,
                arrow: "right",
              },
              {
                label: "WAV Export",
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
      "Control master volume, mute, polyphony, overlap, and spatial audio from one shared runtime across all imports.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Defaults",
        blocks: [
          {
            type: "table",
            caption: "Default Pipiu Configuration",
            columns: ["Key", "Default", "Range / Type", "Effect"],
            codeColumns: [0, 1, 2],
            rows: [
              { cells: ["volume", "0.4", "0 to 1", "Master output gain (40% default)."] },
              {
                cells: [
                  "muted",
                  "false",
                  "boolean",
                  'When true, play() returns { status: "muted" }.',
                ],
              },
              { cells: ["maxPolyphony", "4", "integer 1 to 8", "Max active voices on overlap."] },
              {
                cells: ["overlap", "false", "boolean", "When false, new cues replace active ones."],
              },
              { cells: ["spatial", "true", "boolean", "Global spatial audio toggle."] },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Shared runtime",
        blocks: [
          {
            type: "paragraph",
            content: [
              code("pipiu"),
              ", all ",
              code("@pipiu/core/sounds/<id>"),
              " imports, and global helpers (",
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
              ") share one runtime keyed by ",
              code('Symbol.for("pipiu.core.sharedRuntime")'),
              ". Muting once silences everything.",
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Persisting preferences (SSR-safe)",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Read ",
              code("localStorage"),
              " after client mount, or pass ",
              code("storageKey"),
              " to ",
              code("PipiuAppProvider"),
              " (",
              code("@pipiu/next"),
              ") or ",
              code("createPipiuNuxtPlugin"),
              " (",
              code("@pipiu/nuxt"),
              "):",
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

setVolume(0.45)
setMuted(false)
console.log(pipiu.configuration.muted) // false`,
          },
          {
            type: "callout",
            tone: "tip",
            title: "Accessibility",
            content: [
              "Keep a mute toggle easy to reach, remember the user's setting, and always pair sound cues with visible UI state.",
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
      "Render any customized cue offline with ",
      term(
        "OfflineAudioContext",
        "Synthesizes audio directly into memory faster than real time instead of playing through speakers.",
        true,
      ),
      " into a standard ",
      term(
        "16-bit PCM WAV",
        "Uncompressed audio format supported across browsers, mobile apps, game engines, and video editors.",
      ),
      " at ",
      code("44100"),
      " or ",
      code("48000"),
      " Hz.",
    ],
    blocks: [
      {
        type: "section",
        heading: "How offline rendering works",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Live previews and WAV exports share the same synthesis scheduler. Exports ignore the live mute switch and master volume so file loudness stays consistent. Spatial cues render as ",
              strong("2-channel stereo"),
              "; ",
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
        heading: "Exporting a WAV file",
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

// Or render an AudioBuffer for waveform visualization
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

// 1. Render to a Web Audio AudioBuffer
const buffer = await renderSound("sparkle", { duration: 360 }, 48000)

// Inspect peak amplitude on channel 0
const samples = buffer.getChannelData(0)
const peak = samples.reduce((max, s) => Math.max(max, Math.abs(s)), 0)

// 2. Encode into a 16-bit PCM WAV ArrayBuffer
const wav = encodeWav(buffer)
console.log({ peak, bytes: wav.byteLength })`,
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Format & browser support",
        blocks: [
          {
            type: "table",
            caption: "WAV export options and output format",
            columns: ["Parameter", "Options", "Notes"],
            codeColumns: [0, 1],
            rows: [
              {
                cells: [
                  "sampleRate",
                  "44100 | 48000",
                  "44100 Hz default for web; 48000 Hz for video.",
                ],
              },
              {
                cells: [
                  "Channels",
                  "2 (stereo) or 1 (mono)",
                  "Stereo by default; mono if spatial: false.",
                ],
              },
              { cells: ["Bit depth", "16-bit signed PCM", "Standard RIFF/WAVE, peak-safe."] },
              {
                cells: [
                  "Support",
                  "OfflineAudioContext",
                  "Check getAudioSupport().offlineAudio first.",
                ],
              },
            ],
          },
          {
            type: "links",
            topPadding: true,
            items: [
              {
                label: "Export in Playground",
                href: "/playground/",
                useSoundLink: true,
                arrow: "right",
              },
              {
                label: "Browser Compatibility",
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
