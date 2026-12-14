"use client"

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import { createStore } from "./store"

export type { Preview, PreviewSettings } from "./store"

const Audio = createContext<ReturnType<typeof createStore> | null>(null)

export function PipiuProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createStore)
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
    stop: store.stop,
    pause: store.pause,
    resume: store.resume,
  }
}
