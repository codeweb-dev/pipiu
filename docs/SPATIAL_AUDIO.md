# Pipiu Native Spatial Audio

Spatial audio is part of Pipiu’s default sound experience (`configuration.spatial = true` in `@pipiu/core` and 2-channel stereo spatial rendering in `renderSound()` / `exportWav()`).

---

## 1. Acoustic Architecture

Every sound passes through `createSpatialStage()` (`packages/core/src/engine/spatial.ts`), which combines:

1. **Per-sound trajectory (`SpatialProfile`)**: Each of the 24 presets carries a custom 3D motion path, depth bias, and room intimacy factor (`room`: `0..1`, e.g., close tactile clicks/heart around `0.20–0.28` vs airy chimes/sparkles around `0.78–0.88`).
2. **Coordinate blending**: Incoming screen or explicit coordinates `{ x, y, distance, intensity }` blend smoothly with the preset’s trajectory and scale with `intensity` (`0..1`).
3. **Air absorption filter**: Distance-coupled low-pass filter (`16.5 kHz` near down to `1.8 kHz` far) models natural high-frequency rolloff while preserving warmth.
4. **Elevation shelving**: Subtle low-shelf (`320 Hz`) and high-shelf (`1400 Hz`) curves provide vertical height cues along the `y` axis (`-1..1`).
5. **Stereo early reflections**: Duration-neutral, click-free early left/right reflection taps (`320 Hz–2.8 kHz`) scaled by `room` add subtle spatial presence without lengthening cues or sounding reverberant.
6. **Hardware panning with automatic fallbacks**:
   - **Primary (`spatialMode: "hrtf"`, default)**: `PannerNode` with `panningModel = "HRTF"`, `distanceModel = "inverse"`, and `configureListener(ctx)` (cached once per `BaseAudioContext` via a `WeakSet` to avoid redundant listener automation events).
   - **Stereo mode / Fallback 1 (`spatialMode: "stereo"`)**: `StereoPannerNode` when HRTF is bypassed via config/options or when `createPanner` is unavailable or fails.
   - **Fallback 2**: Equal-power stereo `ChannelMergerNode` (`cos`/`sin` gain matrix matching `StereoPannerNode` law).
   - **Fallback 3**: Mono distance-attenuated gain.

Partially initialized branch nodes are disconnected immediately if a browser throws during stage setup, and `compensation` gain nodes are allocated only in branches that use them.

---

## 2. Modes & Coordinate System

| Property    | Range                         | Default  | Meaning                                                                    |
| ----------- | ----------------------------- | -------- | -------------------------------------------------------------------------- |
| `enabled`   | `boolean`                     | `true`   | Set `spatial: false` (or `{ enabled: false }`) to bypass spatialization    |
| `mode`      | `"hrtf" \| "stereo" \| "off"` | `"hrtf"` | Choose HRTF 3D panning, lighter `StereoPannerNode` panning, or full bypass |
| `x`         | `-1` to `1`                   | `0`      | Horizontal position (`-1` = left, `0` = center, `1` = right)               |
| `y`         | `-1` to `1`                   | `0`      | Vertical elevation (`-1` = down, `0` = center, `1` = up)                   |
| `distance`  | `0` to `1`                    | `0.35`   | Perceived depth (`0` = close, `1` = far)                                   |
| `intensity` | `0` to `1`                    | `0.75`   | Spatial effect strength (`0` = dry/centered, `1` = full 3D)                |

### Configuring spatial mode

Set `spatialMode` globally via `configure({ spatialMode })` or per cue via `spatial: { mode }`. Native `"hrtf"` stays the default. Apps that profile overlapping sounds on lower-power mobile devices and measure elevated CPU from HRTF convolution can opt into `"stereo"` (keeping air filtering, elevation shelving, and early reflections) or `"off"` (bypassing all 12 spatial stage nodes per voice) without changing presets.

```ts
import { pipiu } from "@pipiu/core"

// Global opt-in to lighter stereo panning
pipiu.configure({ spatialMode: "stereo" })

// Per-cue override
await pipiu.play("click", { spatial: { mode: "hrtf", x: -0.4 } })
await pipiu.play("click", { spatial: { mode: "off" } })
```

> Measure overlapping cues (`overlap: true`, `maxPolyphony`) on physical mobile hardware (especially iOS Safari and mid-range Android devices) before switching away from `"hrtf"` or changing DSP stages.

---

## 3. Automatic Pointer & Element Positioning

```ts
import { pipiu, spatialFromElement, spatialFromInteraction, spatialFromScreen } from "@pipiu/core"

// 1. From any pointer or keyboard interaction
button.addEventListener("click", (event) => {
  void pipiu.play("click", {
    spatial: spatialFromInteraction(event),
  })
})

// 2. Directly from an element's bounding box (ideal for keyboard/focus triggers)
void pipiu.play("pop", {
  spatial: spatialFromElement(button, { distance: 0.25, intensity: 0.85 }),
})

// 3. Explicit viewport coordinates
void pipiu.play("swipe", {
  spatial: spatialFromScreen({
    clientX: 240,
    clientY: 120,
    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,
  }),
})
```

---

## 4. Offline Stereo WAV Rendering

`renderSound()` and `exportWav()` use the exact same spatial stage inside `OfflineAudioContext`:

- **Default (`spatial` enabled)**: Renders a **2-channel stereo** 16-bit PCM WAV preserving HRTF/stereo spatialization and early reflections.
- **Mono opt-out (`spatial: false`)**: Bypasses the spatial stage and renders a **1-channel mono** 16-bit PCM WAV.

```ts
import { exportWav } from "@pipiu/core"

// Stereo spatial WAV
const stereoWav = await exportWav("bubble", {
  spatial: { x: 0.6, y: 0.2, distance: 0.3, intensity: 0.85 },
})

// Mono dry WAV
const monoWav = await exportWav("bubble", { spatial: false })
```
