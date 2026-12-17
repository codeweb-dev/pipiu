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
   - **Primary**: `PannerNode` with `panningModel = "HRTF"`, `distanceModel = "inverse"`, and `configureListener(ctx)`.
   - **Fallback 1**: `StereoPannerNode` if `createPanner` is unavailable or fails.
   - **Fallback 2**: Equal-power stereo `ChannelMergerNode` (`cos`/`sin` gain matrix).
   - **Fallback 3**: Mono distance-attenuated gain.

---

## 2. Coordinate System

| Property    | Range       | Default | Meaning                                                                 |
| ----------- | ----------- | ------- | ----------------------------------------------------------------------- |
| `x`         | `-1` to `1` | `0`     | Horizontal position (`-1` = left, `0` = center, `1` = right)            |
| `y`         | `-1` to `1` | `0`     | Vertical elevation (`-1` = down, `0` = center, `1` = up)                |
| `distance`  | `0` to `1`  | `0.35`  | Perceived depth (`0` = close, `1` = far)                                |
| `intensity` | `0` to `1`  | `0.75`  | Spatial effect strength (`0` = dry/centered, `1` = full 3D)             |
| `enabled`   | `boolean`   | `true`  | Set `spatial: false` (or `{ enabled: false }`) to bypass spatialization |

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
