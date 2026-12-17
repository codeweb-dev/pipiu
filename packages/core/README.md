# @pipiu/core

**Little sounds. Big feelings.**

`@pipiu/core` is a zero-dependency, framework-independent UI sound library with **24 procedurally synthesized cues**, **native Web Audio spatial audio** (HRTF with automatic stereo fallback), tree-shakeable sound modules, DOM event helpers, and offline **16-bit PCM WAV export**—created by [Allen Labrague](https://www.madebyallen.fun/).

> Pipiu provides UI sounds, not icons. Pair Pipiu sounds with any icon library, button, or custom UI component.

## Installation

```sh
npm install @pipiu/core
```

```sh
pnpm add @pipiu/core
```

```sh
yarn add @pipiu/core
```

```sh
bun add @pipiu/core
```

## Features

- **24 procedural UI sounds** across Interaction, Feedback, Navigation, Controls, Delight, and Communication—synthesized mathematically with zero external audio files.
- **Native spatial audio** enabled by default with HRTF `PannerNode`, distance air filtering, and automatic `StereoPannerNode` / equal-power matrix fallbacks.
- **Tree-shakeable imports** via `@pipiu/core/sounds/<id>` so bundlers keep only the sounds you import.
- **SSR-safe by construction**: importing `@pipiu/core` or any sound module never accesses `window`, `document`, or `AudioContext`.
- **Playback customization**: adjust `pitch`, `duration`, `volume`, `delay`, `waveform`, `attack`, `decay`, `sustain`, `release`, and `spatial` per call.
- **Browser & CDN-ready bundles**: ships minified `dist/browser/pipiu.mjs` (ES module) and `dist/browser/pipiu.global.js` (`window.Pipiu` IIFE, configured as `unpkg` and `jsdelivr` default entry).

## Quick start

```ts
import { pipiu, spatialFromInteraction } from "@pipiu/core"

const button = document.querySelector("#save-button")
button?.addEventListener("click", (event) => {
  void pipiu.play("success", {
    spatial: spatialFromInteraction(event),
  })
})
```

## Individual sound imports (tree shaking)

Import only the sound modules you need:

```ts
import { bubble } from "@pipiu/core/sounds/bubble"
import { setMuted } from "@pipiu/core"

await bubble.play({ pitch: 1.15, delay: 40 })
setMuted(true)
```

Or create an isolated player containing only selected sounds:

```ts
import { createSoundPlayer } from "@pipiu/core"
import { click } from "@pipiu/core/sounds/click"
import { toggleOn } from "@pipiu/core/sounds/toggle-on"

const uiAudio = createSoundPlayer([click, toggleOn], { volume: 0.5 })
await uiAudio.play("click")
```

## DOM event helpers

```ts
import { attachSound, bindSounds } from "@pipiu/core"

// Bind a single element with automatic pointer/element spatial positioning
const detach = attachSound(button, "click", {
  event: "click",
  options: { pitch: 1.05 },
})

// Or use declarative data-pipiu-sound attributes across a root container
const unbind = bindSounds(document)
```

```html
<button data-pipiu-sound="pop" data-pipiu-pitch="1.1">Open menu</button>
<button data-pipiu-sound="hover" data-pipiu-event="pointerenter">Hover me</button>
```

## No build step (HTML & browser bundles)

The `@pipiu/core` package includes two standalone, zero-dependency minified browser bundles in `dist/browser/`:

- `dist/browser/pipiu.mjs` — Native ES module (`<script type="module">`)
- `dist/browser/pipiu.global.js` — Global `window.Pipiu` IIFE script (`<script>`, also configured via `unpkg` and `jsdelivr` fields for npm CDN delivery)

### Native ES module

```html
<button data-pipiu-sound="bubble">Play Bubble</button>
<script type="module">
  import { bindSounds } from "./dist/browser/pipiu.mjs"
  bindSounds(document)
</script>
```

### Global script (`window.Pipiu`)

```html
<button id="click-btn">Click</button>
<script src="./dist/browser/pipiu.global.js"></script>
<script>
  const { attachSound } = window.Pipiu
  attachSound(document.getElementById("click-btn"), "click")
</script>
```

## Global playback controls

```ts
import { pipiu, setMuted, toggleMute, setVolume, setSpatial, stopAllSounds } from "@pipiu/core"

pipiu.configure({ volume: 0.6, overlap: true, maxPolyphony: 4, spatial: true })
setVolume(0.5)
setMuted(false)
toggleMute()
setSpatial(true)
stopAllSounds()
```

## Offline WAV export

```ts
import { exportWav } from "@pipiu/core"

const buffer = await exportWav("bubble", { pitch: 1.1 }, 44100)
const blob = new Blob([buffer], { type: "audio/wav" })
```

## Framework adapters

- **React:** [`@pipiu/react`](https://github.com/codeweb-dev/pipiu/tree/main/packages/react) (`npm install @pipiu/core @pipiu/react`)
- **Next.js:** [`@pipiu/next`](https://github.com/codeweb-dev/pipiu/tree/main/packages/next) (`npm install @pipiu/core @pipiu/next`)
- **Vue 3:** [`@pipiu/vue`](https://github.com/codeweb-dev/pipiu/tree/main/packages/vue) (`npm install @pipiu/core @pipiu/vue`)
- **Nuxt 3 / 4:** [`@pipiu/nuxt`](https://github.com/codeweb-dev/pipiu/tree/main/packages/nuxt) (`npm install @pipiu/core @pipiu/nuxt`)

## Links & funding

- **Repository:** https://github.com/codeweb-dev/pipiu
- **Issues:** https://github.com/codeweb-dev/pipiu/issues
- **Sponsor Pipiu:** https://github.com/sponsors/codeweb-dev

## License

MIT — see [`LICENSE`](./LICENSE). See [`docs/LICENSING.md`](https://github.com/codeweb-dev/pipiu/blob/main/docs/LICENSING.md) in the repository for exported audio, brand, and font terms.
