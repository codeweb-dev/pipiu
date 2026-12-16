# @pipiu/next

SSR-safe Next.js integration for `pipiu`, designed for both App Router and Pages Router.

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

## License

MIT. See `docs/LICENSING.md` in the repository for audio, brand, and font terms.
