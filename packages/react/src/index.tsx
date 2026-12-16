"use client"

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import { createStore, type PreviewSettings } from "./store"

export type { CueOptions, Preview, PreviewSettings } from "./store"

const Audio = createContext<ReturnType<typeof createStore> | null>(null)

export function PipiuProvider({
  children,
  defaults,
}: {
  children: ReactNode
  defaults?: Partial<PreviewSettings>
}) {
  const [store] = useState(() => createStore(defaults))
  useEffect(() => store.dispose, [store])
  return <Audio.Provider value={store}>{children}</Audio.Provider>
}

export function usePipiu() {
  const store = useContext(Audio)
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
