# pipiu

**Little sounds. Big feelings.**

`pipiu` is a zero-dependency, framework-independent UI sound library with 24 procedurally synthesized cues, a native Web Audio spatializer (HRTF with automatic stereo fallback), tree-shakeable sound modules, and offline WAV export.

## Features

- **24 procedural UI sounds** across Interaction, Feedback, Navigation, Controls, Delight, and Communication.
- **Native spatial audio** enabled by default with HRTF `PannerNode`, distance air filtering, and automatic `StereoPannerNode` / gain-matrix fallbacks.
- **Tree-shakeable imports** via `pipiu/sounds/<id>` so bundlers keep only the sounds you import.
- **SSR-safe by construction**: importing `pipiu` or any sound module never accesses `window`, `document`, or `AudioContext`.
- **Playback customization**: adjust `pitch`, `duration`, `volume`, `delay`, `waveform`, `attack`, `decay`, `sustain`, `release`, and `spatial` per call.
- **Browser-ready bundles** (`dist/browser/pipiu.mjs` and `dist/browser/pipiu.global.js`) for HTML projects without a build step.

## Quick start

```ts
import { pipiu, spatialFromInteraction } from "pipiu"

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
import { bubble } from "pipiu/sounds/bubble"
import { setMuted } from "pipiu"

await bubble.play({ pitch: 1.15, delay: 40 })
setMuted(true)
```

Or create an isolated player containing only selected sounds:

```ts
import { createSoundPlayer } from "pipiu"
import { click } from "pipiu/sounds/click"
import { toggleOn } from "pipiu/sounds/toggle-on"

const uiAudio = createSoundPlayer([click, toggleOn], { volume: 0.5 })
await uiAudio.play("click")
```

## DOM event helpers

```ts
import { attachSound, bindSounds } from "pipiu"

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

The build produces two standalone browser bundles in `dist/browser/`:

- `dist/browser/pipiu.mjs` — ES module (`<script type="module">`)
- `dist/browser/pipiu.global.js` — Global `window.Pipiu` IIFE script (`<script>`)

```html
<button data-pipiu-sound="bubble">Play Bubble</button>
<script type="module">
  import { bindSounds } from "./dist/browser/pipiu.mjs"
  bindSounds(document)
</script>
```

## Global playback controls

```ts
import { pipiu, setMuted, toggleMute, setVolume, setSpatial, stopAllSounds } from "pipiu"

pipiu.configure({ volume: 0.6, overlap: true, maxPolyphony: 4, spatial: true })
setVolume(0.5)
setMuted(false)
toggleMute()
setSpatial(true)
stopAllSounds()
```

## Offline WAV export

```ts
import { exportWav } from "pipiu"

const buffer = await exportWav("bubble", { pitch: 1.1 }, 44100)
const blob = new Blob([buffer], { type: "audio/wav" })
```

## Framework adapters

- React: `@pipiu/react`
- Next.js: `@pipiu/next`
- Vue: `@pipiu/vue`
- Nuxt: `@pipiu/nuxt`

## License

Code is MIT licensed. See `docs/LICENSING.md` in the repository for exported audio, brand, and font terms.
