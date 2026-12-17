# @pipiu/vue

Vue 3 plugin, composables, directive, and components for the [`@pipiu/core`](https://www.npmjs.com/package/@pipiu/core) UI sound library.

> Pipiu provides UI sounds, not icons. Pair Pipiu sounds with your own buttons, icon library, or custom Vue components.

## Installation

Peer dependencies: `@pipiu/core` (`^0.1.0`) and `vue` (`^3.3.0`).

```sh
npm install @pipiu/core @pipiu/vue
```

```sh
pnpm add @pipiu/core @pipiu/vue
```

```sh
yarn add @pipiu/core @pipiu/vue
```

```sh
bun add @pipiu/core @pipiu/vue
```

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

## Links & funding

- **npm:** https://www.npmjs.com/package/@pipiu/vue
- **Repository:** https://github.com/codeweb-dev/pipiu
- **Issues:** https://github.com/codeweb-dev/pipiu/issues
- **Sponsor Pipiu:** https://github.com/sponsors/codeweb-dev

## License

MIT — see [`LICENSE`](./LICENSE). See [`docs/LICENSING.md`](https://github.com/codeweb-dev/pipiu/blob/main/docs/LICENSING.md) in the repository for exported audio, brand, and font terms.
