# @pipiu/react

React hooks, context provider, and accessible components for the [`@pipiu/core`](https://www.npmjs.com/package/@pipiu/core) UI sound library.

> Pipiu provides UI sounds, not icons. Pair Pipiu sounds with your own buttons, icon library, or custom React components.

## Installation

Peer dependencies: `@pipiu/core` (`^0.1.0`) and `react` (`^18.0.0 || ^19.0.0`).

```sh
npm install @pipiu/core @pipiu/react
```

```sh
pnpm add @pipiu/core @pipiu/react
```

```sh
yarn add @pipiu/core @pipiu/react
```

```sh
bun add @pipiu/core @pipiu/react
```

## Hooks and components

- `PipiuProvider` — Shares a single Pipiu sound engine across a React tree and cleans up on unmount.
- `useSound(sound, defaultOptions?)` — Play, pause, resume, stop, and observe playback state for any sound ID or tree-shaken sound module.
- `usePipiuControls()` — Reactive global mute, volume, spatial audio toggle, and `stopAll`.
- `usePipiu()` — Full transport and preview store hook inside `PipiuProvider`.
- `SoundButton` / `SoundTrigger` — Accessible UI triggers with automatic pointer/keyboard spatial positioning.

## Quick start

```tsx
import { PipiuProvider, SoundButton, usePipiuControls, useSound } from "@pipiu/react"

function SaveButton() {
  const { play, isPlaying } = useSound("success")
  return (
    <button type="button" onClick={(event) => void play(undefined, event.nativeEvent)}>
      {isPlaying ? "Playing..." : "Save changes"}
    </button>
  )
}

function MuteButton() {
  const { muted, toggleMute } = usePipiuControls()
  return (
    <button type="button" onClick={toggleMute}>
      {muted ? "Unmute" : "Mute"}
    </button>
  )
}

export function App() {
  return (
    <PipiuProvider defaults={{ volume: 0.45, spatial: true }}>
      <SaveButton />
      <SoundButton sound="pop">Open menu</SoundButton>
      <MuteButton />
    </PipiuProvider>
  )
}
```

## Tree-shaking with individual sound modules

```tsx
import { bubble } from "@pipiu/core/sounds/bubble"
import { useSound } from "@pipiu/react"

function BubbleButton() {
  const { play } = useSound(bubble, { pitch: 1.1 })
  return (
    <button type="button" onClick={() => void play()}>
      Bubble
    </button>
  )
}
```

## Links & funding

- **npm:** https://www.npmjs.com/package/@pipiu/react
- **Repository:** https://github.com/codeweb-dev/pipiu
- **Issues:** https://github.com/codeweb-dev/pipiu/issues
- **Sponsor Pipiu:** https://github.com/sponsors/codeweb-dev

## License

MIT — see [`LICENSE`](./LICENSE). See [`docs/LICENSING.md`](https://github.com/codeweb-dev/pipiu/blob/main/docs/LICENSING.md) in the repository for exported audio, brand, and font terms.
