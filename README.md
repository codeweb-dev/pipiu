<p align="left">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/pipiu-logo-inverted.svg" />
    <source media="(prefers-color-scheme: light)" srcset="brand/pipiu-logo.svg" />
    <img src="brand/pipiu-logo.svg" alt="Pipiu" width="120" />
  </picture>
</p>

# Pipiu

**Little sounds. Big feelings.**

[![Live Website](https://img.shields.io/badge/Website-pipiu.madebyallen.fun-111111)](https://pipiu.madebyallen.fun/)
[![@pipiu/core on npm](https://img.shields.io/npm/v/@pipiu/core?label=%40pipiu%2Fcore&color=111111)](https://www.npmjs.com/package/@pipiu/core)
[![npm monthly downloads](https://img.shields.io/npm/dm/@pipiu/core?label=downloads&color=111111)](https://www.npmjs.com/package/@pipiu/core)
[![MIT License](https://img.shields.io/npm/l/@pipiu/core?color=111111)](LICENSE)
[![Sponsor on GitHub](https://img.shields.io/badge/Sponsor-GitHub_Sponsors-111111)](https://github.com/sponsors/codeweb-dev)

[![Interactive preview of the Pipiu website showing the 24-sound Studio Sampler, animated monochrome sound icons, live waveform playback, pitch controls, and spatial audio feedback](assets/pipiu-preview.gif)](https://pipiu.madebyallen.fun/)

_Click the preview above to audition all 24 procedural spatial UI sounds live at [pipiu.madebyallen.fun](https://pipiu.madebyallen.fun/)._

Pipiu is a free, open-source UI sound library featuring **24 procedurally synthesized, ASMR-inspired sounds**, **native Web Audio spatial audio**, real-time customization, and offline **16-bit PCM WAV export**, created by [Allen Labrague](https://www.madebyallen.fun/).

> Pipiu provides UI sounds, not icons. Pair Pipiu sounds with any icon library, button, or custom interface component. The animated sound icons on the Pipiu website are internal visual assets used solely to demonstrate each sound and are never published or distributed as a package.

---

## Features

- **24 procedural UI sounds** across 6 categories (`Interaction`, `Feedback`, `Navigation`, `Controls`, `Delight`, `Communication`), synthesized mathematically with zero external audio files.
- **Native spatial audio** enabled by default using Web Audio `HRTF` `PannerNode` with automatic `StereoPannerNode`, equal-power matrix, and distance-gain fallbacks.
- **Pair with any UI or icon library:** Framework-independent hooks, components, directives, and DOM helpers attach sounds to your existing buttons, custom SVGs, or third-party icon libraries.
- **Framework-independent core** (`@pipiu/core`) with SSR-safe integrations for **React**, **Next.js**, **Vue**, **Nuxt**, **JavaScript**, **TypeScript**, and **no-build HTML** (`dist/browser/pipiu.mjs` & `dist/browser/pipiu.global.js`).
- **Offline WAV export** (`44.1 kHz` / `48 kHz`, 16-bit PCM, stereo spatial or mono) shared with the live scheduler.
- **Accessible by design**: lazy audio unlock inside user gestures, global mute/volume controls, keyboard navigation, and zero reliance on sound as the sole feedback channel.

---

## Packages (`0.1.1`)

All five public sound packages below target version `0.1.1` on npm under the MIT License (`0.1.0` is currently published; `0.1.1` is prepared for release). The workspace root, website (`apps/web`), internal UI primitives (`packages/ui`), internal animated icons, and development tooling remain strictly private (`"private": true`).

| Package                                                      | Version                                                                                                             | Downloads                                                                                                                  | Path             | Purpose                                                                                                             |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------- |
| [`@pipiu/core`](https://www.npmjs.com/package/@pipiu/core)   | [![npm](https://img.shields.io/npm/v/@pipiu/core?label=&color=111111)](https://www.npmjs.com/package/@pipiu/core)   | [![downloads](https://img.shields.io/npm/dm/@pipiu/core?label=&color=111111)](https://www.npmjs.com/package/@pipiu/core)   | `packages/core`  | Zero-dependency engine, 24 sounds, spatializer, `@pipiu/core/sounds/<id>`, DOM helpers, WAV export, browser bundles |
| [`@pipiu/react`](https://www.npmjs.com/package/@pipiu/react) | [![npm](https://img.shields.io/npm/v/@pipiu/react?label=&color=111111)](https://www.npmjs.com/package/@pipiu/react) | [![downloads](https://img.shields.io/npm/dm/@pipiu/react?label=&color=111111)](https://www.npmjs.com/package/@pipiu/react) | `packages/react` | React 18/19 `PipiuProvider`, `useSound`, `usePipiuControls`, `usePipiu`, `SoundButton`, `SoundTrigger`              |
| [`@pipiu/next`](https://www.npmjs.com/package/@pipiu/next)   | [![npm](https://img.shields.io/npm/v/@pipiu/next?label=&color=111111)](https://www.npmjs.com/package/@pipiu/next)   | [![downloads](https://img.shields.io/npm/dm/@pipiu/next?label=&color=111111)](https://www.npmjs.com/package/@pipiu/next)   | `packages/next`  | SSR-safe Next.js `PipiuAppProvider`, `PipiuNextProvider`, storage hydration, route cleanup                          |
| [`@pipiu/vue`](https://www.npmjs.com/package/@pipiu/vue)     | [![npm](https://img.shields.io/npm/v/@pipiu/vue?label=&color=111111)](https://www.npmjs.com/package/@pipiu/vue)     | [![downloads](https://img.shields.io/npm/dm/@pipiu/vue?label=&color=111111)](https://www.npmjs.com/package/@pipiu/vue)     | `packages/vue`   | Vue 3 `PipiuPlugin`, `useSound`, `usePipiuControls`, `usePipiu`, `SoundButton`, `v-sound` directive                 |
| [`@pipiu/nuxt`](https://www.npmjs.com/package/@pipiu/nuxt)   | [![npm](https://img.shields.io/npm/v/@pipiu/nuxt?label=&color=111111)](https://www.npmjs.com/package/@pipiu/nuxt)   | [![downloads](https://img.shields.io/npm/dm/@pipiu/nuxt?label=&color=111111)](https://www.npmjs.com/package/@pipiu/nuxt)   | `packages/nuxt`  | SSR-safe Nuxt 3/4 plugin (`createPipiuNuxtPlugin`, `@pipiu/nuxt/plugin`), composables, `SoundButton`, `v-sound`     |

---

## Installation

Install `@pipiu/core` alone for JavaScript/TypeScript or pair it with your framework adapter (switch `npm install` to `pnpm add`, `yarn add`, or `bun add` for your package manager):

### JavaScript / TypeScript

```sh
npm install @pipiu/core
```

### React

```sh
npm install @pipiu/core @pipiu/react
```

### Next.js

```sh
npm install @pipiu/core @pipiu/next
```

### Vue 3

```sh
npm install @pipiu/core @pipiu/vue
```

### Nuxt 3 / 4

```sh
npm install @pipiu/core @pipiu/nuxt
```

> In `v0.1.1`, register `@pipiu/nuxt` via a Nuxt plugin (`plugins/pipiu.ts` using `createPipiuNuxtPlugin` or `plugins: ["@pipiu/nuxt/plugin"]` in `nuxt.config.ts`) rather than `modules`.

### No-build HTML & CDN browser bundles

`@pipiu/core@0.1.1` ships two standalone, zero-dependency minified browser bundles in `dist/browser/`, served via **jsDelivr** and **unpkg** (once `0.1.1` is published):

- **Native ES module (`<script type="module">`):**
  - `https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.1/dist/browser/pipiu.mjs`
  - `https://unpkg.com/@pipiu/core@0.1.1/dist/browser/pipiu.mjs`
- **Global `window.Pipiu` IIFE (`<script>`, also package default on jsDelivr & unpkg):**
  - `https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.1/dist/browser/pipiu.global.js`
  - `https://unpkg.com/@pipiu/core@0.1.1/dist/browser/pipiu.global.js`

```html
<button data-pipiu-sound="pop">Pop</button>
<script type="module">
  import { bindSounds } from "https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.1/dist/browser/pipiu.mjs"
  bindSounds(document)
</script>
```

Or load the classic global bundle:

```html
<button id="click-btn">Click</button>
<script src="https://cdn.jsdelivr.net/npm/@pipiu/core@0.1.1/dist/browser/pipiu.global.js"></script>
<script>
  const { attachSound } = window.Pipiu
  attachSound(document.getElementById("click-btn"), "click")
</script>
```

---

## Usage examples

### JavaScript / TypeScript

```ts
import { pipiu, spatialFromInteraction } from "@pipiu/core"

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
import { bubble } from "@pipiu/core/sounds/bubble"

button.addEventListener("click", () => {
  void bubble.play({ pitch: 1.15 })
})
```

### React

```tsx
import { PipiuProvider, useSound } from "@pipiu/react"

function LikeButton() {
  const { play } = useSound("heart")

  return (
    <button type="button" onClick={(event) => void play(undefined, event.nativeEvent)}>
      {/* Render any icon library or custom label here */}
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

### Local workspace development

Prerequisites: **Node.js 22.18+** and **pnpm 12.29.0**.

```sh
pnpm install --frozen-lockfile
pnpm build:packages
pnpm dev
```

Open `http://127.0.0.1:3000/` for Home, `/sounds/` for the Sound Library, `/playground/` for live customization and WAV export, `/docs/` for developer documentation, and `/sponsor/` for sponsorship information.

---

## AI coding agent integration (`agents.md`)

External developers and AI coding agents integrating Pipiu into another project should read the public integration guide at [apps/web/public/agents.md](apps/web/public/agents.md) (served as readable Markdown at `/agents.md` on the website).

Prompt any AI coding agent (such as Codex, Claude Code, Cursor, or Antigravity) with your deployed `/agents.md` URL:

```text
Read <your-site-origin>/agents.md and follow its instructions to install Pipiu and integrate spatial interaction sounds throughout this project.
```

> Root [AGENTS.md](AGENTS.md) remains strictly for internal contributors working inside this repository.

---

## Commands

| Command               | Result                                                                               |
| --------------------- | ------------------------------------------------------------------------------------ |
| `pnpm dev`            | Prepare brand/font/token assets and start the local Next.js server                   |
| `pnpm build:packages` | Build all 5 public sound packages and browser bundles                                |
| `pnpm build`          | Build all packages, statically export `apps/web/out`, and verify Node SSR imports    |
| `pnpm docs:check`     | Verify `agents.md`, `llms.txt`, `llms-full.txt`, and `API_REFERENCE.md` match source |
| `pnpm lint`           | Run ESLint across source, scripts, and tooling (`--max-warnings=0`)                  |
| `pnpm typecheck`      | Run strict TypeScript type checking across workspaces                                |
| `pnpm format:check`   | Check Prettier formatting                                                            |

---

## Documentation & brand resources

| Resource                                          | Description                                                                                           |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [API Reference](docs/API_REFERENCE.md)            | Complete exports across `@pipiu/core`, `@pipiu/react`, `@pipiu/next`, `@pipiu/vue`, and `@pipiu/nuxt` |
| [AI Integration Guide](apps/web/public/agents.md) | Public external developer and AI coding agent guide served at `/agents.md`                            |
| [Spatial Audio Guide](docs/SPATIAL_AUDIO.md)      | Native HRTF panning, fallbacks, coordinate helpers, and stereo WAV rendering                          |
| [Brand Guidelines](brand/BRAND_GUIDELINES.md)     | Logo usage, typography, monochrome color palette, spacing, animation, and sound identity              |
| [Architecture](docs/ARCHITECTURE.md)              | Package boundaries, browser constraints, and audio lifecycle                                          |
| [Contributing](CONTRIBUTING.md)                   | Workspace setup, conventions, and pull request workflow                                               |
| [Security Policy](SECURITY.md)                    | Responsible vulnerability reporting                                                                   |
| [Deployment Guide](docs/DEPLOYMENT.md)            | Environment variables, security headers, and static deployment                                        |
| [npm Release Runbook](NPM_RELEASE.md)             | `v0.1.1` release preparation, published `v0.1.0` record, and release workflow                         |
| [Release Checklist](docs/RELEASE.md)              | Release status, CDN paths, and website launch gates                                                   |
| [Changelog](CHANGELOG.md)                         | Official `v0.1.1` and `v0.1.0` release notes and engineering history                                  |

---

## Community & feedback

- **Questions, feature requests, sound suggestions, and general feedback:** Start or join a conversation in [GitHub Discussions](https://github.com/codeweb-dev/pipiu/discussions).
- **Reproducible bugs:** Open a report with reproduction steps and environment details in [GitHub Issues](https://github.com/codeweb-dev/pipiu/issues).
- **Security vulnerabilities:** Report privately via [GitHub Security Advisories](https://github.com/codeweb-dev/pipiu/security/advisories/new) (see [SECURITY.md](SECURITY.md)).

---

## Sponsors

Pipiu is free and open source under the MIT License. If Pipiu improves your product, consider supporting ongoing sound design, spatial audio R&D, and framework maintenance on [GitHub Sponsors](https://github.com/sponsors/codeweb-dev):

- **Partner (`$100 / mo`):** Large featured card on the Home screen and `/sponsor/`, featured spotlight in `/docs/`, top placement here, major changelog shoutouts, and roadmap input.
- **Backer (`$25 / mo`):** Compact studio/team card on the Home screen and `/sponsor/`, recognition here, and early listening previews.
- **Supporter (`$5 one-time`):** GitHub profile listed in the Supporters strip on the Home screen and `/sponsor/`.

> Recognition is strictly opt-in. Names, logos, and links are added manually only with each sponsor's permission in [`apps/web/lib/sponsors.ts`](apps/web/lib/sponsors.ts) and below.

<!-- Approved Partners and Backers (add manually with permission):
### Partners
- [Sponsor Name](https://example.com): Short description

### Backers
- [Studio Name](https://example.com)
-->

---

## Licensing

- **Sound library & documentation:** [MIT License](LICENSE) (`Copyright (c) 2026 Pipiu contributors`, pending final holder confirmation).
- **Exported sounds:** Permitted for personal and commercial projects; see [docs/LICENSING.md](docs/LICENSING.md) for separate audio, brand, and font terms (standalone audio resale and attribution remain pending owner confirmation).
- **Fonts:** Geist and Geist Mono are self-hosted under the SIL Open Font License 1.1.
- **Brand & website visual assets:** The Pipiu name, primary logo, wordmark, sound mark icon, social cards, and the 24 custom animated website sound icons are website-specific assets excluded from public icon distribution (formal exclusion terms pending owner confirmation).
