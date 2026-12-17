# @pipiu/nuxt

SSR-safe Nuxt 3 and Nuxt 4 plugin, composables, directive, and components for the [`@pipiu/core`](https://www.npmjs.com/package/@pipiu/core) UI sound library.

> Pipiu provides UI sounds, not icons. Pair Pipiu sounds with your own buttons, icon library, or custom Nuxt components.

## Installation

Peer dependencies: `@pipiu/core` (`^0.1.0`), `vue` (`^3.3.0`), and optional `nuxt` (`^3.0.0 || ^4.0.0`).

```sh
npm install @pipiu/core @pipiu/nuxt
```

```sh
pnpm add @pipiu/core @pipiu/nuxt
```

```sh
yarn add @pipiu/core @pipiu/nuxt
```

```sh
bun add @pipiu/core @pipiu/nuxt
```

## Features

- Zero server-side `window`, `localStorage`, or `AudioContext` access during SSR.
- Client-only post-hydration persistence via `storageKey` (`app:mounted`).
- Automatic active sound cleanup on page navigation (`page:start`).
- SSR-safe `v-sound` directive (`getSSRProps`), `SoundButton`, `useSound`, `usePipiuControls`, and `usePipiu`.

## Nuxt plugin setup (`plugins/pipiu.client.ts` or `plugins/pipiu.ts`)

```ts
import { defineNuxtPlugin } from "#app"
import { createPipiuNuxtPlugin } from "@pipiu/nuxt"

export default defineNuxtPlugin(
  createPipiuNuxtPlugin({
    defaults: { volume: 0.45, spatial: true },
    storageKey: "pipiu-preferences",
    stopOnRouteChange: true,
  }),
)
```

Or register the default plugin directly in `nuxt.config.ts`:

```ts
export default defineNuxtConfig({
  plugins: ["@pipiu/nuxt/plugin"],
})
```

## Page / component usage

```vue
<script setup lang="ts">
import { SoundButton, usePipiuControls, useSound } from "@pipiu/nuxt"

const { play, isPlaying } = useSound("success")
const { muted, toggleMute } = usePipiuControls()
</script>

<template>
  <button type="button" @click="(event) => void play(undefined, event)">
    {{ isPlaying ? "Playing..." : "Save" }}
  </button>
  <SoundButton sound="pop">Open panel</SoundButton>
  <button v-sound="'click'" type="button">Directive click</button>
  <button type="button" @click="toggleMute">
    {{ muted ? "Unmute" : "Mute" }}
  </button>
</template>
```

## Links & funding

- **npm:** https://www.npmjs.com/package/@pipiu/nuxt
- **Repository:** https://github.com/codeweb-dev/pipiu
- **Issues:** https://github.com/codeweb-dev/pipiu/issues
- **Sponsor Pipiu:** https://github.com/sponsors/codeweb-dev

## License

MIT (see [`LICENSE`](./LICENSE)). See [`docs/LICENSING.md`](https://github.com/codeweb-dev/pipiu/blob/main/docs/LICENSING.md) in the repository for exported audio, brand, and font terms.
