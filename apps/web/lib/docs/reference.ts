import type { DocPageDefinition } from "./types.ts"
import { code, docLink, strong } from "./types.ts"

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
      "Complete, verified API reference for all five published ",
      code("0.1.0"),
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
        heading: "@pipiu/core — Engines, catalog & playback",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Zero runtime dependencies. Safe to import in Node.js, SSR, and browsers without creating an ",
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
                  'Default shared engine backed by Symbol.for("pipiu.core.sharedRuntime").',
                ],
              },
              {
                cells: [
                  "createPipiu",
                  "(initialConfig?: Partial<Configuration>) => PipiuEngine<SoundId>",
                  "Creates an isolated engine with its own AudioContext and configuration.",
                ],
              },
              {
                cells: [
                  "createSoundPlayer",
                  '<T extends readonly SoundModule[]>(sounds: T, initialConfig?: Partial<Configuration>) => PipiuEngine<T[number]["id"]>',
                  "Creates a tree-shakeable isolated engine bundling only the passed sound modules.",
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
                cells: [
                  "catalog",
                  "readonly Preset[]",
                  "Frozen array of all 24 sound presets and metadata.",
                ],
              },
              {
                cells: [
                  "getSound",
                  "(id: SoundId) => Preset | undefined",
                  "Returns frozen metadata for a single sound ID without initializing audio.",
                ],
              },
              {
                cells: [
                  "@pipiu/core/sounds/<id>",
                  "SoundModule<Id>",
                  "Tree-shakeable single-sound entry point exposing metadata plus .play(), .render(), and .exportWav().",
                ],
              },
            ],
          },
          {
            type: "table",
            caption: "PipiuEngine<Id> instance members",
            columns: ["Member", "Signature / Type", "Returns / Behavior"],
            codeColumns: [0, 1],
            rows: [
              {
                cells: [
                  "play",
                  "(id: Id, options?: SoundOptions) => Promise<PlayResult>",
                  "Synthesizes and plays a cue inside a user gesture. Never throws for autoplay or mute.",
                ],
              },
              {
                cells: [
                  "initialize",
                  "() => Promise<Initialization>",
                  'Explicitly unlocks AudioContext ("ready" | "unavailable" | "blocked" | "failed" | "disposed").',
                ],
              },
              {
                cells: [
                  "available",
                  "() => boolean",
                  "Returns true when AudioContext or webkitAudioContext is present.",
                ],
              },
              {
                cells: [
                  "configuration",
                  "Readonly<Configuration>",
                  "Current { volume, muted, maxPolyphony, overlap, spatial } snapshot.",
                ],
              },
              { cells: ["activeCount", "number", "Count of currently active voices."] },
              {
                cells: [
                  "isMuted",
                  "() => boolean",
                  "Returns true if muted is true or volume is 0.",
                ],
              },
              {
                cells: [
                  "configure",
                  "(patch: Partial<Configuration>) => void",
                  "Updates volume (0–1), muted, maxPolyphony (1–8), overlap, or spatial.",
                ],
              },
              {
                cells: [
                  "setMuted",
                  "(muted: boolean) => void",
                  "Sets muted state; muting stops currently active voices.",
                ],
              },
              {
                cells: [
                  "toggleMute",
                  "() => boolean",
                  "Toggles muted state and returns the new muted boolean.",
                ],
              },
              {
                cells: [
                  "setVolume",
                  "(volume: number) => void",
                  "Sets master gain clamped to 0–1 (default 0.4).",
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
                  "Subscribes to configuration changes; returns an unsubscribe function.",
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
                  "Permanently stops voices, disconnects nodes, and closes AudioContext.",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "@pipiu/core — Global controls, spatial, DOM & WAV",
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
                  "Updates the shared global runtime used by pipiu and single-sound imports.",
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
                  "Controls global master volume (0–1) and spatial audio toggle.",
                ],
              },
              {
                cells: [
                  "stopAllSounds",
                  "() => void",
                  "Stops all currently active voices on the shared runtime.",
                ],
              },
              {
                cells: [
                  "subscribePipiu",
                  "(listener: ConfigurationListener) => () => void",
                  "Subscribes to shared runtime configuration updates.",
                ],
              },
              {
                cells: [
                  "available / getAudioSupport",
                  "() => boolean / () => AudioSupport",
                  "SSR-safe capability checks for webAudio, offlineAudio, hrtf, and stereoPanner.",
                ],
              },
              {
                cells: [
                  "spatialBounds / spatialDefaults",
                  "Readonly constants",
                  "x/y [-1, 1], distance/intensity [0, 1]; defaults { enabled: true, x: 0, y: 0, distance: 0.35, intensity: 0.75 }.",
                ],
              },
              {
                cells: [
                  "spatialFromScreen",
                  "(point: ScreenPoint, opts?) => SpatialOptions",
                  "Maps viewport clientX/clientY to normalized spatial coordinates.",
                ],
              },
              {
                cells: [
                  "spatialFromElement",
                  "(element: Element, opts?) => SpatialOptions",
                  "Maps an element's getBoundingClientRect() center to spatial coordinates.",
                ],
              },
              {
                cells: [
                  "spatialFromInteraction",
                  "(source?: SpatialInteractionSource, opts?) => SpatialOptions | undefined",
                  "Extracts spatial coordinates from a pointer Event or target Element.",
                ],
              },
              {
                cells: [
                  "attachSound",
                  "(target: EventTarget, sound: SoundId | SoundModule, config?: AttachSoundOptions) => () => void",
                  "Attaches a DOM event listener with optional spatial positioning; returns cleanup function.",
                ],
              },
              {
                cells: [
                  "bindSounds",
                  "(root?: Document | Element | null, config?: BindSoundsOptions) => () => void",
                  "Delegates data-pipiu-sound attributes across a DOM subtree; returns cleanup function.",
                ],
              },
              {
                cells: [
                  "validateSoundOptions",
                  "(id: SoundId, options?: SoundOptions) => SoundOptions",
                  "Validates and clamps per-sound options against preset bounds.",
                ],
              },
              {
                cells: [
                  "renderSound",
                  "(id: SoundId, options?: SoundOptions, sampleRate?: SampleRate) => Promise<AudioBuffer>",
                  "Renders a sound offline via OfflineAudioContext at 44100 or 48000 Hz.",
                ],
              },
              {
                cells: [
                  "encodeWav",
                  "(buffer: Pick<AudioBuffer, ...>) => ArrayBuffer",
                  "Encodes an AudioBuffer into a 16-bit signed PCM WAV ArrayBuffer.",
                ],
              },
              {
                cells: [
                  "exportWav",
                  "(id: SoundId, options?: SoundOptions, sampleRate?: SampleRate) => Promise<ArrayBuffer>",
                  "Renders offline and encodes a ready-to-download 16-bit PCM WAV ArrayBuffer.",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "@pipiu/react — Hooks & components",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Peer dependencies: ",
              code("@pipiu/core@^0.1.0"),
              " and ",
              code("react@^18.0.0 || ^19.0.0"),
              ".",
            ],
          },
          {
            type: "table",
            caption: "@pipiu/react hooks, providers, and components",
            columns: ["Export", "Props / Parameters", "Return Value / Behavior"],
            codeColumns: [0, 1],
            rows: [
              {
                cells: [
                  "PipiuProvider",
                  "{ children: ReactNode; defaults?: Partial<PreviewSettings> }",
                  "Provides a React-scoped store via useSyncExternalStore. Optional for useSound and usePipiuControls; required for usePipiu.",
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
                  'Accessible native <button> (defaults to type="button") that plays a spatially positioned cue on interaction.',
                ],
              },
              {
                cells: [
                  "SoundTrigger",
                  'as? ("span" | "div"), sound, soundOptions?, trigger? ("click" | "pointerEnter" | "focus"), spatialFromPointer? (true), children',
                  "Lightweight wrapper that triggers a sound on click, pointerEnter, or focus.",
                ],
              },
              {
                cells: [
                  "createStore",
                  "(defaults?: Partial<PreviewSettings>) => PipiuStore",
                  "Creates an external React-compatible store (getSnapshot, getServerSnapshot, subscribe, play, configure, dispose).",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "@pipiu/next — Next.js App & Pages Router",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Depends on ",
              code("@pipiu/react@^0.1.0"),
              " and re-exports all ",
              code("@pipiu/react"),
              " hooks and components. Peer dependencies: ",
              code("@pipiu/core@^0.1.0"),
              ", ",
              code("react@^18.0.0 || ^19.0.0"),
              ", optional ",
              code("next@>=14.0.0"),
              ".",
            ],
          },
          {
            type: "table",
            caption: "@pipiu/next and @pipiu/next/navigation exports",
            columns: ["Export", "Import Path", "Props / Signature & Behavior"],
            codeColumns: [0, 1],
            rows: [
              {
                cells: [
                  "PipiuAppProvider",
                  "@pipiu/next/navigation",
                  "Props: { children, defaults?, storageKey?, stopOnRouteChange? (true) }. Uses Next.js App Router usePathname() to stop audio on navigation and restores localStorage post-hydration.",
                ],
              },
              {
                cells: [
                  "PipiuNextProvider",
                  "@pipiu/next",
                  "Props: { children, defaults?, storageKey?, pathname?, stopOnRouteChange? (true) }. Works with Pages Router (pass router.asPath) or custom routing.",
                ],
              },
              {
                cells: [
                  "createNextSoundHandler",
                  "@pipiu/next",
                  "(sound, options?, spatialFromEvent = true) => (event?) => void. SSR-safe event handler factory.",
                ],
              },
              {
                cells: [
                  "isServer / isBrowser",
                  "@pipiu/next",
                  "() => boolean. Environment detection helpers.",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "@pipiu/vue — Vue 3 plugin, composables & directive",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Peer dependencies: ",
              code("@pipiu/core@^0.1.0"),
              " and ",
              code("vue@^3.3.0"),
              ". Reactive properties returned by composables are Vue ",
              code("ComputedRef"),
              " values.",
            ],
          },
          {
            type: "table",
            caption: "@pipiu/vue exports",
            columns: ["Export", "Options / Signature", "Return Value / Behavior"],
            codeColumns: [0, 1],
            rows: [
              {
                cells: [
                  "PipiuPlugin / createPipiuPlugin",
                  "{ defaults?, registerComponents? (false), registerDirective? (true) }",
                  "Installs PIPIU_KEY store on app.use() and registers v-sound (and optionally SoundButton).",
                ],
              },
              {
                cells: [
                  "useSound",
                  "(sound: SoundId | SoundModule, defaultOptions?: SoundOptions)",
                  "Returns { play, stop, pause, resume, isPlaying, state, playback, lastResult } (refs are ComputedRef).",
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
                  "Returns the injected PipiuVueStore (or shared Vue store fallback).",
                ],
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
                  'v-sound="\'click\'" | v-sound="{ id, pitch, ... }" | v-sound:pointerenter="\'hover\'"',
                  "SSR-safe directive (implements getSSRProps) supporting string ID, SoundModule, or option objects.",
                ],
              },
              {
                cells: [
                  "createVueStore / getSharedVueStore / PIPIU_KEY",
                  "Store utilities",
                  "Creates or accesses reactive Vue stores and the provide/inject key.",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "@pipiu/nuxt — Nuxt 3 / 4 plugin & composables",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Peer dependencies: ",
              code("@pipiu/core@^0.1.0"),
              ", ",
              code("vue@^3.3.0"),
              ", optional ",
              code("nuxt@^3.0.0 || ^4.0.0"),
              ". In ",
              code("v0.1.0"),
              ", register Pipiu through Nuxt ",
              strong("plugins"),
              " (either a custom plugin calling ",
              code("createPipiuNuxtPlugin"),
              " or ",
              code('plugins: ["@pipiu/nuxt/plugin"]'),
              ") rather than ",
              code("modules"),
              ".",
            ],
          },
          {
            type: "table",
            caption: "@pipiu/nuxt and @pipiu/nuxt/plugin exports",
            columns: ["Export", "Import Path", "Options / Behavior"],
            codeColumns: [0, 1],
            rows: [
              {
                cells: [
                  "createPipiuNuxtPlugin",
                  "@pipiu/nuxt",
                  "Options: { defaults?, storageKey?, stopOnRouteChange? (true), registerDirective? (true), registerComponents? (false) }. Returns a Nuxt plugin function hooking app:mounted and page:start.",
                ],
              },
              {
                cells: [
                  "default export",
                  "@pipiu/nuxt/plugin",
                  "Ready-to-register default Nuxt plugin created with default options.",
                ],
              },
              {
                cells: [
                  "useSound / usePipiuControls / usePipiu",
                  "@pipiu/nuxt",
                  "SSR-safe composables matching @pipiu/vue with ComputedRef reactivity.",
                ],
              },
              {
                cells: [
                  "SoundButton / vSound",
                  "@pipiu/nuxt",
                  "SSR-safe component and v-sound directive.",
                ],
              },
              {
                cells: ["isServer / isClient", "@pipiu/nuxt", "() => boolean environment helpers."],
              },
              {
                cells: [
                  "createNuxtStore / getSharedNuxtStore / PIPIU_KEY",
                  "@pipiu/nuxt",
                  "Store factory, shared store getter, and Vue InjectionKey.",
                ],
              },
              {
                cells: [
                  "pipiuNuxtModule",
                  "@pipiu/nuxt",
                  "Metadata and createPlugin() helper object (not a Nuxt Kit modules[] entry in v0.1.0).",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Browser bundles & limitations",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Browser bundles:"),
                " ",
                code("@pipiu/core@0.1.0"),
                " publishes ",
                code("dist/browser/pipiu.mjs"),
                " (ES module) and ",
                code("dist/browser/pipiu.global.js"),
                " (IIFE exposing ",
                code("window.Pipiu"),
                ").",
              ],
              [
                strong("Autoplay & OfflineAudioContext:"),
                " Live playback requires a user gesture on browsers with autoplay restrictions; WAV export and pause/resume require ",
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
  volume: number       // 0..1 (default 0.4)
  muted: boolean       // default false
  maxPolyphony: number // integer 1..8 (default 4)
  overlap: boolean     // default false
  spatial: boolean     // default true
}

interface SpatialOptions {
  enabled?: boolean    // default true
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
                label: "TypeScript Usage Guide",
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
      "Pipiu builds on standard Web Audio APIs with automatic fallbacks for Safari, mobile browsers, constrained environments, and SSR—while keeping bundle weight and CPU overhead minimal.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Browser support matrix",
        blocks: [
          {
            type: "table",
            caption: "Browser feature support for Pipiu",
            columns: ["Environment", "Live Playback", "Spatial Audio", "WAV Export & Pause/Resume"],
            codeColumns: [],
            rows: [
              {
                cells: [
                  "Chrome / Edge / Brave (desktop & Android)",
                  "Full support (AudioContext)",
                  "HRTF PannerNode",
                  "Full support (OfflineAudioContext)",
                ],
              },
              {
                cells: [
                  "Safari (macOS & iOS)",
                  "Full support (AudioContext / webkitAudioContext)",
                  "HRTF PannerNode or StereoPanner fallback",
                  "Full support; unlocks on first tap",
                ],
              },
              {
                cells: [
                  "Firefox (desktop & Android)",
                  "Full support (AudioContext)",
                  "HRTF PannerNode",
                  "Full support (OfflineAudioContext)",
                ],
              },
              {
                cells: [
                  "Node.js / SSR / Edge workers",
                  'Safe no-op (returns "unavailable")',
                  "Safe no-op",
                  "Requires browser OfflineAudioContext",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Feature detection with getAudioSupport()",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Call ",
              code("getAudioSupport()"),
              " to inspect browser capabilities without creating an ",
              code("AudioContext"),
              ". It is safe to call on the server (all booleans return ",
              code("false"),
              ").",
            ],
          },
          {
            type: "code",
            title: "check-support.ts",
            language: "ts",
            highlightLines: [3],
            code: `import { getAudioSupport } from "@pipiu/core"

const support = getAudioSupport()
// {
//   webAudio: boolean,
//   offlineAudio: boolean,
//   hrtf: boolean,
//   stereoPanner: boolean,
// }

if (support.offlineAudio) {
  // Show "Export WAV" button in your UI
}`,
          },
        ],
      },
      {
        type: "section",
        heading: "Mobile & iOS Safari notes",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("First-tap unlock:"),
                " iOS Safari strictly suspends Web Audio until a user taps a button or control. Calling ",
                code("play()"),
                " inside ",
                code("click"),
                " or ",
                code("pointerdown"),
                " automatically resumes the context.",
              ],
              [
                strong("Hardware silent switch:"),
                " On iOS devices, Web Audio output follows the physical silent/ringer switch and system media volume.",
              ],
              [
                strong("Background tabs:"),
                " Mobile browsers may suspend ",
                code("AudioContext"),
                " when switching apps; Pipiu automatically resumes on the next user interaction.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Performance considerations",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Procedural UI audio is designed to stay invisible to your Core Web Vitals and memory budget:",
            ],
          },
          {
            type: "list",
            items: [
              [
                strong("Zero audio network requests:"),
                " No MP3/WAV fetches, preload waterfalls, or audio decoding spikes on page load.",
              ],
              [
                strong("Tree-shakeable imports:"),
                " Import individual sounds from ",
                code("@pipiu/core/sounds/<id>"),
                " or pass a subset to ",
                code("createSoundPlayer()"),
                " when you only need a few cues.",
              ],
              [
                strong("Lazy initialization:"),
                " Zero ",
                code("AudioContext"),
                " allocation until a non-muted sound is actually played.",
              ],
              [
                strong("Bounded polyphony & automatic node cleanup:"),
                " ",
                code("maxPolyphony"),
                " is capped between ",
                code("1"),
                " and ",
                code("8"),
                " (default ",
                code("4"),
                "), ",
                code("overlap"),
                " defaults to ",
                code("false"),
                ", and every oscillator, noise buffer, filter, gain, and panner node disconnects automatically on completion.",
              ],
              [
                strong("Avoid high-frequency triggers:"),
                " Never trigger audio inside ",
                code("scroll"),
                ", ",
                code("mousemove"),
                ", ",
                code("requestAnimationFrame"),
                ", or streaming text loops.",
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
    ],
    description: [
      "Practical fixes for the most common issues when integrating Pipiu across browsers, TypeScript, SSR frameworks, and CDNs.",
    ],
    blocks: [
      {
        type: "section",
        heading: "1. Sound is not playing at all",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Log the resolved ",
              code("PlayResult"),
              " first—it tells you immediately why no audio was produced:",
            ],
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
                " — ",
                code("pipiu.configuration.muted"),
                " is ",
                code("true"),
                " or ",
                code("volume"),
                " is ",
                code("0"),
                ". Call ",
                code("setMuted(false)"),
                " and ",
                code("setVolume(0.4)"),
                ".",
              ],
              [
                code('status: "blocked"'),
                " — Triggered outside a user gesture (see autoplay below).",
              ],
              [
                code('status: "unavailable"'),
                " — Running on the server (SSR) or an environment without Web Audio.",
              ],
              [
                code('status: "started"'),
                " but still silent — Check OS/tab mute, headphone output device, or iOS physical silent switch.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "2. Browser autoplay restrictions",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Browsers block audio played on page load, inside ",
              code("useEffect"),
              ", inside ",
              code("setTimeout"),
              ", or on incoming WebSocket messages before the user has interacted with the document.",
            ],
          },
          {
            type: "list",
            items: [
              [
                "Call ",
                code("play()"),
                " directly inside ",
                code("click"),
                ", ",
                code("pointerdown"),
                ", ",
                code("change"),
                ", or ",
                code("keydown"),
                " event handlers.",
              ],
              [
                "For async actions (like saving a form), call ",
                code("await pipiu.initialize()"),
                " or play a ",
                code('"click"'),
                " cue synchronously inside the submit handler before ",
                code("await fetch(...)"),
                ".",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "3. AudioContext stays suspended",
        blocks: [
          {
            type: "paragraph",
            content: [
              "If a user switches tabs or locks their phone, browsers can suspend the underlying ",
              code("AudioContext"),
              ". Pipiu automatically attempts ",
              code("ctx.resume()"),
              " on the next ",
              code("play()"),
              " or ",
              code("initialize()"),
              " inside a user gesture. If you ever get ",
              code('status: "disposed"'),
              ", you previously called ",
              code("dispose()"),
              " on that engine—use ",
              code("stopAll()"),
              " instead of ",
              code("dispose()"),
              " for route cleanup.",
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "4. SSR and hydration errors",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Pipiu never touches ",
              code("window"),
              " or ",
              code("localStorage"),
              " on module import, so SSR crashes or hydration warnings usually come from user code reading ",
              code("localStorage"),
              " during initial render.",
            ],
          },
          {
            type: "list",
            items: [
              [
                "In Next.js App Router, add ",
                code('"use client"'),
                " to components that use hooks or ",
                code("SoundButton"),
                ", and wrap your layout with ",
                code("PipiuAppProvider"),
                " from ",
                code("@pipiu/next/navigation"),
                ".",
              ],
              [
                "In Nuxt, register Pipiu via a Nuxt plugin (",
                code("createPipiuNuxtPlugin"),
                " or ",
                code("@pipiu/nuxt/plugin"),
                ") so preferences hydrate inside ",
                code("app:mounted"),
                ".",
              ],
              [
                "If managing preferences manually, always read ",
                code("localStorage"),
                " inside ",
                code("useEffect"),
                " (React) or ",
                code("onMounted"),
                " (Vue).",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "5. Incorrect package imports",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Next.js App Router provider:"),
                " import ",
                code("PipiuAppProvider"),
                " from ",
                code("@pipiu/next/navigation"),
                " (not ",
                code("@pipiu/next"),
                "). Import hooks like ",
                code("useSound"),
                " and ",
                code("SoundButton"),
                " from ",
                code("@pipiu/next"),
                " (or ",
                code("@pipiu/react"),
                ").",
              ],
              [
                strong("Single-sound camelCase names:"),
                " kebab-case IDs use camelCase named exports—for example ",
                code('import { toggleOn } from "@pipiu/core/sounds/toggle-on"'),
                " and ",
                code('import { toggleOff } from "@pipiu/core/sounds/toggle-off"'),
                ".",
              ],
              [
                strong("No default exports on core:"),
                " use named imports (",
                code('import { pipiu } from "@pipiu/core"'),
                "), never ",
                code('import pipiu from "@pipiu/core"'),
                ".",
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
              "All four framework adapters declare ",
              code("@pipiu/core@^0.1.0"),
              " as a peer dependency so there is only ever one shared core runtime in your bundle. If your bundler reports ",
              code("Cannot resolve '@pipiu/core'"),
              ", install ",
              code("@pipiu/core"),
              " alongside your framework adapter:",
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
                strong("Subpath exports not resolving:"),
                " ensure ",
                code("tsconfig.json"),
                " sets ",
                code('"moduleResolution": "bundler"'),
                ", ",
                code('"node16"'),
                ", or ",
                code('"nodenext"'),
                ". Legacy ",
                code('"node"'),
                " resolution ignores ",
                code("package.json"),
                " ",
                code("exports"),
                " subpaths such as ",
                code("@pipiu/core/sounds/bubble"),
                " and ",
                code("@pipiu/next/navigation"),
                ".",
              ],
              [
                strong("React SyntheticEvent vs. DOM Event:"),
                " pass ",
                code("event.nativeEvent"),
                " when calling ",
                code("spatialFromInteraction(event.nativeEvent)"),
                " or ",
                code("play(undefined, event.nativeEvent)"),
                ".",
              ],
              [
                strong("Vue / Nuxt reactive refs:"),
                " ",
                code("muted"),
                ", ",
                code("volume"),
                ", and ",
                code("isPlaying"),
                " returned by ",
                code("@pipiu/vue"),
                " and ",
                code("@pipiu/nuxt"),
                " composables are ",
                code("ComputedRef"),
                "s—read ",
                code("muted.value"),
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
        heading: "8. Framework initialization problems",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("React: usePipiu() throws outside provider:"),
                " wrap your app root in ",
                code("<PipiuProvider>"),
                " (or ",
                code("<PipiuAppProvider>"),
                " in Next.js), or use ",
                code("useSound()"),
                " and ",
                code("usePipiuControls()"),
                " which also work standalone.",
              ],
              [
                strong("Vue: v-sound directive warning:"),
                " register ",
                code("app.use(PipiuPlugin)"),
                " in ",
                code("src/main.ts"),
                ", or register ",
                code("vSound"),
                " locally in the component.",
              ],
              [
                strong("Nuxt: do not add @pipiu/nuxt to modules in v0.1.0:"),
                " direct ",
                code('modules: ["@pipiu/nuxt"]'),
                " registration is not supported in ",
                code("0.1.0"),
                ". Use ",
                code("plugins/pipiu.ts"),
                " with ",
                code("createPipiuNuxtPlugin()"),
                " or ",
                code('plugins: ["@pipiu/nuxt/plugin"]'),
                " in ",
                code("nuxt.config.ts"),
                ". See the ",
                docLink("Nuxt guide", "nuxt"),
                ".",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "9. Duplicate or double-firing sounds",
        blocks: [
          {
            type: "list",
            items: [
              [
                "Do not combine ",
                code("data-pipiu-sound"),
                " (via ",
                code("bindSounds"),
                ") and an explicit ",
                code("onClick"),
                " ",
                code("play()"),
                " call on the same button.",
              ],
              [
                "Always return and run the cleanup function from ",
                code("bindSounds()"),
                " and ",
                code("attachSound()"),
                " inside ",
                code("useEffect"),
                " / ",
                code("onUnmounted"),
                " so React Strict Mode or hot module reload never leaves duplicate listeners attached.",
              ],
              [
                "On ",
                code("<SoundButton>"),
                ", pick either ",
                code('trigger="click"'),
                " (default) or ",
                code('trigger="pointerDown"'),
                "—never attach a second ",
                code("play()"),
                " inside the button's ",
                code("onClick"),
                ".",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "10. Spatial audio sounds centered or subtle",
        blocks: [
          {
            type: "list",
            items: [
              [
                "Laptop speakers and mono Bluetooth devices have narrow stereo separation—test with headphones to hear the full HRTF 3D stage.",
              ],
              [
                "Make sure you pass ",
                code("spatial: spatialFromInteraction(event)"),
                " (or use ",
                code("SoundButton"),
                " / ",
                code("v-sound"),
                " / ",
                code("bindSounds"),
                "). Calling ",
                code('pipiu.play("pop")'),
                " with no coordinates plays at the default center (",
                code("x: 0, y: 0"),
                ").",
              ],
              [
                "Verify ",
                code("pipiu.configuration.spatial"),
                " is ",
                code("true"),
                " and you did not pass ",
                code("spatial: false"),
                ".",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "11. CDN / No Build Step integration issues",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Match the bundle to your script tag:"),
                " use ",
                code("dist/browser/pipiu.mjs"),
                " only inside ",
                code('<script type="module">'),
                " with ES ",
                code("import"),
                "; use ",
                code("dist/browser/pipiu.global.js"),
                " inside a classic ",
                code("<script>"),
                " tag and read ",
                code("window.Pipiu"),
                ".",
              ],
              [
                strong("Opening HTML via file:// URL:"),
                " some browsers restrict CORS on ",
                code('<script type="module">'),
                " from ",
                code("file://"),
                ". Serve locally (e.g. ",
                code("python3 -m http.server"),
                ") or use the classic ",
                code("pipiu.global.js"),
                " script tag.",
              ],
              [
                strong("Pin version 0.1.0:"),
                " use explicit versioned URLs (",
                code("@pipiu/core@0.1.0/dist/browser/pipiu.mjs"),
                ") on jsDelivr or unpkg so builds stay deterministic. See ",
                docLink("No Build Step", "no-build-step"),
                ".",
              ],
            ],
          },
        ],
      },
    ],
  },
}
