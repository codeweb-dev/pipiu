"use client"

import { useCallback, useSyncExternalStore } from "react"
import {
  configurePipiu,
  pipiu,
  stopAllSounds,
  subscribePipiu,
  type Configuration,
} from "@pipiu/core"
import { useOptionalPipiuStore } from "./context"

const serverConfig: Readonly<Configuration> = Object.freeze({
  volume: 0.4,
  muted: false,
  maxPolyphony: 4,
  overlap: false,
  spatial: true,
  spatialMode: "hrtf",
})

let standaloneConfig: Readonly<Configuration> = serverConfig

const standaloneStore = {
  subscribe(listener: () => void) {
    standaloneConfig = Object.freeze(pipiu.configuration)
    return subscribePipiu((next) => {
      standaloneConfig = Object.freeze(next)
      listener()
    })
  },
  getSnapshot() {
    return standaloneConfig
  },
  getServerSnapshot() {
    return serverConfig
  },
}

export function usePipiuControls() {
  const store = useOptionalPipiuStore()

  const configuration = useSyncExternalStore(
    store ? store.subscribe : standaloneStore.subscribe,
    () => (store ? store.getSnapshot().configuration : standaloneStore.getSnapshot()),
    () => (store ? store.getServerSnapshot().configuration : standaloneStore.getServerSnapshot()),
  )

  const configure = useCallback(
    (patch: Partial<Configuration>) => {
      if (store) {
        store.configure({
          ...(patch.volume !== undefined ? { volume: patch.volume } : {}),
          ...(patch.muted !== undefined ? { muted: patch.muted } : {}),
          ...(patch.spatial !== undefined ? { spatial: patch.spatial } : {}),
        })
      } else {
        configurePipiu(patch)
      }
    },
    [store],
  )

  const setMuted = useCallback(
    (muted: boolean) => {
      configure({ muted })
    },
    [configure],
  )

  const toggleMute = useCallback(() => {
    const next = !configuration.muted
    configure({ muted: next })
    return next
  }, [configuration.muted, configure])

  const setVolume = useCallback(
    (volume: number) => {
      configure({ volume })
    },
    [configure],
  )

  const setSpatial = useCallback(
    (spatial: boolean) => {
      configure({ spatial })
    },
    [configure],
  )

  const stopAll = useCallback(() => {
    if (store) store.stop()
    else stopAllSounds()
  }, [store])

  return {
    muted: configuration.muted,
    volume: configuration.volume,
    spatial: configuration.spatial,
    configuration,
    configure,
    setMuted,
    toggleMute,
    setVolume,
    setSpatial,
    stopAll,
  }
}
