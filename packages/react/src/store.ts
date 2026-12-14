import {
  createPipiu,
  type Completion,
  type Configuration,
  type PlayResult,
  type SoundId,
  type SoundOptions,
} from "pipiu"

export type PreviewSettings = Readonly<Pick<Configuration, "volume" | "muted">>
export type Preview = {
  id: SoundId
  request: number
  state: "starting" | "playing" | Exclude<PlayResult["status"], "started"> | Completion
}

export function createStore() {
  let engine = createPipiu()
  const initial = {
    configuration: Object.freeze(engine.configuration),
    preview: undefined as Preview | undefined,
  }
  let snapshot = initial
  let request = 0
  const listeners = new Set<() => void>()

  function publish(patch: Partial<typeof snapshot>) {
    snapshot = { ...snapshot, ...patch }
    for (const listener of listeners) listener()
  }

  function stop() {
    request++
    engine.stopAll()
    if (snapshot.preview) publish({ preview: undefined })
  }

  return {
    getSnapshot: () => snapshot,
    getServerSnapshot: () => initial,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    configure(patch: Partial<PreviewSettings>) {
      engine.configure(patch)
      const configuration = Object.freeze(engine.configuration)
      if ((configuration.muted || configuration.volume === 0) && snapshot.preview) {
        request++
        publish({ configuration, preview: { ...snapshot.preview, state: "muted" } })
      } else if (snapshot.preview?.state === "muted") {
        publish({ configuration, preview: undefined })
      } else publish({ configuration })
    },
    async play(id: SoundId, options?: SoundOptions) {
      // Synchronous validation must run inside the gesture, before a request can await unlock.
      const current = ++request
      const set = (state: Preview["state"]) => {
        if (current === request) publish({ preview: { id, request: current, state } })
      }
      engine.stopAll()
      try {
        const pending = engine.play(id, options)
        set("starting")
        const result = await pending
        if (current !== request) {
          if (result.status === "started") result.playback.stop()
          return { status: "cancelled" } satisfies PlayResult
        }
        if (result.status === "started") {
          set("playing")
          void result.playback.finished.then(set)
        } else set(result.status)
        return result
      } catch (error) {
        set("failed")
        throw error
      }
    },
    stop,
    dispose() {
      stop()
      const owned = engine
      // React can reconnect effects using the same store (including Strict Mode).
      engine = createPipiu()
      engine.configure(snapshot.configuration)
      void owned.dispose()
    },
  }
}
