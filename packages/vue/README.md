# @pipiu/vue

Vue 3 plugin, composables, directive, and components for `pipiu`.

## Features

- `PipiuPlugin` / `createPipiuPlugin(options?)` — Registers a shared store via Vue `provide`/`inject`, `$pipiu`, and the `v-sound` directive.
- `useSound(sound, defaultOptions?)` — Reactive playback state (`isPlaying`, `state`, `play`, `stop`, `pause`, `resume`) with `onScopeDispose` safety.
- `usePipiuControls()` — Reactive `muted`, `volume`, `spatial`, `toggleMute`, `setVolume`, `setSpatial`, and `stopAll`.
- `usePipiu()` — Full store access with automatic fallback when used without the plugin.
- `SoundButton` — Accessible `<button>` component with pointer/keyboard spatial positioning.
- `vSound` (`v-sound`) — SSR-safe directive for declarative element sounds.

## Setup (`main.ts`)

```ts
import { createApp } from "vue"
import { createPipiuPlugin } from "@pipiu/vue"
import App from "./App.vue"

const app = createApp(App)
app.use(createPipiuPlugin({ defaults: { volume: 0.45, spatial: true } }))
app.mount("#app")
```

## Component usage

```vue
<script setup lang="ts">
import { SoundButton, usePipiuControls, useSound } from "@pipiu/vue"

const { play, isPlaying } = useSound("success")
const { muted, toggleMute } = usePipiuControls()
</script>

<template>
  <button type="button" @click="(event) => void play(undefined, event)">
    {{ isPlaying ? "Playing..." : "Save" }}
  </button>
  <SoundButton sound="pop">Open drawer</SoundButton>
  <button v-sound="'click'" type="button">Directive click</button>
  <button type="button" @click="toggleMute">
    {{ muted ? "Unmute" : "Mute" }}
  </button>
</template>
```

## License

MIT. See `docs/LICENSING.md` in the repository for audio, brand, and font terms.
