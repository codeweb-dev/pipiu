# Pipiu API Reference

Complete reference for the public APIs across all five published npm sound packages ([`@pipiu/core`](https://www.npmjs.com/package/@pipiu/core), [`@pipiu/react`](https://www.npmjs.com/package/@pipiu/react), [`@pipiu/next`](https://www.npmjs.com/package/@pipiu/next), [`@pipiu/vue`](https://www.npmjs.com/package/@pipiu/vue), and [`@pipiu/nuxt`](https://www.npmjs.com/package/@pipiu/nuxt)) at version `0.1.0`. The website (`apps/web`), `@pipiu/ui`, and internal animated icons remain private.

> For external AI coding agents integrating Pipiu into another project, see [apps/web/public/agents.md](../apps/web/public/agents.md) (served at `/agents.md`).

---

## 1. Core Package (`@pipiu/core`)

Zero runtime dependencies. Safe to import in Node.js, SSR, and browser contexts without initializing `AudioContext`.

### Engines & Runtime

- **`pipiu`**: Default shared `PipiuEngine<SoundId>` backed by `sharedRuntime` (`Symbol.for("pipiu.core.sharedRuntime")`).
- **`createPipiu(initialConfig?: Partial<Configuration>): PipiuEngine<SoundId>`**: Creates an isolated audio engine instance with its own `AudioContext` lifecycle.
- **`createSoundPlayer<K extends string>(modules: readonly SoundModule<K>[], initialConfig?: Partial<Configuration>)`**: Creates an engine bundling only the passed single-sound modules for maximal tree shaking.
- **`getSound(id: SoundId): Preset | undefined`**: Returns frozen metadata for a preset without activating audio.
- **`catalog: readonly Preset[]`**: Frozen array of all 24 production presets.

#### `PipiuEngine<Id>` Methods & Properties

| Member          | Signature                                                 | Description                                                                       |
| --------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `play`          | `(id: Id, options?: SoundOptions) => Promise<PlayResult>` | Synthesizes and plays a cue inside a user gesture                                 |
| `configure`     | `(patch: Partial<Configuration>) => void`                 | Updates `volume`, `muted`, `maxPolyphony`, `overlap`, `spatial`, or `spatialMode` |
| `configuration` | `Configuration` (getter)                                  | Returns a shallow copy of current engine configuration                            |
| `available`     | `() => boolean`                                           | Returns `true` if `AudioContext` or `webkitAudioContext` exists                   |
| `initialize`    | `() => Promise<Initialization>`                           | Explicitly unlocks/initializes the underlying `AudioContext`                      |
| `stopAll`       | `() => void`                                              | Stops all active voices with reason `"stopped"`                                   |
| `dispose`       | `() => Promise<"disposed" \| "failed">`                   | Stops all voices, disconnects audio graph, and closes `AudioContext`              |

### Global Shared Helpers

- `configurePipiu(patch: Partial<Configuration>): void`
- `setMuted(muted: boolean): void`
- `toggleMute(): boolean`
- `setVolume(volume: number): void`
- `setSpatial(spatial: boolean): void`
- `stopAllSounds(): void`
- `subscribePipiu(listener: ConfigurationListener): () => void`
- `available(): boolean`
- `getAudioSupport(): AudioSupport` (`{ webAudio, offlineAudio, hrtf, stereoPanner }`)

### Tree-Shakeable Single-Sound Entry Points

Import individual cues via `@pipiu/core/sounds/<id>` (or `@pipiu/core/sounds`):

```ts
import { bubble } from "@pipiu/core/sounds/bubble"

await bubble.play({ pitch: 1.15 })
const audioBuffer = await bubble.render({ duration: 180 }, 44100)
const wavBuffer = await bubble.exportWav({ pitch: 0.9 }, 48000)
```

Each `SoundModule` exposes: `id`, `name`, `description`, `category`, `tags`, `defaults`, `spatial`, `definition`, `play(options?)`, `render(options?, sampleRate?)`, `exportWav(options?, sampleRate?)`. You can also pass a `SoundModule` or raw `Definition` directly to `playSound(sound, options?)`.

### AudioContext Lifecycle & Unlocking

- **Shared default runtime:** `pipiu`, `playSound()`, all `@pipiu/core/sounds/<id>` modules, `attachSound()`, and `bindSounds()` share `sharedRuntime` (`Symbol.for("pipiu.core.sharedRuntime")`), which owns one lazy `AudioContext`. `createPipiu()` and `createSoundPlayer()` intentionally create isolated engines with their own `AudioContext` and `dispose()` lifecycle.
- **Deduplicated unlock:** Concurrent `play()` or `initialize()` calls share a single pending unlock promise instead of creating duplicate contexts or issuing conflicting `resume()` calls. If an earlier non-gesture attempt is stalling and a new call arrives inside a trusted user gesture, Pipiu re-invokes `resume()` inside that gesture while keeping the shared promise.
- **Autoplay & browser state handling:** Cold initialization checks `navigator.userActivation.isActive` when available so background calls return `"blocked"` without allocating a dangling context. After a context has reached `"running"` once, Pipiu can attempt recovery on subsequent calls when `navigator.userActivation.hasBeenActive` is true and on `visibilitychange` (visible) or bfcache `pageshow` events (without blocking the next user gesture). `suspended`, `"interrupted"` (Safari / iOS Safari), and `"closed"` transitions interrupt active and pending voices immediately to prevent unexpected delayed sounds, and a `1200 ms` watchdog prevents hung `resume()` promises.
- **No unhandled rejections:** All internal `resume()` and `close()` promises attach rejection handlers. `play()` resolves to a `PlayResult` union instead of rejecting on autoplay blocks.

### Spatial & DOM Helpers

- `spatialBounds` (`x`, `y` in `[-1, 1]`; `distance`, `intensity` in `[0, 1]`) and `spatialDefaults` (`{ enabled: true, mode: "hrtf", x: 0, y: 0, distance: 0.35, intensity: 0.75 }`)
- `spatialFromScreen(point: ScreenPoint, options?: Pick<SpatialOptions, "distance" | "intensity">): SpatialOptions`
- `spatialFromElement(element: Element, options?: Pick<SpatialOptions, "distance" | "intensity">): SpatialOptions`
- `spatialFromInteraction(source?: SpatialInteractionSource, options?: Pick<SpatialOptions, "distance" | "intensity">): SpatialOptions | undefined`
- `attachSound(target: EventTarget, sound: SoundId | SoundModule, config?: AttachSoundOptions): () => void`
- `bindSounds(root?: Document | Element | null, config?: BindSoundsOptions): () => void`
  - Reads `data-pipiu-sound`, `data-pipiu-event`, `data-pipiu-pitch`, `data-pipiu-volume`, `data-pipiu-duration`, `data-pipiu-delay`, and `data-pipiu-spatial` (`"false"`, `"off"`, `"stereo"`, or `"hrtf"`).

### Offline Rendering & WAV Export

- `validateSoundOptions(id: SoundId, options?: SoundOptions): SoundOptions`
- `renderSound(id: SoundId, options?: SoundOptions, sampleRate?: 44100 | 48000): Promise<AudioBuffer>`
- `encodeWav(buffer: Pick<AudioBuffer, "sampleRate" | "numberOfChannels" | "getChannelData">): ArrayBuffer`
- `exportWav(id: SoundId, options?: SoundOptions, sampleRate?: 44100 | 48000): Promise<ArrayBuffer>`

### Configuration & Option Types

- **`Configuration`**: `{ volume: number; muted: boolean; maxPolyphony: number; overlap: boolean; spatial: boolean; spatialMode?: SpatialMode }`
  - Defaults: `{ volume: 0.4, muted: false, maxPolyphony: 4, overlap: false, spatial: true, spatialMode: "hrtf" }`
  - `maxPolyphony`: integer `1..8`, `volume`: `0..1`, `spatialMode`: `"hrtf" | "stereo" | "off"` (optional on the type for backward compatibility; `"hrtf"` is the default)
- **`SpatialMode`**: `"hrtf" | "stereo" | "off"`
  - `"hrtf"` (default): Native `PannerNode` (`panningModel = "HRTF"`) with automatic `StereoPannerNode`, equal-power `ChannelMergerNode`, and mono distance-gain fallbacks.
  - `"stereo"`: Starts at `StereoPannerNode` (skipping HRTF binaural processing) with equal-power `ChannelMergerNode` and mono distance-gain fallbacks.
  - `"off"`: Bypasses the spatial stage completely.
- **`SoundOptions`**: `Partial<Settings>`
  - `volume`: `0..1`
  - `pitch`: `0.5..2`
  - `duration`: `40..1000` (ms)
  - `delay`: `0..5000` (ms)
  - `attack`, `decay`, `release`: `0..1000` (ms)
  - `sustain`: `0..1`
  - `waveform`: `"sine" | "triangle"`
  - `spatial`: `boolean | SpatialOptions` (`enabled?: boolean`, `mode?: SpatialMode`, `x: -1..1`, `y: -1..1`, `distance: 0..1`, `intensity: 0..1`)
- **`PlayResult`**: `{ status: "started"; playback: Playback } | { status: "unavailable" | "blocked" | "failed" | "disposed" | "muted" | "cancelled" }`
- **`Playback`**: `{ state, position, finished, stop(), replay(), pause(), resume() }`

### Browser Bundles (`@pipiu/core/browser`, `@pipiu/core/browser/global`)

- `dist/browser/pipiu.mjs`: Standalone minified browser ES module (`<script type="module">`):
  - `https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.mjs`
  - `https://unpkg.com/@pipiu/core@0.1.0/dist/browser/pipiu.mjs`
- `dist/browser/pipiu.global.js`: Classic minified IIFE exposing `window.Pipiu` (`<script>`, also resolved as the default entry via `jsdelivr` and `unpkg`):
  - `https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.0/dist/browser/pipiu.global.js`
  - `https://unpkg.com/@pipiu/core@0.1.0/dist/browser/pipiu.global.js`

---

## 2. React (`@pipiu/react`)

- **`<PipiuProvider defaults?>`**: Provides a React-scoped `PipiuStore` backed by `useSyncExternalStore`.
- **`usePipiu()`**: Returns `{ configuration, preview, configure, play, playCue, setMutedWithCue, stop, pause, resume }` (requires `PipiuProvider`).
- **`useSound(sound: SoundId | SoundModule, defaultOptions?)`**: Works inside `PipiuProvider` or standalone; returns `{ play, stop, pause, resume, isPlaying, state, playback, lastResult }`.
- **`usePipiuControls()`**: Works inside `PipiuProvider` or standalone; returns `{ muted, volume, spatial, configuration, configure, setMuted, toggleMute, setVolume, setSpatial, stopAll }`.
- **`<SoundButton sound soundOptions? spatialFromPointer? trigger? />`**
- **`<SoundTrigger as?="span"|"div" sound soundOptions? trigger? spatialFromPointer? />`**

---

## 3. Next.js (`@pipiu/next`)

Re-exports all `@pipiu/react` hooks/components plus SSR-safe providers:

- **`<PipiuAppProvider defaults? storageKey? stopOnRouteChange? />`** (from `@pipiu/next/navigation`): App Router provider using `usePathname()`, restoring stored preferences post-hydration and stopping active audio on route changes.
- **`<PipiuNextProvider pathname? storageKey? stopOnRouteChange? defaults? />`**: Pages Router / custom router provider.
- **`createNextSoundHandler(sound, options?, spatialFromEvent?)`**: SSR-safe click/event handler factory.
- **`isServer()` / `isBrowser()`**.

---

## 4. Vue 3 (`@pipiu/vue`)

- **`PipiuPlugin` / `createPipiuPlugin(options?)`**: Installs `PIPIU_KEY` store and registers `SoundButton` / `v-sound`.
- **`useSound(sound, defaultOptions?)`**, **`usePipiuControls()`**, **`usePipiu()`**: Vue 3 composables returning reactive `ComputedRef` state.
- **`<SoundButton />`** & **`vSound` (`v-sound`)** directive (`v-sound="'click'"`, `v-sound="{ id: 'bubble', pitch: 1.2 }"`, `v-sound:pointerenter="'hover'"`).

---

## 5. Nuxt 3 / 4 (`@pipiu/nuxt`)

- **`createPipiuNuxtPlugin(options?)`** & **`@pipiu/nuxt/plugin`**: SSR-safe Nuxt plugin that skips Web Audio and `localStorage` on server renders, hydrates preferences on client mount, and stops active sounds on route navigation. Register via `plugins/pipiu.ts` or `plugins: ["@pipiu/nuxt/plugin"]` in `nuxt.config.ts`.
- **`pipiuNuxtModule`**: Metadata and `createPlugin()` helper object (direct `modules: ["@pipiu/nuxt"]` registration is not supported in `v0.1.0`).
- Re-exports **`useSound`**, **`usePipiuControls`**, **`usePipiu`**, **`SoundButton`**, **`vSound`**, `isServer()`, and `isClient()`.
