import {
  createPipiu,
  type Configuration,
  type Playback,
  type PlaybackState,
  type PlayResult,
  type SoundId,
  type SoundOptions,
} from "pipiu"

export type PreviewSettings = Readonly<Pick<Configuration, "volume" | "muted" | "spatial">>
export type Preview = {
  id: SoundId
  request: number
  state: "starting" | Exclude<PlayResult["status"], "started"> | PlaybackState
  clock?: Pick<Playback, "position">
  canPause?: boolean
}

export function createStore(defaults?: Partial<PreviewSettings>) {
  let engine = createPipiu()
  if (defaults) engine.configure(defaults)
  const initial = {
    configuration: Object.freeze(engine.configuration),
    preview: undefined as Preview | undefined,
  }
  let snapshot = initial
  let request = 0
  let active: Playback | undefined
  const listeners = new Set<() => void>()

  function publish(patch: Partial<typeof snapshot>) {
    snapshot = { ...snapshot, ...patch }
    for (const listener of listeners) listener()
  }

  function stop() {
    request++
    active = undefined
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
        active = undefined
        const { id, request: previous } = snapshot.preview
        publish({ configuration, preview: { id, request: previous, state: "muted" } })
      } else if (snapshot.preview?.state === "muted") {
        publish({ configuration, preview: undefined })
      } else publish({ configuration })
    },
    async play(id: SoundId, options?: SoundOptions) {
      // Synchronous validation must run inside the gesture, before a request can await unlock.
      const current = ++request
      active = undefined
      const set = (state: Preview["state"], clock?: Playback) => {
        if (current === request)
          publish({
            preview: {
              id,
              request: current,
              state,
              clock,
              canPause: typeof OfflineAudioContext === "function",
            },
          })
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
          active = result.playback
          set("playing", active)
          void active.finished.then((reason) => {
            if (current !== request) return
            active = undefined
            set(reason)
          })
        } else set(result.status)
        return result
      } catch (error) {
        set("failed")
        throw error
      }
    },
    pause() {
      const preview = snapshot.preview
      if (!active || preview?.state !== "playing") return
      const state = active.pause()
      if (state !== "unavailable") publish({ preview: { ...preview, state } })
    },
    async resume() {
      const preview = snapshot.preview
      const handle = active
      if (!handle || preview?.state !== "paused") return
      const pending = handle.resume()
      publish({ preview: { ...preview, state: handle.state } })
      const state = await pending
      if (active === handle) publish({ preview: { ...preview, state } })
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
