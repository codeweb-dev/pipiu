# Core sound engine

`@pipiu/core` is a zero-dependency ESM package. The [entry point](../packages/core/src/index.ts) exposes the 24-sound catalog, playback runtime, spatial audio helpers, DOM helpers, offline rendering, WAV encoding, and TypeScript types. See [docs/CATALOG.md](CATALOG.md) for all 24 sound recipes and [docs/API_REFERENCE.md](API_REFERENCE.md) for the complete export reference.

## Discover presets

```ts
import { catalog, type Preset, type SoundId } from "@pipiu/core"

const ids: SoundId[] = catalog.map((sound) => sound.id)
const bubble: Preset | undefined = catalog.find((sound) => sound.id === "bubble")
if (bubble) {
  const { name, category, description, tags, defaults, parameters } = bubble
  console.log(name, category, description, tags, defaults.duration)
  console.log(parameters.pitch, parameters.waveform)
}
```

The frozen catalog lists all 24 presets across 6 categories. Numeric parameters are inclusive minimum/maximum pairs. Waveform lists allowed overrides (`"sine"` or `"triangle"`). Omitting a waveform override preserves the layered recipe. Reading metadata requires no browser or audio setup, and `SoundId` is the literal union of all 24 IDs.

## Call from an event handler

```ts
import { pipiu } from "@pipiu/core"

pipiu.configure({ volume: 0.4, muted: false, maxPolyphony: 4 })

button.addEventListener("click", async () => {
  const result = await pipiu.play("bubble", { volume: 0.35, pitch: 1.2, duration: 150 })
  if (result.status !== "started") {
    statusLine.textContent = result.status
    return
  }
  const { playback } = result
  statusLine.textContent = playback.state
  statusLine.textContent = await playback.finished
})
```

For rapid interactions, update completion UI only if the active handle still owns the indicator. Keep every action usable when audio is muted or unavailable. For explicit activation, call `await pipiu.initialize()` inside a user gesture and check for `"ready"`. `play()` also initializes lazily on demand.

| API                            | Behavior                                                                                                                                                                                             |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `available()`                  | Checks for `AudioContext` or `webkitAudioContext` without allocation. Permission and a working device are separate.                                                                                  |
| `initialize()`                 | Resolves to `ready`, `unavailable`, `blocked`, `failed`, or `disposed`.                                                                                                                              |
| `configure(patch)`             | Validates and merges a partial `Configuration` synchronously. No audio activation. Throws on a disposed engine.                                                                                      |
| `configuration`, `activeCount` | Snapshot of settings and count of owned handles, including paused or resuming voices.                                                                                                                |
| `play(id, options?)`           | Validates synchronously. Resolves to `{ status: "started", playback }` once scheduled, or an object with a single status of `muted`, `cancelled`, `unavailable`, `blocked`, `failed`, or `disposed`. |
| `stopAll()`                    | Stops owned handles and invalidates pending play requests. No restart on recovery.                                                                                                                   |
| `dispose()`                    | Terminal. Disconnects nodes and closes the owned context. Resolves to `disposed` or `failed`. Use `createPipiu()` for an independent engine.                                                         |

### Handle and interruption semantics

- Read `state` and `position` (elapsed ms on the audio clock). A live voice is `playing`. Call `pause()` for `paused` or `unavailable` if `OfflineAudioContext` is absent (in which case playback continues). `await resume()` returns the resulting state, reporting `resuming` during first-resume offline rendering.
- `stop()` is idempotent. `await replay()` replaces the handle if active and returns a new play result using the original validated snapshot and current listening settings.
- `finished` resolves once to the terminal state: `ended`, `stopped`, `replaced`, `muted`, `interrupted`, `failed`, or `disposed`. Cancellation releases ownership immediately with a short fade to prevent clicks.
- Default `overlap: false` replaces every previous voice. Opt in with `configure({ overlap: true, maxPolyphony: 4 })`. At capacity, the oldest handle is replaced first. Reducing `maxPolyphony` trims excess voices immediately.
- Never initialize on import, navigation, hydration, or render. [Context management](../packages/core/src/engine/context.ts) guards cold creation with `navigator.userActivation.isActive` when available, falls back cleanly on legacy `webkitAudioContext` option errors, reuses one context until closed, deduplicates concurrent unlocks with a shared promise (re-invoking `resume()` if a non-gesture stall is upgraded by a trusted gesture), attaches lazy `visibilitychange` / `pagehide` / `pageshow` recovery listeners while a context exists, handles `"interrupted"` and `"closed"` states by interrupting active and pending cues, settles pending unlocks immediately on `detach()` / `dispose()` / `pagehide`, attaches rejection handlers to prevent unhandled rejections, and bounds pending browser resume with a 1.2 s watchdog.

## Input contract

[Validation](../packages/core/src/engine/settings.ts) accepts plain objects with supported own enumerable keys. Missing settings inherit preset defaults. Invalid values throw synchronously without clamping or coercion (`RangeError` for unknown IDs, nonfinite numbers, or out-of-range values; `TypeError` for invalid objects, unsupported keys, wrong types, or explicit `undefined` fields).

| Setting                       | Range and default                                                                                                                                                      |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Global volume, muted, overlap | Linear gain `0-1` (default `0.4`). `muted` and `overlap` are booleans defaulting to `false`.                                                                           |
| `spatial` (config)            | Boolean defaulting to `true`. Sets default spatial behavior when `options.spatial` is omitted.                                                                         |
| `spatialMode` (config)        | `"hrtf" \| "stereo" \| "off"`, defaulting to `"hrtf"`. Optional in TypeScript `Configuration` literals for backward compatibility.                                     |
| `spatial` (sound)             | `boolean` or `{ enabled?, mode?, x?, y?, distance?, intensity? }`. `x` and `y` span `[-1, 1]`; `distance` and `intensity` span `[0, 1]`. Default active with `"hrtf"`. |
| `maxPolyphony`                | Integer `1-8`, default `4`. Applies when `overlap: true`.                                                                                                              |
| Sound volume, pitch           | Gain `0-1`, pitch multiplier `0.5-2` (default `1`). Pitch scales oscillator frequencies and noise filter cutoffs.                                                      |
| `duration`                    | Total `40-1000` ms, including tail. Defaults vary by preset.                                                                                                           |
| `waveform`                    | Omit to retain each layer's original timbre. `"sine"` or `"triangle"` overrides tonal layers. Pure noise rejects waveform overrides.                                   |
| `attack`, `decay`, `release`  | Each `0-1000` ms. See [preset defaults](CATALOG.md).                                                                                                                   |
| `sustain`                     | Gain `0-1`, preset-specific default.                                                                                                                                   |
| `delay`                       | Delay before scheduling, `0-5000` ms (default `0`).                                                                                                                    |

Muting or setting global gain to `0` fades active voices, clears paused voices, and suppresses new plays. Sound volume `0` is a valid silent recipe. Offline rendering bypasses live listening gain and mute.

## Recipe and scheduling model

[Definitions](../packages/core/src/engine/definition.ts) separate immutable preset metadata, defaults, spatial profiles, and synthesis layers from playback state. Each definition validates at registry creation time (`1-8` layers, fractional `start` and `length`, bounded combined gain).

The [scheduler](../packages/core/src/engine/schedule.ts) accepts any `BaseAudioContext`, destination node, start time in seconds, and validated recipe:

- Supports `sine`, `triangle`, `square`, and seeded deterministic `noise` (`white`, `pink`, `brown`) with decorrelated per-layer seeds.
- Supports low-pass, high-pass, and band-pass (`q`) filters, including dynamic time-varying filter curves (`FilterValue = number | Curve`) and exponential pitch curves.
- ADSR reserves up to `2 ms` or a quarter note length at each edge (whichever is shorter) and scales remaining segments proportionally to prevent clicks. Layers may also specify a custom `0-1` amplitude curve.
- Live sources feed filters, envelope gain, spatial stage, a [voice fader, and master gain](../packages/core/src/engine/output.ts) with `4 ms` clamped gain ramps, idempotent release, safe `source.stop()` guards, master gain `0` when muted, and automatic node disconnection on `ended`, interruption, or disposal.
- [Pause](../packages/core/src/engine/playback.ts) records the audio-clock offset and retires the live voice; first resume renders the same recipe offline and starts a buffer source at the saved offset.

## Offline rendering and WAV

```ts
import { exportWav, renderSound, validateSoundOptions } from "@pipiu/core"

const options = validateSoundOptions("bubble", { volume: 0.8, pitch: 1.2, duration: 150 })
const signal = await renderSound("bubble", options) // 2-channel stereo AudioBuffer by default
const file = new Blob([await exportWav("bubble", options)], { type: "audio/wav" })
```

`validateSoundOptions` checks inputs synchronously and returns canonical overrides relative to the preset. `renderSound` and `exportWav` default to `44100` Hz and also support `48000` Hz as their third argument. Both share [schedule.ts](../packages/core/src/engine/schedule.ts) and [spatial.ts](../packages/core/src/engine/spatial.ts) with live playback.

`encodeWav(buffer)` encodes a mono or stereo `AudioBuffer` at `44100` or `48000` Hz into a little-endian RIFF/WAVE signed 16-bit PCM `ArrayBuffer`. Listening volume, mute, and live playback state do not affect offline output.

## Spatial audio

`@pipiu/core` enables native spatial audio by default via [spatial.ts](../packages/core/src/engine/spatial.ts). See [docs/SPATIAL_AUDIO.md](SPATIAL_AUDIO.md) for the full coordinate system, HRTF and fallback pipeline, early stereo reflections, and screen/element positioning helpers (`spatialFromScreen`, `spatialFromElement`, `spatialFromInteraction`).

## React adapter

`@pipiu/react` is a published React 18/19 package (`0.1.0`) providing `PipiuProvider`, `usePipiu`, `useSound`, `usePipiuControls`, `SoundButton`, and `SoundTrigger`. Mount one `PipiuProvider` for a listening surface; imports, server rendering, and hydration stay silent until an explicit user gesture triggers playback.

```tsx
import { PipiuProvider, useSound } from "@pipiu/react"

function BubbleButton() {
  const { play, isPlaying } = useSound("bubble")
  return (
    <button type="button" onClick={(event) => void play(undefined, event.nativeEvent)}>
      {isPlaying ? "Playing Bubble" : "Play Bubble"}
    </button>
  )
}

export function App() {
  return (
    <PipiuProvider>
      <BubbleButton />
    </PipiuProvider>
  )
}
```

## Static waveform generation

After `pnpm build:packages`, run `pnpm waveforms` to execute the pure-Node deterministic 44.1 kHz stereo spatial renderer in [`apps/web/scripts/waveforms.ts`](../apps/web/scripts/waveforms.ts). It computes maximum absolute samples across both channels in 80 bins, merges adjacent bins into 40, normalizes per sound, and writes [`apps/web/lib/waveforms.json`](../apps/web/lib/waveforms.json) with display peaks and peak scales so default waveforms render without activating Web Audio.
