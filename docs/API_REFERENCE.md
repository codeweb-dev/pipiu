# Pipiu API Reference

Complete reference for the actual implemented public APIs across all six workspace packages (`pipiu`, `@pipiu/icons`, `@pipiu/react`, `@pipiu/next`, `@pipiu/vue`, `@pipiu/nuxt`). All packages remain `"private": true` at `0.1.0` prior to public npm publication.

---

## 1. Core Package (`pipiu`)

Zero runtime dependencies. Safe to import in Node.js, SSR, and browser contexts without initializing `AudioContext`.

### Engines & Runtime

- **`pipiu`**: Default shared `PipiuEngine<SoundId>` backed by `sharedRuntime` (`Symbol.for("pipiu.core.sharedRuntime")`).
- **`createPipiu(initialConfig?: Partial<Configuration>): PipiuEngine<SoundId>`**: Creates an isolated audio engine instance with its own `AudioContext` lifecycle.
- **`createSoundPlayer<K extends string>(modules: readonly SoundModule<K>[], initialConfig?: Partial<Configuration>)`**: Creates an engine bundling only the passed single-sound modules for maximal tree shaking.
- **`getSound(id: SoundId): Preset | undefined`**: Returns frozen metadata for a preset without activating audio.
- **`catalog: readonly Preset[]`**: Frozen array of all 24 production presets.

#### `PipiuEngine<Id>` Methods & Properties

| Member          | Signature                                                 | Description                                                          |
| --------------- | --------------------------------------------------------- | -------------------------------------------------------------------- |
| `play`          | `(id: Id, options?: SoundOptions) => Promise<PlayResult>` | Synthesizes and plays a cue inside a user gesture                    |
| `configure`     | `(patch: Partial<Configuration>) => void`                 | Updates `volume`, `muted`, `maxPolyphony`, `overlap`, or `spatial`   |
| `configuration` | `Configuration` (getter)                                  | Returns a shallow copy of current engine configuration               |
| `available`     | `() => boolean`                                           | Returns `true` if `AudioContext` or `webkitAudioContext` exists      |
| `initialize`    | `() => Promise<Initialization>`                           | Explicitly unlocks/initializes the underlying `AudioContext`         |
| `stopAll`       | `() => void`                                              | Stops all active voices with reason `"stopped"`                      |
| `dispose`       | `() => Promise<"disposed" \| "failed">`                   | Stops all voices, disconnects audio graph, and closes `AudioContext` |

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

Import individual cues via `pipiu/sounds/<id>` (or `pipiu/sounds`):

```ts
import { bubble } from "pipiu/sounds/bubble"

await bubble.play({ pitch: 1.15 })
const audioBuffer = await bubble.render({ duration: 180 }, 44100)
const wavBuffer = await bubble.exportWav({ pitch: 0.9 }, 48000)
```

Each `SoundModule` exposes: `id`, `preset`, `play(options?)`, `render(options?, sampleRate?)`, `exportWav(options?, sampleRate?)`.

### Spatial & DOM Helpers

- `spatialFromScreen(point: ScreenPoint, options?: Pick<SpatialOptions, "distance" | "intensity">): SpatialOptions`
- `spatialFromElement(element: Element, options?: Pick<SpatialOptions, "distance" | "intensity">): SpatialOptions`
- `spatialFromInteraction(source?: SpatialInteractionSource, options?: Pick<SpatialOptions, "distance" | "intensity">): SpatialOptions | undefined`
- `attachSound(target: EventTarget, sound: SoundId | SoundModule, config?: AttachSoundOptions): () => void`
- `bindSounds(root?: Document | Element | null, config?: BindSoundsOptions): () => void`
  - Reads `data-pipiu-sound`, `data-pipiu-event`, `data-pipiu-pitch`, `data-pipiu-volume`, `data-pipiu-duration`, `data-pipiu-delay`, and `data-pipiu-spatial`.

### Offline Rendering & WAV Export

- `validateSoundOptions(id: SoundId, options?: SoundOptions): SoundOptions`
- `renderSound(id: SoundId, options?: SoundOptions, sampleRate?: 44100 | 48000): Promise<AudioBuffer>`
- `encodeWav(buffer: Pick<AudioBuffer, "sampleRate" | "numberOfChannels" | "getChannelData">): ArrayBuffer`
- `exportWav(id: SoundId, options?: SoundOptions, sampleRate?: 44100 | 48000): Promise<ArrayBuffer>`

### Configuration & Option Types

- **`Configuration`**: `{ volume: number; muted: boolean; maxPolyphony: number; overlap: boolean; spatial: boolean }`
  - Defaults: `{ volume: 0.4, muted: false, maxPolyphony: 4, overlap: false, spatial: true }`
  - `maxPolyphony`: integer `1..8`, `volume`: `0..1`
- **`SoundOptions`**: `Partial<Settings>`
  - `volume`: `0..1`
  - `pitch`: `0.5..2`
  - `duration`: `40..1000` (ms)
  - `delay`: `0..5000` (ms)
  - `attack`, `decay`, `release`: `0..1000` (ms)
  - `sustain`: `0..1`
  - `waveform`: `"sine" | "triangle"`
  - `spatial`: `boolean | SpatialOptions` (`x: -1..1`, `y: -1..1`, `distance: 0..1`, `intensity: 0..1`)
- **`PlayResult`**: `{ status: "started"; playback: Playback } | { status: "unavailable" | "blocked" | "failed" | "disposed" | "muted" | "cancelled" }`
- **`Playback`**: `{ state, position, finished, stop(), replay(), pause(), resume() }`

### Browser Bundles (`pipiu/browser`, `pipiu/browser/global`)

- `packages/core/dist/browser/pipiu.mjs`: Native browser ESM bundle.
- `packages/core/dist/browser/pipiu.global.js`: Classic IIFE exposing `window.Pipiu`.

---

## 2. Animated Icons (`@pipiu/icons`)

Zero runtime dependencies; React (`^18.0.0 || ^19.0.0`) is optional when using `@pipiu/icons/svg`.

- **React (`@pipiu/icons`)**:
  - `<SoundIcon id playId? duration? animated? title? className? ...svgProps />`
  - All 24 named components (`ClickIcon`, `TapIcon`, ..., `MessageIcon`)
- **Zero-React SVG helpers (`@pipiu/icons/svg`)**:
  - `soundIconIds`, `iconTimings`, `defaultSoundDurations`, `getSoundIconDuration(id, audioDurationMs?)`
  - `soundIconSvgs`: frozen map of all 24 standalone SVG strings
  - `renderSoundIconSvg(id, { size?, duration?, animated?, className?, title?, maskIdPrefix? })`
- **Styles (`@pipiu/icons/styles.css`)**:
  - CSS `@keyframes` for all 24 icons, `--pi-dur` support, fallback easing custom properties, and `prefers-reduced-motion: reduce`.

---

## 3. React (`@pipiu/react`)

- **`<PipiuProvider defaults?>`**: Provides a React-scoped `PipiuStore` backed by `useSyncExternalStore`.
- **`usePipiu()`**: Returns `{ configuration, preview, configure, play, playCue, setMutedWithCue, stop, pause, resume }` (requires `PipiuProvider`).
- **`useSound(sound: SoundId | SoundModule, defaultOptions?)`**: Works inside `PipiuProvider` or standalone; returns `{ play, stop, pause, resume, isPlaying, state, playback, lastResult }`.
- **`usePipiuControls()`**: Works inside `PipiuProvider` or standalone; returns `{ muted, volume, spatial, configuration, configure, setMuted, toggleMute, setVolume, setSpatial, stopAll }`.
- **`<SoundButton sound soundOptions? spatialFromPointer? trigger? />`**
- **`<SoundTrigger as?="span"|"div" sound soundOptions? trigger? spatialFromPointer? />`**

---

## 4. Next.js (`@pipiu/next`)

Re-exports all `@pipiu/react` hooks/components plus SSR-safe providers:

- **`<PipiuAppProvider defaults? storageKey? stopOnRouteChange? />`** (from `@pipiu/next/navigation`): App Router provider using `usePathname()`, restoring stored preferences post-hydration and stopping active audio on route changes.
- **`<PipiuNextProvider pathname? storageKey? stopOnRouteChange? defaults? />`**: Pages Router / custom router provider.
- **`createNextSoundHandler(sound, options?, spatialFromEvent?)`**: SSR-safe click/event handler factory.
- **`isServer()` / `isBrowser()`**.

---

## 5. Vue 3 (`@pipiu/vue`)

- **`PipiuPlugin` / `createPipiuPlugin(options?)`**: Installs `PIPIU_KEY` store and registers `SoundButton` / `v-sound`.
- **`useSound(sound, defaultOptions?)`**, **`usePipiuControls()`**, **`usePipiu()`**: Vue 3 composables returning reactive `ComputedRef` state.
- **`<SoundButton />`** & **`vSound` (`v-sound`)** directive (`v-sound="'click'"`, `v-sound="{ id: 'bubble', pitch: 1.2 }"`, `v-sound:pointerenter="'hover'"`).

---

## 6. Nuxt 3 / 4 (`@pipiu/nuxt`)

- **`createPipiuNuxtPlugin(options?)`** & **`@pipiu/nuxt/plugin`**: SSR-safe Nuxt plugin that skips Web Audio and `localStorage` on server renders, hydrates preferences on client mount, and stops active sounds on route navigation.
- **`pipiuNuxtModule`**: Nuxt module entry.
- Re-exports **`useSound`**, **`usePipiuControls`**, **`usePipiu`**, **`SoundButton`**, **`vSound`**, `isServer()`, and `isClient()`.
