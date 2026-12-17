# @pipiu/next

SSR-safe Next.js integration for the [`@pipiu/core`](https://www.npmjs.com/package/@pipiu/core) UI sound library, designed for both App Router and Pages Router.

> Pipiu provides UI sounds, not icons. Pair Pipiu sounds with your own buttons, icon library, or custom Next.js components.

## Installation

Peer dependencies: `@pipiu/core` (`^0.1.0`), `react` (`^18.0.0 || ^19.0.0`), and optional `next` (`>=14.0.0`). `@pipiu/react` is installed automatically as a dependency.

```sh
npm install @pipiu/core @pipiu/next
```

```sh
pnpm add @pipiu/core @pipiu/next
```

```sh
yarn add @pipiu/core @pipiu/next
```

```sh
bun add @pipiu/core @pipiu/next
```

## Features

- Zero server-side `window` or `AudioContext` access during SSR or static export.
- Hydration-safe optional `localStorage` persistence via `storageKey`.
- Automatic playback cleanup on App Router navigation via `PipiuAppProvider` (`@pipiu/next/navigation`).
- Re-exports all `@pipiu/react` hooks and accessible components (`useSound`, `usePipiuControls`, `usePipiu`, `SoundButton`, `SoundTrigger`).

## App Router setup (`app/layout.tsx`)

```tsx
import { PipiuAppProvider } from "@pipiu/next/navigation"

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <PipiuAppProvider defaults={{ volume: 0.4, spatial: true }} storageKey="pipiu-preferences">
          {children}
        </PipiuAppProvider>
      </body>
    </html>
  )
}
```

## Client component usage

```tsx
"use client"

import { SoundButton, usePipiuControls, useSound } from "@pipiu/next"

export function Toolbar() {
  const { play } = useSound("success")
  const { muted, toggleMute } = usePipiuControls()

  return (
    <div>
      <SoundButton sound="click">Click</SoundButton>
      <button type="button" onClick={(event) => void play(undefined, event.nativeEvent)}>
        Save
      </button>
      <button type="button" onClick={toggleMute}>
        {muted ? "Unmute" : "Mute"}
      </button>
    </div>
  )
}
```

## Links & funding

- **npm:** https://www.npmjs.com/package/@pipiu/next
- **Repository:** https://github.com/codeweb-dev/pipiu
- **Issues:** https://github.com/codeweb-dev/pipiu/issues
- **Sponsor Pipiu:** https://github.com/sponsors/codeweb-dev

## License

MIT — see [`LICENSE`](./LICENSE). See [`docs/LICENSING.md`](https://github.com/codeweb-dev/pipiu/blob/main/docs/LICENSING.md) in the repository for exported audio, brand, and font terms.
