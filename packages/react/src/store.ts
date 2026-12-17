import {
  createPipiu,
  type Configuration,
  type Playback,
  type PlaybackState,
  type PlayResult,
  type SoundId,
  type SoundOptions,
} from "@pipiu/core"

export type PreviewSettings = Readonly<Pick<Configuration, "volume" | "muted" | "spatial">>
export type CueOptions = {
  requireUnlocked?: boolean
}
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
  const fallbackVolume = initial.configuration.volume > 0 ? initial.configuration.volume : 0.4
  let snapshot = initial
  let request = 0
  let active: Playback | undefined
  let uiPlayback: Playback | undefined
  let unlocked = false
  let muteSeq = 0
  const listeners = new Set<() => void>()

  function publish(patch: Partial<typeof snapshot>) {
    snapshot = { ...snapshot, ...patch }
    for (const listener of listeners) listener()
  }

  function isPreviewBusy() {
    const state = snapshot.preview?.state
    return state === "starting" || state === "playing" || state === "resuming" || state === "paused"
  }

  function stopUi() {
    uiPlayback?.stop()
    uiPlayback = undefined
  }

  function stop() {
    request++
    active?.stop()
    active = undefined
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
      muteSeq++
      engine.configure(patch)
      const configuration = Object.freeze(engine.configuration)
      if (configuration.muted || configuration.volume === 0) stopUi()
      if ((configuration.muted || configuration.volume === 0) && snapshot.preview) {
        request++
        active?.stop()
        active = undefined
        const { id, request: previous } = snapshot.preview
        publish({ configuration, preview: { id, request: previous, state: "muted" } })
      } else if (snapshot.preview?.state === "muted") {
        publish({ configuration, preview: undefined })
      } else publish({ configuration })
    },
    async play(id: SoundId, options?: SoundOptions) {
      // Synchronous validation must run inside the gesture, before a request can await unlock.
      muteSeq++
      const current = ++request
      active = undefined
      stopUi()
      if (snapshot.configuration.muted || snapshot.configuration.volume === 0) {
        if (!engine.configuration.muted) engine.configure({ muted: true })
        publish({
          preview: {
            id,
            request: current,
            state: "muted",
            canPause: typeof OfflineAudioContext === "function",
          },
        })
        return { status: "muted" } satisfies PlayResult
      }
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
          unlocked = true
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
    async playCue(
      id: SoundId,
      options?: SoundOptions,
      cueOptions?: CueOptions,
    ): Promise<PlayResult> {
      if (snapshot.configuration.muted || snapshot.configuration.volume === 0) {
        return { status: "muted" }
      }
      if (cueOptions?.requireUnlocked && !unlocked) {
        return { status: "blocked" }
      }
      if (isPreviewBusy()) {
        return { status: "cancelled" }
      }
      stopUi()
      try {
        const result = await engine.play(id, options)
        if (result.status === "started") {
          unlocked = true
          if (
            isPreviewBusy() ||
            snapshot.configuration.muted ||
            snapshot.configuration.volume === 0
          ) {
            result.playback.stop()
            return { status: "cancelled" }
          }
          const playback = result.playback
          uiPlayback = playback
          void playback.finished.then(() => {
            if (uiPlayback === playback) uiPlayback = undefined
          })
        }
        return result
      } catch {
        return { status: "failed" }
      }
    },
    async setMutedWithCue(nextMuted: boolean, options?: SoundOptions): Promise<PlayResult> {
      if (!nextMuted) {
        muteSeq++
        const nextVolume =
          snapshot.configuration.volume > 0 ? snapshot.configuration.volume : fallbackVolume
        engine.configure({ muted: false, volume: nextVolume })
        const configuration = Object.freeze(engine.configuration)
        if (snapshot.preview?.state === "muted") {
          publish({ configuration, preview: undefined })
        } else {
          publish({ configuration })
        }
        if (isPreviewBusy()) return { status: "cancelled" }
        stopUi()
        try {
          const result = await engine.play("toggle-on", options)
          if (result.status === "started") {
            unlocked = true
            if (
              isPreviewBusy() ||
              snapshot.configuration.muted ||
              snapshot.configuration.volume === 0
            ) {
              result.playback.stop()
              return { status: "cancelled" }
            }
            const playback = result.playback
            uiPlayback = playback
            void playback.finished.then(() => {
              if (uiPlayback === playback) uiPlayback = undefined
            })
          }
          return result
        } catch {
          return { status: "failed" }
        }
      }

      if (snapshot.configuration.muted) return { status: "muted" }
      const seq = ++muteSeq
      request++
      active?.stop()
      active = undefined
      stopUi()

      const configuration = Object.freeze({ ...engine.configuration, muted: true })
      if (snapshot.preview) {
        const { id, request: previous } = snapshot.preview
        publish({ configuration, preview: { id, request: previous, state: "muted" } })
      } else {
        publish({ configuration })
      }

      try {
        const result = await engine.play("toggle-off", options)
        if (result.status === "started") {
          unlocked = true
          if (seq !== muteSeq) {
            result.playback.stop()
            return { status: "cancelled" }
          }
          const playback = result.playback
          uiPlayback = playback
          void playback.finished.then(() => {
            if (uiPlayback === playback) uiPlayback = undefined
            if (seq === muteSeq && !engine.configuration.muted) {
              engine.configure({ muted: true })
            }
          })
        } else if (seq === muteSeq && !engine.configuration.muted) {
          engine.configure({ muted: true })
        }
        return result
      } catch {
        if (seq === muteSeq && !engine.configuration.muted) {
          engine.configure({ muted: true })
        }
        return { status: "failed" }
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
      muteSeq++
      unlocked = false
      stopUi()
      stop()
      engine.stopAll()
      const owned = engine
      // React can reconnect effects using the same store (including Strict Mode).
      engine = createPipiu()
      engine.configure(snapshot.configuration)
      void owned.dispose()
    },
  }
}
