# Pipiu: Public AI Coding Agent Integration Guide

> **Product:** Pipiu ("Little sounds. Big feelings.")  
> **Repository:** https://github.com/codeweb-dev/pipiu  
> **Community:** https://github.com/codeweb-dev/pipiu/discussions  
> **Sponsors:** https://github.com/sponsors/codeweb-dev  
> **Creator:** Allen Labrague (https://www.madebyallen.fun/, X: https://x.com/a11endev)  
> **Status:** Version `0.1.1` prepared across all five public npm packages (`@pipiu/core`, `@pipiu/react`, `@pipiu/next`, `@pipiu/vue`, `@pipiu/nuxt`; `0.1.0` currently published on npm); website, `@pipiu/ui`, and internal animated icons remain private

This guide is for external developers and AI coding agents integrating **Pipiu** into another project. (Internal repository contributors should follow the separate root `AGENTS.md`.)

---

## 1. Product Boundaries & Integration Principles

1. **UI Sound Library Only (Not an Icon Library):** Pipiu provides procedural UI sounds and Web Audio adapters. Preserve the host project's existing UI, typography, layout, and icon library (or native controls). Never copy Pipiu's brand assets or the 24 internal website animated icons.
2. **Meaningful Interaction Mapping:** Add sounds only to intentional user actions and clear outcomes (button clicks, toggles, selections, modal open/close, async `success`/`error` completions). Keep continuous scrolling, streaming tokens, background timers, and passive renders silent.
3. **Native Spatial Audio by Default:** Spatialization is enabled natively (`spatial: true`, `spatialMode: "hrtf"`). Pass `spatialFromInteraction(event)` (or `spatialFromScreen` / `spatialFromElement`) so cues pan naturally from the interacted control. Configure `spatialMode: "stereo"` (lighter `StereoPannerNode` panning) or `spatialMode: "off"` (bypass spatial stage) globally via `configure({ spatialMode })` or per cue via `spatial: { mode }`, or pass `spatial: false` to opt out.
4. **SSR, Autoplay & Accessibility:**
   - Never initialize `AudioContext` or read `window`, `document`, or `localStorage` on module import, SSR, or initial render.
   - Call `play()` directly inside active user gesture handlers (`click`, `keydown`, `pointerdown` / `touchend`). `play()` never throws on autoplay blocks and avoids unhandled promise rejections; inspect `result.status`.
   - Use the default shared `pipiu` runtime (and `@pipiu/core/sounds/<id>`, `playSound`, `attachSound`, `bindSounds`) so default playback reuses one `AudioContext`. Reserve `createPipiu()` and `createSoundPlayer()` for intentionally isolated engines, and call `stopAll()` (not `dispose()`) on route changes.
   - Concurrent `play()` or `initialize()` calls share a single pending unlock promise guarded by a `1200 ms` watchdog. If a non-gesture attempt stalls, a subsequent trusted user gesture re-invokes `resume()` while sharing that promise.
   - `suspended`, `"interrupted"` (Safari / iOS Safari), and `"closed"` states stop active and pending cues immediately so sounds never fire late on resume. When returning to a visible tab or restoring from bfcache, Pipiu attempts silent best-effort recovery only if the context has previously run and is unmuted, without blocking the next user gesture.
   - Always pair sound cues with visible UI feedback and provide a persistent mute / Sound on/off control. While muted (`muted: true` or `volume === 0`), Pipiu skips `AudioContext` creation and processing.
   - Browser limits: iOS Safari honors the hardware silent switch for standard Web Audio and may interrupt contexts during phone calls, Siri, or backgrounding; offline WAV export and `pause()`/`resume()` require `OfflineAudioContext`. Profile overlapping cues on real mobile devices before switching away from default `"hrtf"`.
   - Respect `prefers-reduced-motion` and keep `getAudioSupport()` checks before exposing `OfflineAudioContext` features like WAV export.
5. **Chaining & Combining Sounds (Live Playback):** Combine action and outcome cues (for example, `send` followed by `success` or `error`) directly in `0.1.1`:
   - **Async UI flow:** Play the first cue inside the click handler (which unlocks `AudioContext`), capture `spatialFromInteraction(event)`, then play the outcome cue once async work settles.
   - **Back-to-back sequence:** Check `first.status === "started" && (await first.playback.finished) === "ended"` before playing the second cue (works under default `overlap: false`).
   - **Fixed-timing schedule:** Pass `delay` (`0` to `5000` ms) with `overlap: true` (for example on a dedicated `createPipiu({ overlap: true })` engine) so the delayed cue does not replace the first.
   - **WAV export note:** Combining applies to live playback only; `renderSound()` and `exportWav()` render one cue per call in `0.1.1`.

---

## 2. Public Sound Packages (`0.1.1`) & Installation

All five public sound packages below target version `0.1.1` on npm under the MIT License (`0.1.0` currently published):

| Package        | Version | npm                                        | Purpose & Peer Dependencies                                                                                                                                                       |
| -------------- | ------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@pipiu/core`  | `0.1.1` | https://www.npmjs.com/package/@pipiu/core  | Zero-dependency core engine, 24 sounds, spatializer, `@pipiu/core/sounds/<id>`, DOM helpers, WAV export, browser bundles (Peers: None)                                            |
| `@pipiu/react` | `0.1.1` | https://www.npmjs.com/package/@pipiu/react | React hooks, provider & components (Peers: `@pipiu/core@^0.1.1`, `react@^18.0.0 \|\| ^19.0.0`)                                                                                    |
| `@pipiu/next`  | `0.1.1` | https://www.npmjs.com/package/@pipiu/next  | SSR-safe Next.js App Router & Pages Router providers (Depends on `@pipiu/react@^0.1.1`; Peers: `@pipiu/core@^0.1.1`, `react@^18.0.0 \|\| ^19.0.0`, optional `next@>=14.0.0`)      |
| `@pipiu/vue`   | `0.1.1` | https://www.npmjs.com/package/@pipiu/vue   | Vue 3 plugin, composables, `v-sound` directive, `SoundButton` (Peers: `@pipiu/core@^0.1.1`, `vue@^3.3.0`)                                                                         |
| `@pipiu/nuxt`  | `0.1.1` | https://www.npmjs.com/package/@pipiu/nuxt  | SSR-safe Nuxt 3/4 plugin (`createPipiuNuxtPlugin`, `@pipiu/nuxt/plugin`), composables & directive (Peers: `@pipiu/core@^0.1.1`, `vue@^3.3.0`, optional `nuxt@^3.0.0 \|\| ^4.0.0`) |

### Package installation commands

- **JavaScript / TypeScript:**
  - npm: `npm install @pipiu/core`
  - pnpm: `pnpm add @pipiu/core`
  - yarn: `yarn add @pipiu/core`
  - bun: `bun add @pipiu/core`
- **React:**
  - npm: `npm install @pipiu/core @pipiu/react`
  - pnpm: `pnpm add @pipiu/core @pipiu/react`
  - yarn: `yarn add @pipiu/core @pipiu/react`
  - bun: `bun add @pipiu/core @pipiu/react`
- **Next.js:**
  - npm: `npm install @pipiu/core @pipiu/next`
  - pnpm: `pnpm add @pipiu/core @pipiu/next`
  - yarn: `yarn add @pipiu/core @pipiu/next`
  - bun: `bun add @pipiu/core @pipiu/next`
- **Vue 3:**
  - npm: `npm install @pipiu/core @pipiu/vue`
  - pnpm: `pnpm add @pipiu/core @pipiu/vue`
  - yarn: `yarn add @pipiu/core @pipiu/vue`
  - bun: `bun add @pipiu/core @pipiu/vue`
- **Nuxt 3 / 4:**
  - npm: `npm install @pipiu/core @pipiu/nuxt`
  - pnpm: `pnpm add @pipiu/core @pipiu/nuxt`
  - yarn: `yarn add @pipiu/core @pipiu/nuxt`
  - bun: `bun add @pipiu/core @pipiu/nuxt`

### Browser bundles (no build step / verified CDN URLs)

`@pipiu/core@0.1.1` ships two standalone, zero-dependency minified browser bundles in `dist/browser/`, served directly from jsDelivr and unpkg:

- **Native ES module (`<script type="module">`):**
  - `https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.1/dist/browser/pipiu.mjs`
  - `https://unpkg.com/@pipiu/core@0.1.1/dist/browser/pipiu.mjs`
- **Global IIFE (`window.Pipiu`, `<script>`, also the default package entry on jsDelivr & unpkg):**
  - `https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.1/dist/browser/pipiu.global.js`
  - `https://unpkg.com/@pipiu/core@0.1.1/dist/browser/pipiu.global.js`

```html
<button data-pipiu-sound="pop">Pop</button>
<script type="module">
  import { bindSounds } from "https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.1/dist/browser/pipiu.mjs"
  bindSounds(document)
</script>
```

---

## 3. All 24 Procedural Sounds (`SoundId`)

| ID             | Name         | Category      | Default Duration | Description                                  | Spatial Profile    |
| -------------- | ------------ | ------------- | ---------------- | -------------------------------------------- | ------------------ |
| `click`        | Click        | Interaction   | 55 ms            | A soft, crisp mechanical switch click        | Close switch       |
| `tap`          | Tap          | Interaction   | 75 ms            | A soft, cushioned silicone tap               | Soft touch         |
| `hover`        | Hover        | Interaction   | 42 ms            | A delicate, barely audible tactile tick      | Intimate tick      |
| `pop`          | Pop          | Interaction   | 105 ms           | A rounded, buoyant bubble pop                | Buoyant pop        |
| `success`      | Success      | Feedback      | 270 ms           | A warm, harmonious two-note confirmation     | Warm bloom         |
| `error`        | Error        | Feedback      | 195 ms           | A soft, muted double wood knock              | Muted knock        |
| `warning`      | Warning      | Feedback      | 220 ms           | A gentle, hollow two-beat pulse              | Rhythmic sway      |
| `complete`     | Complete     | Feedback      | 350 ms           | A three-note sequence with a clean finish    | Resolving arc      |
| `open`         | Open         | Navigation    | 165 ms           | A smooth, airy unfolding rise                | Airy unfold        |
| `close`        | Close        | Navigation    | 140 ms           | A soft, cushioned closing glide              | Cushioned tuck     |
| `back`         | Back         | Navigation    | 130 ms           | A subtle reverse pull and soft settle        | Reverse glide      |
| `swipe`        | Swipe        | Navigation    | 155 ms           | A silky, directional air sweep               | Silky sweep        |
| `toggle-on`    | Toggle On    | Controls      | 95 ms            | A crisp, springy mechanical snap on          | Rightward snap     |
| `toggle-off`   | Toggle Off   | Controls      | 90 ms            | A soft, cushioned mechanical release off     | Leftward release   |
| `select`       | Select       | Controls      | 82 ms            | A delicate, crystalline selection tick       | Precision tick     |
| `deselect`     | Deselect     | Controls      | 75 ms            | A gentle, soft release tick                  | Gentle release     |
| `sparkle`      | Sparkle      | Delight       | 320 ms           | Soft, shimmering glass particles in sequence | Glass shimmer      |
| `bubble`       | Bubble       | Delight       | 145 ms           | A natural, rounded water droplet             | Droplet ripple     |
| `heart`        | Heart        | Delight       | 260 ms           | A warm, gentle double heartbeat              | Intimate pulse     |
| `achievement`  | Achievement  | Delight       | 470 ms           | A rich, uplifting harmonic progression       | Uplifting bloom    |
| `notification` | Notification | Communication | 285 ms           | A delicate, resonant glass chime             | Floating chime     |
| `send`         | Send         | Communication | 165 ms           | A smooth, lightweight rising glide           | Lightweight launch |
| `receive`      | Receive      | Communication | 185 ms           | A soft, cushioned incoming landing           | Cushioned arrival  |
| `message`      | Message      | Communication | 225 ms           | A playful, warm double bubble pop            | Playful bounce     |

---

## 4. Public API Reference & Default Configuration

### Default Engine Configuration

```ts
{
  volume: 0.4,
  muted: false,
  maxPolyphony: 4,
  overlap: false,
  spatial: true,
  spatialMode: "hrtf",
}
```

### Core Exports (`@pipiu/core` & `@pipiu/core/sounds/<id>`)

- **Engines & Catalog:** `pipiu`, `createPipiu`, `createSoundPlayer`, `catalog`, `getSound`
- **Global Controls:** `configurePipiu`, `setMuted`, `toggleMute`, `setVolume`, `setSpatial`, `stopAllSounds`, `subscribePipiu`
- **Spatial & DOM Helpers:** `spatialBounds`, `spatialDefaults`, `spatialFromScreen`, `spatialFromElement`, `spatialFromInteraction`, `attachSound`, `bindSounds`
- **Single-Sound & Support Helpers:** `playSound`, `available`, `getAudioSupport`
- **Offline Rendering & WAV Export:** `validateSoundOptions`, `renderSound`, `exportWav`, `encodeWav`

### Framework Adapter Exports

- **`@pipiu/react`:** `PipiuProvider`, `usePipiu`, `useSound`, `usePipiuControls`, `SoundButton`, `SoundTrigger`
- **`@pipiu/next`:** `PipiuAppProvider` (`@pipiu/next/navigation`), `PipiuNextProvider`, `createNextSoundHandler`, `isServer`, `isBrowser`, plus React re-exports
- **`@pipiu/vue`:** `PipiuPlugin`, `createPipiuPlugin`, `useSound`, `usePipiuControls`, `usePipiu`, `SoundButton`, `vSound`
- **`@pipiu/nuxt`:** `createPipiuNuxtPlugin`, `@pipiu/nuxt/plugin`, `useSound`, `usePipiuControls`, `usePipiu`, `SoundButton`, `vSound`, `isServer`, `isClient`, `pipiuNuxtModule` (metadata/helper; in `v0.1.1`, register Pipiu via Nuxt `plugins`, not `modules`)

---

## 5. Raw Markdown Documentation Pages (`/docs/<id>.md`)

Every documentation page is also served as clean, raw Markdown:

- **Getting Started:** `/docs/introduction.md`, `/docs/installation.md`, `/docs/quick-start.md`, `/docs/ai-integration.md`
- **Frameworks:** `/docs/react.md`, `/docs/nextjs.md`, `/docs/vue.md`, `/docs/nuxt.md`, `/docs/javascript.md`, `/docs/typescript.md`, `/docs/no-build-step.md`
- **Audio:** `/docs/sound-library.md`, `/docs/playback.md`, `/docs/spatial-audio.md`, `/docs/customization.md`, `/docs/global-preferences.md`, `/docs/wav-export.md`
- **Guides:** `/docs/examples.md`
- **Reference:** `/docs/api-reference.md`, `/docs/typescript-types.md`, `/docs/browser-compatibility.md`, `/docs/troubleshooting.md`
- **Project:** `/docs/license.md`, `/docs/contributing.md`, `/docs/changelog.md`, `/docs/github.md`
- **AI Summaries:** `/llms.txt` and `/llms-full.txt`
