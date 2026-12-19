import type { DocPageDefinition } from "./types.ts"
import { code, docLink, extLink, strong } from "./types.ts"

export const referencePages: Record<
  "api-reference" | "typescript-types" | "browser-compatibility" | "troubleshooting",
  DocPageDefinition
> = {
  "api-reference": {
    id: "api-reference",
    title: "API Reference",
    keywords: [
      "api",
      "reference",
      "exports",
      "functions",
      "hooks",
      "components",
      "props",
      "composables",
      "directive",
      "pipiu",
      "useSound",
      "usePipiu",
      "usePipiuControls",
      "SoundButton",
      "SoundTrigger",
      "PipiuProvider",
      "PipiuAppProvider",
      "vSound",
    ],
    description: [
      "Verified API reference for all five published ",
      code("0.1.1"),
      " packages: ",
      code("@pipiu/core"),
      ", ",
      code("@pipiu/react"),
      ", ",
      code("@pipiu/next"),
      ", ",
      code("@pipiu/vue"),
      ", and ",
      code("@pipiu/nuxt"),
      ".",
    ],
    blocks: [
      {
        type: "section",
        heading: "@pipiu/core: Engines, catalog & playback",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Zero runtime dependencies. Safe to import in SSR and browsers without touching ",
              code("AudioContext"),
              ".",
            ],
          },
          {
            type: "table",
            caption: "@pipiu/core engine and catalog exports",
            columns: ["Export", "Signature / Type", "Description"],
            codeColumns: [0, 1],
            rows: [
              {
                cells: [
                  "pipiu",
                  "PipiuEngine<SoundId>",
                  'Shared engine backed by Symbol.for("pipiu.core.sharedRuntime").',
                ],
              },
              {
                cells: [
                  "createPipiu",
                  "(initialConfig?: Partial<Configuration>) => PipiuEngine<SoundId>",
                  "Creates an isolated engine with its own AudioContext and settings.",
                ],
              },
              {
                cells: [
                  "createSoundPlayer",
                  '<T extends readonly SoundModule[]>(sounds: T, config?: Partial<Configuration>) => PipiuEngine<T[number]["id"]>',
                  "Creates a tree-shakeable isolated engine for only the passed sound modules.",
                ],
              },
              {
                cells: [
                  "playSound",
                  "(sound: SoundModule | Definition, options?: SoundOptions) => Promise<PlayResult>",
                  "Plays a SoundModule or custom Definition on the shared runtime.",
                ],
              },
              {
                cells: ["catalog", "readonly Preset[]", "Frozen array of all 24 sound presets."],
              },
              {
                cells: [
                  "getSound",
                  "(id: SoundId) => Preset | undefined",
                  "Returns preset metadata without initializing audio.",
                ],
              },
              {
                cells: [
                  "@pipiu/core/sounds/<id>",
                  "SoundModule<Id>",
                  "Single-sound module with metadata plus .play(), .render(), and .exportWav().",
                ],
              },
            ],
          },
          {
            type: "table",
            caption: "PipiuEngine<Id> instance members",
            columns: ["Member", "Signature / Type", "Behavior"],
            codeColumns: [0, 1],
            rows: [
              {
                cells: [
                  "play",
                  "(id: Id, options?: SoundOptions) => Promise<PlayResult>",
                  "Synthesizes and plays a cue. Never throws for mute or autoplay.",
                ],
              },
              {
                cells: [
                  "initialize",
                  "() => Promise<Initialization>",
                  'Unlocks AudioContext ("ready" | "unavailable" | "blocked" | "failed" | "disposed").',
                ],
              },
              {
                cells: [
                  "available",
                  "() => boolean",
                  "True when Web Audio exists in this runtime.",
                ],
              },
              {
                cells: [
                  "configuration",
                  "Readonly<Configuration>",
                  "Current { volume, muted, maxPolyphony, overlap, spatial, spatialMode }.",
                ],
              },
              { cells: ["activeCount", "number", "Count of active voices."] },
              { cells: ["isMuted", "() => boolean", "True when muted or volume is 0."] },
              {
                cells: [
                  "configure",
                  "(patch: Partial<Configuration>) => void",
                  "Updates volume (0..1), muted, maxPolyphony (1..8), overlap, spatial, or spatialMode.",
                ],
              },
              {
                cells: [
                  "setMuted",
                  "(muted: boolean) => void",
                  "Sets mute state and stops active voices when muting.",
                ],
              },
              {
                cells: ["toggleMute", "() => boolean", "Toggles mute and returns the new state."],
              },
              {
                cells: [
                  "setVolume",
                  "(volume: number) => void",
                  "Sets master gain clamped to 0..1 (default 0.4).",
                ],
              },
              {
                cells: [
                  "setSpatial",
                  "(spatial: boolean) => void",
                  "Enables or disables spatial audio globally (default true).",
                ],
              },
              {
                cells: [
                  "subscribe",
                  "(listener: ConfigurationListener) => () => void",
                  "Subscribes to config updates; returns an unsubscribe function.",
                ],
              },
              {
                cells: [
                  "stopAll",
                  "() => void",
                  'Stops all active voices with completion reason "stopped".',
                ],
              },
              {
                cells: [
                  "dispose",
                  '() => Promise<"disposed" | "failed">',
                  "Permanently stops voices and closes AudioContext.",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "@pipiu/core: Global controls, spatial, DOM & WAV",
        blocks: [
          {
            type: "table",
            caption: "@pipiu/core global helpers, spatial utilities, DOM bindings, and WAV export",
            columns: ["Export", "Signature", "Behavior"],
            codeColumns: [0, 1],
            rows: [
              {
                cells: [
                  "configurePipiu",
                  "(patch: Partial<Configuration>) => void",
                  "Updates the shared global runtime.",
                ],
              },
              {
                cells: [
                  "setMuted / toggleMute",
                  "(muted: boolean) => void / () => boolean",
                  "Controls global mute on the shared runtime.",
                ],
              },
              {
                cells: [
                  "setVolume / setSpatial",
                  "(volume: number) => void / (spatial: boolean) => void",
                  "Controls global master volume (0..1) and spatial toggle.",
                ],
              },
              {
                cells: [
                  "stopAllSounds",
                  "() => void",
                  "Stops all active voices on the shared runtime.",
                ],
              },
              {
                cells: [
                  "subscribePipiu",
                  "(listener: ConfigurationListener) => () => void",
                  "Subscribes to shared runtime config updates.",
                ],
              },
              {
                cells: [
                  "available / getAudioSupport",
                  "() => boolean / () => AudioSupport",
                  "SSR-safe checks for webAudio, offlineAudio, hrtf, stereoPanner.",
                ],
              },
              {
                cells: [
                  "spatialBounds / spatialDefaults",
                  "Readonly constants",
                  'x/y [-1, 1], distance/intensity [0, 1]; defaults { enabled: true, mode: "hrtf", x: 0, y: 0, distance: 0.35, intensity: 0.75 }.',
                ],
              },
              {
                cells: [
                  "spatialFromScreen",
                  "(point: ScreenPoint, opts?) => SpatialOptions",
                  "Maps clientX/clientY to normalized spatial coordinates.",
                ],
              },
              {
                cells: [
                  "spatialFromElement",
                  "(element: Element, opts?) => SpatialOptions",
                  "Maps an element's center to spatial coordinates.",
                ],
              },
              {
                cells: [
                  "spatialFromInteraction",
                  "(source?: SpatialInteractionSource, opts?) => SpatialOptions | undefined",
                  "Extracts coordinates from a pointer Event or Element.",
                ],
              },
              {
                cells: [
                  "attachSound",
                  "(target: EventTarget, sound: SoundId | SoundModule, config?: AttachSoundOptions) => () => void",
                  "Attaches a DOM listener with spatial support; returns cleanup.",
                ],
              },
              {
                cells: [
                  "bindSounds",
                  "(root?: Document | Element | null, config?: BindSoundsOptions) => () => void",
                  "Delegates data-pipiu-sound attributes across a DOM subtree.",
                ],
              },
              {
                cells: [
                  "validateSoundOptions",
                  "(id: SoundId, options?: SoundOptions) => SoundOptions",
                  "Validates and clamps options against preset bounds.",
                ],
              },
              {
                cells: [
                  "renderSound",
                  "(id: SoundId, options?: SoundOptions, sampleRate?: SampleRate) => Promise<AudioBuffer>",
                  "Renders offline via OfflineAudioContext at 44100 or 48000 Hz.",
                ],
              },
              {
                cells: [
                  "encodeWav",
                  "(buffer: Pick<AudioBuffer, ...>) => ArrayBuffer",
                  "Encodes an AudioBuffer into a 16-bit PCM WAV ArrayBuffer.",
                ],
              },
              {
                cells: [
                  "exportWav",
                  "(id: SoundId, options?: SoundOptions, sampleRate?: SampleRate) => Promise<ArrayBuffer>",
                  "Renders offline and encodes a ready-to-download 16-bit PCM WAV.",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "@pipiu/react: Hooks & components",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Peers: ",
              code("@pipiu/core@^0.1.1"),
              " and ",
              code("react@^18.0.0 || ^19.0.0"),
              ".",
            ],
          },
          {
            type: "table",
            caption: "@pipiu/react hooks, providers, and components",
            columns: ["Export", "Props / Parameters", "Behavior"],
            codeColumns: [0, 1],
            rows: [
              {
                cells: [
                  "PipiuProvider",
                  "{ children: ReactNode; defaults?: Partial<PreviewSettings> }",
                  "Provides a React-scoped store. Required for usePipiu; optional for useSound and usePipiuControls.",
                ],
              },
              {
                cells: [
                  "useSound",
                  "(sound: SoundId | SoundModule, defaultOptions?: SoundOptions)",
                  "Returns { play(overrides?, source?), stop, pause, resume, isPlaying, state, playback, lastResult }.",
                ],
              },
              {
                cells: [
                  "usePipiuControls",
                  "()",
                  "Returns { muted, volume, spatial, configuration, configure, setMuted, toggleMute, setVolume, setSpatial, stopAll }.",
                ],
              },
              {
                cells: [
                  "usePipiu",
                  "()",
                  "Requires PipiuProvider. Returns { configuration, preview, configure, play, playCue, setMutedWithCue, stop, pause, resume }.",
                ],
              },
              {
                cells: [
                  "SoundButton",
                  'sound, soundOptions?, spatialFromPointer? (true), trigger? ("click" | "pointerDown"), ...ButtonHTMLAttributes',
                  'Native <button type="button"> trigger with automatic spatial placement.',
                ],
              },
              {
                cells: [
                  "SoundTrigger",
                  'as? ("span" | "div"), sound, soundOptions?, trigger? ("click" | "pointerEnter" | "focus"), spatialFromPointer? (true), children',
                  "Wrapper that plays a sound on click, pointerEnter, or focus.",
                ],
              },
              {
                cells: [
                  "createStore",
                  "(defaults?: Partial<PreviewSettings>) => PipiuStore",
                  "Creates a React-compatible external store.",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "@pipiu/next: App & Pages Router",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Includes and re-exports ",
              code("@pipiu/react"),
              ". Peers: ",
              code("@pipiu/core@^0.1.1"),
              ", ",
              code("react@^18 || ^19"),
              ", optional ",
              code("next@>=14"),
              ".",
            ],
          },
          {
            type: "table",
            caption: "@pipiu/next and @pipiu/next/navigation exports",
            columns: ["Export", "Import Path", "Behavior"],
            codeColumns: [0, 1],
            rows: [
              {
                cells: [
                  "PipiuAppProvider",
                  "@pipiu/next/navigation",
                  "Props: { children, defaults?, storageKey?, stopOnRouteChange? (true) }. Uses usePathname() for route cleanup and post-hydration storage sync.",
                ],
              },
              {
                cells: [
                  "PipiuNextProvider",
                  "@pipiu/next",
                  "Props: { children, defaults?, storageKey?, pathname?, stopOnRouteChange? (true) }. Works with Pages Router or custom routing.",
                ],
              },
              {
                cells: [
                  "createNextSoundHandler",
                  "@pipiu/next",
                  "(sound, options?, spatialFromEvent = true) => (event?) => void. SSR-safe click handler factory.",
                ],
              },
              {
                cells: [
                  "isServer / isBrowser",
                  "@pipiu/next",
                  "() => boolean environment helpers.",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "@pipiu/vue: Plugin, composables & directive",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Peers: ",
              code("@pipiu/core@^0.1.1"),
              " and ",
              code("vue@^3.3.0"),
              ". Reactive values returned by composables are Vue ",
              code("ComputedRef"),
              "s.",
            ],
          },
          {
            type: "table",
            caption: "@pipiu/vue exports",
            columns: ["Export", "Options / Signature", "Behavior"],
            codeColumns: [0, 1],
            rows: [
              {
                cells: [
                  "PipiuPlugin / createPipiuPlugin",
                  "{ defaults?, registerComponents? (false), registerDirective? (true) }",
                  "Installs PIPIU_KEY store on app.use() and registers v-sound.",
                ],
              },
              {
                cells: [
                  "useSound",
                  "(sound: SoundId | SoundModule, defaultOptions?: SoundOptions)",
                  "Returns { play, stop, pause, resume, isPlaying, state, playback, lastResult }.",
                ],
              },
              {
                cells: [
                  "usePipiuControls",
                  "()",
                  "Returns { muted, volume, spatial, configuration, configure, setMuted, toggleMute, setVolume, setSpatial, stopAll }.",
                ],
              },
              {
                cells: ["usePipiu", "()", "Returns the injected PipiuVueStore or shared fallback."],
              },
              {
                cells: [
                  "SoundButton",
                  'sound, soundOptions?, spatialFromPointer? (true), trigger? ("click" | "pointerdown"), type?, disabled?',
                  "Vue 3 <button> component with automatic spatial playback.",
                ],
              },
              {
                cells: [
                  "vSound",
                  'v-sound="\'click\'" | v-sound="{ id, pitch }" | v-sound:pointerenter="\'hover\'"',
                  "SSR-safe directive with getSSRProps support.",
                ],
              },
              {
                cells: [
                  "createVueStore / getSharedVueStore / PIPIU_KEY",
                  "Store utilities",
                  "Creates or reads reactive Vue stores and the injection key.",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "@pipiu/nuxt: Nuxt 3 / 4 plugin & composables",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Peers: ",
              code("@pipiu/core@^0.1.1"),
              ", ",
              code("vue@^3.3"),
              ", optional ",
              code("nuxt@^3 || ^4"),
              ". In ",
              code("v0.1.1"),
              ", register via Nuxt ",
              strong("plugins"),
              " (not ",
              code("modules"),
              ").",
            ],
          },
          {
            type: "table",
            caption: "@pipiu/nuxt and @pipiu/nuxt/plugin exports",
            columns: ["Export", "Import Path", "Behavior"],
            codeColumns: [0, 1],
            rows: [
              {
                cells: [
                  "createPipiuNuxtPlugin",
                  "@pipiu/nuxt",
                  "Options: { defaults?, storageKey?, stopOnRouteChange? (true), registerDirective? (true), registerComponents? (false) }. Hooks app:mounted and page:start.",
                ],
              },
              {
                cells: ["default export", "@pipiu/nuxt/plugin", "Zero-config default Nuxt plugin."],
              },
              {
                cells: [
                  "useSound / usePipiuControls / usePipiu",
                  "@pipiu/nuxt",
                  "SSR-safe composables matching @pipiu/vue.",
                ],
              },
              {
                cells: ["SoundButton / vSound", "@pipiu/nuxt", "SSR-safe component and directive."],
              },
              {
                cells: ["isServer / isClient", "@pipiu/nuxt", "() => boolean environment helpers."],
              },
              {
                cells: [
                  "createNuxtStore / getSharedNuxtStore / PIPIU_KEY",
                  "@pipiu/nuxt",
                  "Store utilities and Vue InjectionKey.",
                ],
              },
              {
                cells: [
                  "pipiuNuxtModule",
                  "@pipiu/nuxt",
                  "Metadata/helper object (not a Nuxt modules[] entry in v0.1.1).",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Browser bundles & limits",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Browser bundles:"),
                " ",
                code("@pipiu/core@0.1.1"),
                " ships ",
                code("dist/browser/pipiu.mjs"),
                " (ESM) and ",
                code("dist/browser/pipiu.global.js"),
                " (",
                code("window.Pipiu"),
                ").",
              ],
              [
                strong("Browser limits:"),
                " Playback needs a user gesture; WAV export and pause/resume need ",
                code("OfflineAudioContext"),
                ". See ",
                docLink("Browser Compatibility", "browser-compatibility"),
                ".",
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
    keywords: [
      "typescript",
      "types",
      "interfaces",
      "SoundId",
      "SoundOptions",
      "SpatialOptions",
      "Configuration",
      "PlayResult",
      "Playback",
      "SoundModule",
      "SoundButtonProps",
    ],
    description: [
      "Strict TypeScript unions, interfaces, and prop types exported by ",
      code("@pipiu/core"),
      " and every framework adapter.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Core types (@pipiu/core)",
        blocks: [
          {
            type: "code",
            title: "core-types.d.ts",
            language: "ts",
            code: `import type {
  AttachSoundOptions,
  AudioSupport,
  BindSoundsOptions,
  Completion,
  Configuration,
  ConfigurationListener,
  Curve,
  Definition,
  Envelope,
  FilterValue,
  Initialization,
  Layer,
  NoiseColor,
  PipiuEngine,
  PipiuRuntime,
  Playback,
  PlaybackState,
  PlayResult,
  Preset,
  Recipe,
  SampleRate,
  ScreenPoint,
  Settings,
  SoundId,
  SoundModule,
  SoundOptions,
  SpatialInteractionSource,
  SpatialMode,
  SpatialOptions,
  SpatialProfile,
} from "@pipiu/core"`,
          },
          {
            type: "code",
            title: "core-shapes.ts",
            language: "ts",
            code: `type SoundId =
  | "click" | "tap" | "hover" | "pop"
  | "success" | "error" | "warning" | "complete"
  | "open" | "close" | "back" | "swipe"
  | "toggle-on" | "toggle-off" | "select" | "deselect"
  | "sparkle" | "bubble" | "heart" | "achievement"
  | "notification" | "send" | "receive" | "message"

interface Configuration {
  volume: number             // 0..1 (default 0.4)
  muted: boolean             // default false
  maxPolyphony: number       // integer 1..8 (default 4)
  overlap: boolean           // default false
  spatial: boolean           // default true
  spatialMode?: SpatialMode  // "hrtf" | "stereo" | "off" (default "hrtf")
}

type SpatialMode = "hrtf" | "stereo" | "off"

interface SpatialOptions {
  enabled?: boolean    // default true
  mode?: SpatialMode   // default "hrtf"
  x?: number           // -1 (left) to 1 (right), default 0
  y?: number           // -1 (down) to 1 (up), default 0
  distance?: number    // 0 (close) to 1 (far), default 0.35
  intensity?: number   // 0 (centered) to 1 (full 3D), default 0.75
}

type SoundOptions = Partial<{
  volume: number
  pitch: number
  duration: number
  delay?: number
  attack: number
  decay: number
  sustain: number
  release: number
  waveform?: "sine" | "triangle"
  spatial?: boolean | SpatialOptions
}>

type SampleRate = 44100 | 48000`,
          },
        ],
      },
      {
        type: "section",
        heading: "Framework adapter types",
        blocks: [
          {
            type: "code-tabs",
            ariaLabel: "Adapter TypeScript types",
            tabs: [
              {
                id: "react-next",
                label: "React & Next.js",
                language: "ts",
                filename: "adapter-react-types.ts",
                code: `import type {
  CueOptions,
  PipiuStore,
  Preview,
  PreviewSettings,
  SoundButtonProps,
  SoundTriggerProps,
  UseSoundState,
} from "@pipiu/react"

import type { PipiuNextProviderProps } from "@pipiu/next"
import type { PipiuAppProviderProps } from "@pipiu/next/navigation"`,
              },
              {
                id: "vue-nuxt",
                label: "Vue & Nuxt",
                language: "ts",
                filename: "adapter-vue-types.ts",
                code: `import type {
  PipiuPluginOptions,
  PipiuVueStore,
  SoundButtonProps,
  SoundDirectiveValue,
  UseSoundState,
  VuePreviewState,
} from "@pipiu/vue"

import type {
  NuxtPreviewState,
  PipiuNuxtApp,
  PipiuNuxtModuleOptions,
  PipiuNuxtPlugin,
  PipiuNuxtPluginOptions,
  PipiuNuxtStore,
} from "@pipiu/nuxt"`,
              },
            ],
          },
          {
            type: "links",
            topPadding: true,
            items: [
              {
                label: "TypeScript Guide",
                href: "/docs/#typescript",
                docId: "typescript",
                arrow: "right",
              },
              {
                label: "API Reference",
                href: "/docs/#api-reference",
                docId: "api-reference",
                arrow: "right",
              },
            ],
          },
        ],
      },
    ],
  },

  "browser-compatibility": {
    id: "browser-compatibility",
    title: "Browser Compatibility",
    keywords: [
      "browser",
      "safari",
      "chrome",
      "firefox",
      "edge",
      "ios",
      "mobile",
      "webkitAudioContext",
      "OfflineAudioContext",
      "getAudioSupport",
      "performance",
      "bundle",
      "memory",
    ],
    description: [
      "Standard Web Audio support with automatic fallbacks for Safari, mobile browsers, and SSR.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Support matrix",
        blocks: [
          {
            type: "table",
            caption: "Browser feature support for Pipiu",
            columns: ["Environment", "Playback", "Spatial", "WAV & Pause"],
            codeColumns: [],
            rows: [
              {
                cells: [
                  "Chrome / Edge / Brave",
                  "AudioContext",
                  "HRTF PannerNode",
                  "OfflineAudioContext",
                ],
              },
              {
                cells: [
                  "Safari (macOS & iOS)",
                  "AudioContext / webkit",
                  "HRTF or StereoPanner",
                  "Supported (tap to unlock)",
                ],
              },
              {
                cells: ["Firefox", "AudioContext", "HRTF PannerNode", "OfflineAudioContext"],
              },
              {
                cells: ["Node.js / SSR / Edge", 'No-op ("unavailable")', "No-op", "Browser only"],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Feature detection",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Use ",
              code("getAudioSupport()"),
              " to check support without creating an ",
              code("AudioContext"),
              " (returns all ",
              code("false"),
              " on the server):",
            ],
          },
          {
            type: "code",
            title: "check-support.ts",
            language: "ts",
            highlightLines: [3],
            code: `import { getAudioSupport } from "@pipiu/core"

const support = getAudioSupport()
// { webAudio, offlineAudio, hrtf, stereoPanner }

if (support.offlineAudio) {
  // Show "Export WAV" button
}`,
          },
        ],
      },
      {
        type: "section",
        heading: "Mobile & performance",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("iOS Safari unlock:"),
                " Audio stays suspended until the first tap and follows the hardware silent switch.",
              ],
              [
                strong("Background tabs & interruptions:"),
                " Active and pending cues stop immediately on ",
                code("suspended"),
                ", ",
                code("interrupted"),
                " (Safari / iOS Safari), ",
                code("closed"),
                ", and ",
                code("pagehide"),
                " transitions so sounds never play late. Pipiu attempts best-effort recovery when returning to a visible tab (if already unlocked) and resumes on the next user gesture.",
              ],
              [
                strong("Spatial performance on mobile:"),
                " Native HRTF remains the default. Profile overlapping cues on real devices before switching; if needed, opt into ",
                code('spatialMode: "stereo"'),
                " (lighter ",
                code("StereoPannerNode"),
                ") or ",
                code('spatialMode: "off"'),
                ".",
              ],
              [
                strong("Zero network requests:"),
                " No MP3 or WAV fetches, and zero ",
                code("AudioContext"),
                " allocation until a non-muted cue plays.",
              ],
              [
                strong("Tree-shaking & cleanup:"),
                " Import individual sounds from ",
                code("@pipiu/core/sounds/<id>"),
                ". All audio nodes disconnect automatically when each sound ends.",
              ],
              [
                strong("Skip high-frequency events:"),
                " Never trigger sounds in ",
                code("scroll"),
                ", ",
                code("mousemove"),
                ", ",
                code("requestAnimationFrame"),
                ", or streaming loops.",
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
    keywords: [
      "troubleshooting",
      "debug",
      "not playing",
      "autoplay",
      "suspended",
      "audiocontext",
      "ssr",
      "hydration",
      "imports",
      "peer dependencies",
      "typescript",
      "duplicate",
      "spatial",
      "cdn",
      "nuxt",
      "community",
      "discussions",
      "issues",
    ],
    description: [
      "Quick fixes for common issues with playback, autoplay, SSR, imports, TypeScript, spatial audio, and CDNs.",
    ],
    blocks: [
      {
        type: "section",
        heading: "1. Sound is not playing",
        blocks: [
          {
            type: "paragraph",
            content: ["Log ", code("PlayResult"), " first to see the exact reason:"],
          },
          {
            type: "code",
            title: "debug-play.ts",
            language: "ts",
            code: `import { pipiu } from "@pipiu/core"

const result = await pipiu.play("click")
console.log(result.status, pipiu.configuration)`,
          },
          {
            type: "list",
            items: [
              [
                code('status: "muted"'),
                ": Muted or ",
                code("volume === 0"),
                ". Call ",
                code("setMuted(false)"),
                " and ",
                code("setVolume(0.4)"),
                ".",
              ],
              [code('status: "blocked"'), ": Triggered outside a user gesture."],
              [code('status: "unavailable"'), ": Running in SSR or without Web Audio."],
              [
                code('status: "started"'),
                " but silent: Check OS/tab mute, output device, or iOS silent switch.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "2. Browser autoplay blocks",
        blocks: [
          {
            type: "list",
            items: [
              [
                "Call ",
                code("play()"),
                " inside ",
                code("click"),
                ", ",
                code("pointerdown"),
                ", ",
                code("change"),
                ", or ",
                code("keydown"),
                " handlers (never on page load or in timers).",
              ],
              [
                "For async work, call ",
                code("await pipiu.initialize()"),
                " or play ",
                code('"tap"'),
                " inside the click handler before ",
                code("await fetch(...)"),
                ".",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "3. AudioContext stays suspended or disposed",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Pipiu automatically calls ",
              code("ctx.resume()"),
              " on the next user gesture after tab switches. If you see ",
              code('status: "disposed"'),
              ", replace ",
              code("dispose()"),
              " with ",
              code("stopAll()"),
              " for route cleanup.",
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "4. SSR & hydration errors",
        blocks: [
          {
            type: "list",
            items: [
              [
                "Next.js: Add ",
                code('"use client"'),
                " to interactive components and wrap your layout in ",
                code("PipiuAppProvider"),
                " from ",
                code("@pipiu/next/navigation"),
                ".",
              ],
              [
                "Nuxt: Register via ",
                code("createPipiuNuxtPlugin"),
                " or ",
                code("@pipiu/nuxt/plugin"),
                " so preferences load in ",
                code("app:mounted"),
                ".",
              ],
              [
                "Manual storage: Read ",
                code("localStorage"),
                " inside ",
                code("useEffect"),
                " or ",
                code("onMounted"),
                ", never during render.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "5. Wrong package imports",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Next.js App Router:"),
                " Import ",
                code("PipiuAppProvider"),
                " from ",
                code("@pipiu/next/navigation"),
                " (hooks come from ",
                code("@pipiu/next"),
                ").",
              ],
              [
                strong("Single sounds:"),
                " Use camelCase names for kebab-case files, such as ",
                code('import { toggleOn } from "@pipiu/core/sounds/toggle-on"'),
                ".",
              ],
              [
                strong("Named exports only:"),
                " Use ",
                code('import { pipiu } from "@pipiu/core"'),
                ", not a default import.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "6. Missing peer dependencies",
        blocks: [
          {
            type: "paragraph",
            content: [
              "All framework adapters require ",
              code("@pipiu/core@^0.1.1"),
              " as a peer dependency. Install both packages together:",
            ],
          },
          {
            type: "install",
            label: "Install core alongside an adapter (example: React)",
            packages: ["@pipiu/core", "@pipiu/react"],
          },
        ],
      },
      {
        type: "section",
        heading: "7. TypeScript errors",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Subpath exports:"),
                " Set ",
                code('"moduleResolution"'),
                " to ",
                code('"bundler"'),
                ", ",
                code('"node16"'),
                ", or ",
                code('"nodenext"'),
                " in ",
                code("tsconfig.json"),
                ".",
              ],
              [
                strong("React events:"),
                " Pass ",
                code("event.nativeEvent"),
                " or ",
                code("event.currentTarget"),
                " to ",
                code("play()"),
                " and ",
                code("spatialFromInteraction()"),
                ".",
              ],
              [
                strong("Vue / Nuxt refs:"),
                " Read ",
                code("muted.value"),
                ", ",
                code("volume.value"),
                ", and ",
                code("isPlaying.value"),
                " inside ",
                code("<script setup>"),
                ".",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "8. Framework setup issues",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("React:"),
                " Wrap your root in ",
                code("<PipiuProvider>"),
                " for ",
                code("usePipiu()"),
                ", or use ",
                code("useSound()"),
                " standalone.",
              ],
              [
                strong("Vue:"),
                " Register ",
                code("app.use(PipiuPlugin)"),
                " in ",
                code("src/main.ts"),
                ", or import ",
                code("vSound"),
                " locally.",
              ],
              [
                strong("Nuxt:"),
                " Register via ",
                code("plugins/pipiu.ts"),
                " or ",
                code('plugins: ["@pipiu/nuxt/plugin"]'),
                " (not ",
                code("modules"),
                " in v0.1.1). See ",
                docLink("Nuxt guide", "nuxt"),
                ".",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "9. Duplicate sounds",
        blocks: [
          {
            type: "list",
            items: [
              [
                "Do not combine ",
                code("data-pipiu-sound"),
                " (or ",
                code("<SoundButton>"),
                ") with another ",
                code("play()"),
                " call in the same ",
                code("onClick"),
                ".",
              ],
              [
                "Call the cleanup function returned by ",
                code("bindSounds()"),
                " and ",
                code("attachSound()"),
                " on unmount.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "10. Spatial audio feels centered",
        blocks: [
          {
            type: "list",
            items: [
              ["Test with headphones (laptop speakers have narrow stereo separation)."],
              [
                "Pass ",
                code("spatial: spatialFromInteraction(event)"),
                ". Calling ",
                code('pipiu.play("pop")'),
                " with no coordinates plays at center (",
                code("x: 0, y: 0"),
                ").",
              ],
              [
                "Check that ",
                code("pipiu.configuration.spatial"),
                " is ",
                code("true"),
                " and ",
                code("spatial: false"),
                " is not set.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "11. CDN & HTML issues",
        blocks: [
          {
            type: "list",
            items: [
              [
                "Use ",
                code("dist/browser/pipiu.mjs"),
                " in ",
                code('<script type="module">'),
                " and ",
                code("dist/browser/pipiu.global.js"),
                " in classic ",
                code("<script>"),
                " tags (",
                code("window.Pipiu"),
                ").",
              ],
              [
                "Serve local HTML over HTTP (for example ",
                code("python3 -m http.server"),
                ") to avoid ",
                code("file://"),
                " CORS errors.",
              ],
              [
                "Pin ",
                code("@pipiu/core@0.1.1"),
                " in production CDN URLs. See ",
                docLink("No Build Step", "no-build-step"),
                ".",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Need more help?",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Questions, ideas & general feedback:"),
                " Ask the community in ",
                extLink("GitHub Discussions", "https://github.com/codeweb-dev/pipiu/discussions"),
                ".",
              ],
              [
                strong("Reproducible bugs:"),
                " Share the affected package, browser, and reproduction steps in ",
                extLink("GitHub Issues", "https://github.com/codeweb-dev/pipiu/issues"),
                ".",
              ],
            ],
          },
        ],
      },
    ],
  },
}
