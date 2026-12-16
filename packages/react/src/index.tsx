"use client"

import { useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react"
import { AudioContext } from "./context"
import { createStore, type PreviewSettings } from "./store"

export { createStore, type CueOptions, type Preview, type PreviewSettings } from "./store"
export type { PipiuStore } from "./context"
export { useSound, type UseSoundState } from "./use-sound"
export { usePipiuControls } from "./use-controls"
export {
  SoundButton,
  SoundTrigger,
  type SoundButtonProps,
  type SoundTriggerProps,
} from "./components"

export function PipiuProvider({
  children,
  defaults,
}: {
  children: ReactNode
  defaults?: Partial<PreviewSettings>
}) {
  const [store] = useState(() => createStore(defaults))
  useEffect(() => store.dispose, [store])
  return <AudioContext.Provider value={store}>{children}</AudioContext.Provider>
}

export function usePipiu() {
  const store = useContext(AudioContext)
  if (!store) throw new Error("usePipiu requires PipiuProvider")
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot)
  return {
    ...snapshot,
    configure: store.configure,
    play: store.play,
    playCue: store.playCue,
    setMutedWithCue: store.setMutedWithCue,
    stop: store.stop,
    pause: store.pause,
    resume: store.resume,
  }
}
