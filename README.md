<p align="left">
  <img src="brand/pipiu-logo.svg" alt="Pipiu" width="190" />
</p>

# Pipiu

**Little sounds. Big feelings.**

Pipiu is a free, open-source UI sound library featuring **24 procedurally synthesized sounds**, **native Web Audio spatial audio**, **24 bold animated SVG icons**, real-time customization, and offline **16-bit PCM WAV export**—created by [Allen Labrague](https://www.madebyallen.fun/).

---

## Features

- **24 procedural UI sounds** across 6 categories (`Interaction`, `Feedback`, `Navigation`, `Controls`, `Delight`, `Communication`)—synthesized mathematically with zero external audio files.
- **Native spatial audio** enabled by default using Web Audio `HRTF` `PannerNode` with automatic `StereoPannerNode`, equal-power matrix, and distance-gain fallbacks.
- **24 animated SVG icons (`@pipiu/icons`)** with GPU-composited `transform`/`opacity` keyframes synchronized to each cue’s duration (`--pi-dur`) and `prefers-reduced-motion` support.
- **Framework-independent core** (`pipiu`) with SSR-safe integrations for **React**, **Next.js**, **Vue**, **Nuxt**, **JavaScript**, **TypeScript**, and **no-build HTML** (`pipiu.mjs` & `pipiu.global.js`).
- **Offline WAV export** (`44.1 kHz` / `48 kHz`, 16-bit PCM, stereo spatial or mono) shared with the live scheduler.
- **Accessible by design**: lazy audio unlock inside user gestures, global mute/volume controls, keyboard navigation, and zero reliance on sound as the sole feedback channel.

---

## Workspace packages

> All workspace packages currently remain `"private": true` (`0.1.0`) pending owner release authorization.

| Package        | Path             | Purpose                                                                                                             |
| -------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------- |
| `pipiu`        | `packages/core`  | Zero-dependency engine, 24 sounds, spatializer, `pipiu/sounds/<id>`, DOM helpers, WAV export, browser bundles       |
| `@pipiu/icons` | `packages/icons` | 24 bold rounded animated SVG icons, zero-React SVG/timing entry (`@pipiu/icons/svg`), and `@pipiu/icons/styles.css` |
| `@pipiu/react` | `packages/react` | React 18/19 `PipiuProvider`, `useSound`, `usePipiuControls`, `usePipiu`, `SoundButton`, `SoundTrigger`              |
| `@pipiu/next`  | `packages/next`  | SSR-safe Next.js `PipiuAppProvider`, `PipiuNextProvider`, storage hydration, route cleanup                          |
| `@pipiu/vue`   | `packages/vue`   | Vue 3 `PipiuPlugin`, `useSound`, `usePipiuControls`, `usePipiu`, `SoundButton`, `v-sound` directive                 |
| `@pipiu/nuxt`  | `packages/nuxt`  | SSR-safe Nuxt 3/4 `createPipiuNuxtPlugin`, `pipiuNuxtModule`, composables, `SoundButton`, `v-sound`                 |

---

## Quick start (local workspace)

Prerequisites: **Node.js 22.18+**, **pnpm 12.29.0**, and **Python 3**.

```sh
pnpm install --frozen-lockfile
pnpm build:packages
pnpm dev
```

Open `http://127.0.0.1:3000/` for Home, `/sounds/` for the Sound Library, `/playground/` for live customization and WAV export, and `/docs/` for developer documentation.

### JavaScript / TypeScript

```ts
import { pipiu, spatialFromInteraction } from "pipiu"

button.addEventListener("click", async (event) => {
  const result = await pipiu.play("bubble", {
    pitch: 1.1,
    spatial: spatialFromInteraction(event),
  })
  if (result.status === "started") {
    await result.playback.finished
  }
})
```

### Tree-shakeable single sound

```ts
import { bubble } from "pipiu/sounds/bubble"

button.addEventListener("click", () => {
  void bubble.play({ pitch: 1.15 })
})
```

### React & animated icon

```tsx
import { useState } from "react"
import { SoundIcon } from "@pipiu/icons"
import "@pipiu/icons/styles.css"
import { PipiuProvider, useSound } from "@pipiu/react"

function LikeButton() {
  const [playId, setPlayId] = useState(0)
  const { play } = useSound("heart")

  return (
    <button
      type="button"
      onClick={(event) => {
        setPlayId((n) => n + 1)
        void play(undefined, event.nativeEvent)
      }}
    >
      <SoundIcon id="heart" playId={playId} width={20} height={20} />
      <span>Like</span>
    </button>
  )
}

export function App() {
  return (
    <PipiuProvider>
      <LikeButton />
    </PipiuProvider>
  )
}
```

### No-build HTML

Run `pnpm --filter pipiu build` to emit standalone browser bundles in `packages/core/dist/browser/pipiu.mjs` (ESM) and `packages/core/dist/browser/pipiu.global.js` (`window.Pipiu`).

```html
<button data-pipiu-sound="pop">Pop</button>
<script type="module">
  import { bindSounds } from "./pipiu.mjs"
  bindSounds(document)
</script>
```

---

## Commands

| Command                                   | Result                                                                            |
| ----------------------------------------- | --------------------------------------------------------------------------------- |
| `pnpm dev`                                | Prepare brand/font/token assets and start the local Next.js server                |
| `pnpm build:packages`                     | Build all 6 workspace library packages and browser bundles                        |
| `pnpm build`                              | Build all packages, statically export `apps/web/out`, and verify Node SSR imports |
| `pnpm lint`                               | Run ESLint across source, scripts, and tooling (`--max-warnings=0`)               |
| `pnpm typecheck`                          | Run strict TypeScript type checking across workspaces                             |
| `pnpm format:check`                       | Check Prettier formatting                                                         |
| `python3 docs/components/sync.py --check` | Verify design proof sync against canonical tokens                                 |

---

## Documentation & brand resources

| Resource                                      | Description                                                                                                     |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| [API Reference](docs/API_REFERENCE.md)        | Complete exports across `pipiu`, `@pipiu/icons`, `@pipiu/react`, `@pipiu/next`, `@pipiu/vue`, and `@pipiu/nuxt` |
| [Spatial Audio Guide](docs/SPATIAL_AUDIO.md)  | Native HRTF panning, fallbacks, coordinate helpers, and stereo WAV rendering                                    |
| [Animated Icons Guide](docs/pipiu-icons.md)   | All 24 icons with full SVG source, CSS keyframes, timing, and transfer instructions                             |
| [Brand Guidelines](brand/BRAND_GUIDELINES.md) | Logo usage, typography, monochrome color palette, spacing, animation, and sound identity                        |
| [Architecture](docs/ARCHITECTURE.md)          | Package boundaries, browser constraints, and audio lifecycle                                                    |
| [Contributing](CONTRIBUTING.md)               | Workspace setup, conventions, and pull request workflow                                                         |
| [Security Policy](SECURITY.md)                | Responsible vulnerability reporting                                                                             |
| [Deployment Guide](docs/DEPLOYMENT.md)        | Environment variables, security headers, and static deployment                                                  |
| [Release Checklist](docs/RELEASE.md)          | Pre-publication package checks and release process                                                              |

---

## Licensing

- **Source code, animated icons & documentation:** [MIT License](LICENSE) (`Copyright (c) 2026 Pipiu contributors`, pending final holder confirmation prior to public release).
- **Exported sounds:** Permitted for personal and commercial projects; see [docs/LICENSING.md](docs/LICENSING.md) for separate audio, brand, and font terms (standalone audio resale and attribution remain pending owner confirmation).
- **Fonts:** Geist and IBM Plex Mono are self-hosted under the SIL Open Font License 1.1.
- **Brand identity:** The Pipiu name, primary logo, wordmark, sound mark icon, and social cards are excluded from the MIT grant.
