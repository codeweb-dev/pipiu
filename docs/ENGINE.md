# Core sound engine

The `@pipiu/core` workspace is dependency-free ESM. The [entry point](../packages/core/src/index.ts) exposes the catalog, playback, offline rendering, WAV encoding and their types. Run `pnpm audio` for [production review](http://127.0.0.1:4174/catalog.html). See [listening instructions](LISTENING.md) and [measurement tables](CATALOG.md).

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

The frozen catalog lists 24 presets in brief order. Numeric parameters are inclusive minimum/maximum pairs. Waveform lists allowed overrides. A missing default waveform preserves the layered recipe. Reading metadata needs no browser or audio setup. `SoundId` is the literal union of production IDs. The eight prior `test-*` values now belong exclusively to [internal diagnostics](../packages/core/src/presets/diagnostics.ts). The package still has one root entry point.

## Listen to diagnostics

Run `pnpm audio` from the repository root and open [Audio diagnostics](http://127.0.0.1:4174/). This builds [the harness](../tools/audio/review.ts) and serves only its directory on loopback. Restart after edits. Stop it with Ctrl+C before running the full browser suite. It is independent of Next, the public export and the silent design prototypes.

1. Start at a comfortable low preview level. Play **Soft sine**, then **Triangle**, **Filtered square** and **Slow attack** at the same level. Compare the edge and the fade.
2. Try **Bubble sweep**, **Harmonic layers** and **Filtered noise**. Change Sound volume or Pitch and press Play. The static graph shows the last played recipe's offline peaks before listening gain. Its text reports peak and frame count.
3. Select **Two notes**. Play, pause before the second note, wait and resume. The cue lasts one second. Replay restarts the last settings from zero. Stop all cancels every voice.
4. Enable overlap, set a limit of two and press Play repeatedly. Watch the active count. Mute during playback, try Play and unmute. Nothing should restart. Setting Preview volume to zero has the same suppression policy.

Record browser, device, output, cue and settings when reporting clicks, abrupt level changes, confusing timing or fatigue. The tests below cannot judge pleasantness.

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

The snippet assumes a button and a text status element. For rapid interactions, render completion only if that handle still owns the indicator. Keep the action itself usable when audio fails. For separate activation, call `await pipiu.initialize()` directly inside a gesture and check for `"ready"`. Play also initializes on demand.

| API                            | Behavior                                                                                                                                                                                            |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `available()`                  | Checks for the standard AudioContext constructor without allocation. Permission and a working device are separate.                                                                                  |
| `initialize()`                 | Resolves to `ready`, `unavailable`, `blocked`, `failed` or `disposed`.                                                                                                                              |
| `configure(patch)`             | Validates and merges a partial Configuration synchronously. No audio activation. Throws on a disposed engine.                                                                                       |
| `configuration`, `activeCount` | Snapshot of settings and number of owned handles, including paused or resuming ones.                                                                                                                |
| `play(id, options?)`           | Validates synchronously. Resolves to `{ status: "started", playback }` once scheduled, or an object with a single status of `muted`, `cancelled`, `unavailable`, `blocked`, `failed` or `disposed`. |
| `stopAll()`                    | Stops owned handles and invalidates pending play requests. No restart on recovery.                                                                                                                  |
| `dispose()`                    | Terminal. Disconnects nodes and closes the owned context. Resolves to `disposed` or `failed` if close fails. Use `createPipiu()` for a fresh independent engine.                                    |

The exported types are `Preset`, `SoundId`, `SoundOptions`, `SpatialOptions`, `SpatialProfile`, `SpatialMode`, `ScreenPoint`, `Configuration`, `Initialization`, `PlayResult`, `Playback`, `PlaybackState` and `Completion`. IDs are inferred from the internal registry.

### Handle and interruption semantics

- Read `state` and `position` (elapsed ms on the audio clock). A live voice is `playing`. Call `pause()` for `paused` or `unavailable` if offline rendering is absent. In the latter case playback continues. `await resume()` returns the resulting state. During first resume the state is `resuming`. Redundant pause or resume returns the current state.
- `stop()` is idempotent. `await replay()` replaces this handle if active and returns a new play result using the original validated snapshot, even after completion. It uses current listening settings.
- `finished` resolves once to the terminal state. Natural completion is `ended`. Other outcomes are `stopped`, `replaced`, `muted`, `interrupted`, `failed` or `disposed`. Cancellation releases ownership immediately. A short fade may still be audible. A pending play invalidated before scheduling can report `cancelled` without creating a handle.
- Use one shared engine for a listening surface. Default `overlap: false` replaces every previous voice, including same-ID requests. Opt in with `configure({ overlap: true, maxPolyphony: 4 })`. At capacity, the oldest handle goes first. Reducing the limit trims immediately. Turning overlap off retains only the newest.
- Never initialize on import, navigation, hydration or render. [Context management](../packages/core/src/engine/context.ts) checks transient activation where exposed before creating or resuming a context. Elsewhere the caller must supply a gesture and the browser enforces policy. The context is reused until closed. Concurrent unlocks share a single attempt. A 1.2 s watchdog bounds a pending browser resume. All audio timing uses Web Audio.
- For `blocked`, offer a fresh Play gesture and check permissions. A suspension or external closure interrupts active voices. The next gesture resumes or creates a replacement. A late unlock cannot play a timed-out request. For `unavailable`, retain visual feedback. For `failed`, browser construction, allocation, scheduling or offline processing failed. Retry a new Play or dispose a broken instance. A disposed instance cannot be reactivated.

## Input contract

[Validation](../packages/core/src/engine/settings.ts) accepts plain objects with supported own enumerable keys. Missing settings inherit defaults. Invalid values are rejected without clamping or coercion. Unknown IDs, nonfinite numbers and out-of-range values throw RangeError. Invalid objects, unsupported keys, booleans of the wrong type and unsupported waveform choices throw TypeError. Explicit undefined fields are invalid. Validate application inputs or catch these programmer errors at the call site.

| Setting                       | Range and default                                                                                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Global volume, muted, overlap | Linear gain 0–1, default 0.4. Both flags are boolean and default false.                                                                           |
| spatial (config)              | Boolean default `true` on the engine. Sets the default spatial behavior when `options.spatial` is omitted.                                        |
| spatial (sound)               | `boolean` or `{ enabled?, x?, y?, distance?, intensity? }`. `x` and `y` span `[-1, 1]`; `distance` and `intensity` span `[0, 1]`. Default active. |
| maxPolyphony                  | Integer 1–8, default 4. Applies with overlap enabled.                                                                                             |
| Sound volume, pitch           | Gain 0–1, multiplier 0.5–2. Preset-specific gain and 1× pitch. Pitch scales oscillator frequency and noise filter cutoffs.                        |
| duration                      | Total 40–1000 ms, including the tail. Defaults vary by preset.                                                                                    |
| waveform                      | Omit to retain each layer's original timbre. Sine or triangle overrides all tonal layers. Pure noise rejects waveform. Square is recipe-only.     |
| attack, decay, release        | Each 0–1000 ms. See [preset defaults](CATALOG.md).                                                                                                |
| sustain                       | Gain 0–1, preset-specific default.                                                                                                                |

Editor step sizes are presentation choices. The engine accepts fractional values within the ranges. Muting or zero global gain fades current voices, clears paused voices and suppresses new plays. Sound volume zero is a valid silent recipe. Use the site's own engine instance and configure its global gain from Preview volume. Never serialize monitor settings into a recipe. Offline rendering bypasses all live gain and mute.

## Recipe and scheduling model

[Definitions](../packages/core/src/engine/definition.ts) separate unique ID, name, description, category, tags, supported settings, numeric bounds, defaults and layers from the mutable playback state. Invalid internal definitions fail registry validation before audio allocation. A definition has 1–8 layers with start and length expressed as fractions of total duration. Each length is at least 0.1, each end is at most 1 and the last end is 1. Combined levels must be 0.001–0.55.

The [scheduler](../packages/core/src/engine/schedule.ts) accepts a BaseAudioContext, destination, start in seconds and validated recipe. It converts ms to seconds once per timing calculation. Pitched layers use 40–4000 Hz control points. Seeded noise requires a low-pass filter. Low-pass cutoffs are 40–8000 Hz and optional high-pass cutoffs 20–8000 Hz, below the low-pass. Effective frequencies must stay below half the context sample rate. AudioParam ramps linearly join 2–32 time/value pairs spanning each note from 0 to 1 with at least 0.001 separation.

ADSR reserves up to 2 ms or a quarter note length at each edge, whichever is shorter. Decay starts with a minimum request of 0.5 ms. Remaining attack, decay and release scale proportionally to fit. Sustain fills spare time. A custom 0–1 amplitude curve takes precedence on that layer, with zero endpoints and nonzero points confined to 5–95% of the note. Open and Send use this for air, Bubble for an upper tone and the harmonic diagnostic for its octave.

Live sources feed filters, envelope gain, a [voice fader and master gain](../packages/core/src/engine/output.ts). Each sounding voice targets an equal share of unity. Changes ramp over 4 ms. The layer budget and mix prevent coherent summing at full level without a compressor. At most eight retiring graphs are retained during fades. The last source's ended event disconnects the graph. Interruption and disposal explicitly clear remaining connections.

[Pause](../packages/core/src/engine/playback.ts) saves the audio-clock offset and retires that voice alone. First resume renders the same mono recipe at the device rate and starts a new buffer source at the saved offset. Later resumes reuse that handle's buffer. A stop during rendering invalidates the result. Browser rendering already underway may finish. Audio-clock precision, render startup and fades mean no promise of sample-perfect splicing.

## Offline rendering and WAV

```ts
import { exportWav, renderSound, validateSoundOptions } from "@pipiu/core"

const options = validateSoundOptions("bubble", { volume: 0.8, pitch: 1.2, duration: 150 })
const signal = await renderSound("bubble", options) // mono AudioBuffer
const file = new Blob([await exportWav("bubble", options)], { type: "audio/wav" })
```

`validateSoundOptions` checks inputs synchronously and returns canonical overrides relative to the preset. `renderSound` and `exportWav` return promises and use 44,100 Hz by default. Pass 48,000 Hz as their third argument for that rate. They reject invalid settings, unsupported sample rates and browser rendering failures. The [offline scheduler](../packages/core/src/engine/schedule.ts) rounds duration to the nearest frame, seeds noise and uses the same recipe as live playback. Small sample differences are possible across browser implementations.

`encodeWav(buffer)` takes a mono or stereo buffer at either supported rate and returns an `ArrayBuffer` with a little-endian RIFF/WAVE header and signed 16-bit PCM. Encode a buffer you already rendered to avoid rendering twice. Sound volume changes those samples. Listening volume, mute and playback state have no effect on either offline function. Importing the module works in Node. Rendering requires browser support for `OfflineAudioContext`.

## Spatial audio

`@pipiu/core` enables native spatial audio by default via [spatial.ts](../packages/core/src/engine/spatial.ts). Each of the 24 presets pairs exponential pitch modulation and convex envelope shaping in [schedule.ts](../packages/core/src/engine/schedule.ts) with a tailored 3D trajectory and depth bias while preserving its original identity.

- **HRTF, elevation & reflections** — Live and offline schedules prefer `PannerNode` with `panningModel = "HRTF"` and inverse distance attenuation, paired with distance-coupled air absorption, psychoacoustic vertical elevation shelving, and duration-neutral zero-click stereo early reflections. When `PannerNode` is unavailable or throws, the stage falls back to `StereoPannerNode` (and to a `ChannelMergerNode` equal-power stereo matrix or mono distance gain if needed).
- **Screen coordinates** — Call `spatialFromScreen({ clientX, clientY })` to map pointer or element coordinates to `{ x, y, distance }` options for `pipiu.play()`.
- **Stereo offline export** — `renderSound()` and `exportWav()` render a 2-channel stereo `AudioBuffer` and encode a stereo 16-bit PCM WAV by default (pass `spatial: false` to render mono).

## Production verification · 2026-12-14

All 37 unit checks and 39 desktop browser checks passed locally. The production checks add signal, playback, transport, review, storage and error handling coverage. [Measurements and caveats](CATALOG.md) include frame rounding, peak, RMS, DC, edges, frequency and parameter stress. Approval remains with the owner.

### Core build sizes in bytes

| Artifact          | Phase 6 diagnostics | Phase 7 production | Increase |
| ----------------- | ------------------: | -----------------: | -------: |
| ESM               |              19,662 |             31,615 |   11,953 |
| Minified ESM      |              10,445 |             16,109 |    5,664 |
| Gzip              |               4,514 |              7,043 |    2,529 |
| Brotli            |               4,096 |              6,081 |    1,985 |
| Type declarations |               2,564 |              3,858 |    1,294 |

The baseline below used the same toolchain. Measure the normal `pnpm build` outputs in `packages/core/dist`, then run `pnpm --filter @pipiu/core exec tsup src/index.ts --platform neutral --format esm --minify --out-dir .cache/min`. Compress just the minified JS using Node zlib gzip at level 9 and Brotli defaults. No samples, diagnostic fixtures, review tools, React, website or maps enter these production sizes.

## Phase 6 verification · 2026-12-14

- All 12 Vitest tests passed, including the existing import and token checks. The new tests exercise invalid input, note timing, envelopes, interrupted initialization, gain ramps, 100 triggers, replacement, cancellation and cleanup.
- All 27 Playwright tests passed in Chromium 160, Firefox 162 and WebKit 27.2 on macOS. [Audio tests](../tests/audio.spec.ts) use actual contexts, an analyser and native connections. They cover keyboard activation, 80 rapid requests limited to eight voices, 25 replays, pausing, saved position, pending resume cancellation, suspension, closure, recovery, mute, volume and cleanup. Only failure injection substitutes unavailable or throwing constructors. The other 12 checks cover the static website.
- At 44,100 Hz the eight default recipes gave finite, non-silent peaks of about 0.0936–0.2796 with endpoint magnitudes below 0.0001. The 40 ms stress variants produced 1,764 frames each with peaks ≤0.4001 and endpoint magnitudes below 0.0042. No tested signal clipped. Zero gain rendered exact silence. Zero crossings confirmed 440 Hz and 660 Hz at 1.5× pitch. Two 48 kHz noise renders matched within each browser. Firefox's triangle peaked at 0.2769 versus 0.2747 in the other engines.
- The normal core build produced 19,662 bytes of ESM and 2,564 bytes of declarations. Repeating the same tsup build with `--minify` into a temporary directory yielded 10,445 JS bytes, 4,514 with Node gzip level 9 and 4,096 with Brotli defaults. This includes the eight diagnostics. No framework, harness, source maps or future catalog is counted. A separate strict NodeNext consumer resolved the declarations and rejected a missing ID.
- These are local technical checks. Device latency, speaker output, mobile interruptions, assistive technology and listening quality require human review. No claim of identical output across engines or physical devices.

## React adapter

`@pipiu/react` is a private React 19 peer package. Add one `PipiuProvider` for a preview surface and call `usePipiu()` from a descendant. The provider owns one engine while mounted. Import, server rendering, render and hydration remain silent. Configuration is safe before a gesture.

```tsx
import { PipiuProvider, usePipiu } from "@pipiu/react"

function Bubble() {
  const { play, preview } = usePipiu()
  return (
    <button onClick={() => void play("bubble")}>
      {preview?.state === "playing" ? "Replay Bubble" : "Play Bubble"}
    </button>
  )
}

export function App() {
  return (
    <PipiuProvider>
      <Bubble />
    </PipiuProvider>
  )
}
```

| Hook field           | Contract                                                                                                                                                                                               |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `play(id, options?)` | Call directly from a gesture. Resolves to the core `PlayResult`. Replaces the previous preview, including a pending start. Invalid arguments reject. The result's handle exposes the engine transport. |
| `preview`            | The current or latest `{ id, request, state }`. State includes starting, playing, the playback outcome and the terminal completion reason. An obsolete promise cannot update this snapshot.            |
| `configuration`      | Current configuration snapshot. Default volume is 0.4 and mute is off.                                                                                                                                 |
| `configure(patch)`   | Set preview mute and listening gain. A muted or zero-gain preview settles immediately. Unmuting remains silent.                                                                                        |
| `stop()`             | Clears the current preview and cancels pending playback. The engine can be reused after this call.                                                                                                     |

The adapter is single-preview transport. The core factory remains available to consumers who need independent engines or deliberate polyphony. Provider cleanup stops voices and disposes its context. Strict Mode effect cleanup can reconnect the store with its existing configuration and a fresh, silent engine. The website owns local preference persistence. Its `pause()` and `resume()` methods operate on the current preview handle. Active preview state exposes the audio clock via `preview.clock?.position` in milliseconds.

### Static waveform generation

After `pnpm build:packages`, run `pnpm waveforms` to execute the pure-Node deterministic 44.1 kHz stereo spatial renderer in [the waveform script](../apps/web/scripts/waveforms.ts), which mirrors [the shared scheduler](../packages/core/src/engine/schedule.ts) and [spatial stage](../packages/core/src/engine/spatial.ts). It computes the maximum absolute sample across both channels in 80 bins, merges adjacent bins into 40, normalizes per sound, and rounds to integer percentages. The [cache](../apps/web/lib/waveforms.json) stores only display peaks and absolute peak scale by stable sound ID. Duration and recipe gain still come from the core catalog.

The SVG draws these peaks with an optional decorative playhead. Web Audio completion clears the playing state. A missing cache entry displays “Waveform unavailable” and leaves preview available. Generation errors fail before the cache is written. The browser needs no offline renderer for a default waveform. The cache also records each default’s absolute peak so Playground can show defaults and edits on the same amplitude scale. Edited plots come from the browser’s silent offline renderer.
