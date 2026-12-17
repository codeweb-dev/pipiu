import { computed, getCurrentScope, inject, onScopeDispose, shallowRef } from "vue"
import {
  spatialFromInteraction,
  type Playback,
  type PlaybackState,
  type PlayResult,
  type SoundId,
  type SoundModule,
  type SoundOptions,
  type SpatialInteractionSource,
} from "@pipiu/core"
import { getSharedNuxtStore, isServer, PIPIU_KEY, type PipiuNuxtStore } from "./store"

export type UseSoundState =
  "idle" | "starting" | Exclude<PlayResult["status"], "started"> | PlaybackState

export function usePipiu(): PipiuNuxtStore {
  return inject(PIPIU_KEY, null) ?? getSharedNuxtStore()
}

function mergeOptions(
  defaults: SoundOptions | undefined,
  overrides: SoundOptions | undefined,
  source?: SpatialInteractionSource,
): SoundOptions | undefined {
  const merged: SoundOptions = { ...defaults, ...overrides }
  if (source && merged.spatial !== false) {
    const existing =
      merged.spatial && typeof merged.spatial === "object" ? merged.spatial : undefined
    if (
      !existing ||
      (existing.enabled !== false && existing.x === undefined && existing.y === undefined)
    ) {
      const coords = spatialFromInteraction(source, existing)
      if (coords) {
        merged.spatial = existing ? { ...coords, ...existing } : coords
      }
    }
  }
  return Object.keys(merged).length > 0 ? merged : undefined
}

export function useSound(sound: SoundId | SoundModule, defaultOptions?: SoundOptions) {
  const store = usePipiu()
  const state = shallowRef<UseSoundState>("idle")
  const playback = shallowRef<Playback | undefined>(undefined)
  const lastResult = shallowRef<PlayResult | undefined>(undefined)
  let request = 0
  let active = true

  if (getCurrentScope()) {
    onScopeDispose(() => {
      active = false
    })
  }

  function stop() {
    request++
    playback.value?.stop()
    playback.value = undefined
    if (active) state.value = "stopped"
  }

  function pause() {
    const handle = playback.value
    if (!handle) return "unavailable" as const
    const next = handle.pause()
    if (next !== "unavailable" && active) state.value = next
    return next
  }

  async function resume() {
    const handle = playback.value
    if (!handle) return "stopped" as const
    const pending = handle.resume()
    if (active) state.value = handle.state
    const next = await pending
    if (active && playback.value === handle) state.value = next
    return next
  }

  async function play(
    overrides?: SoundOptions,
    source?: SpatialInteractionSource,
  ): Promise<PlayResult> {
    if (isServer()) {
      return { status: "unavailable" }
    }
    const current = ++request
    const merged = mergeOptions(defaultOptions, overrides, source)
    if (active) state.value = "starting"

    try {
      const id = (typeof sound === "string" ? sound : sound.id) as SoundId
      const result = await store.engine.play(id, merged)
      if (current !== request) {
        if (result.status === "started") result.playback.stop()
        return { status: "cancelled" }
      }
      if (active) lastResult.value = result
      if (result.status === "started") {
        const handle = result.playback
        if (active) {
          playback.value = handle
          state.value = "playing"
        }
        void handle.finished.then((reason) => {
          if (playback.value === handle) playback.value = undefined
          if (active && current === request) {
            playback.value = undefined
            state.value = reason
          }
        })
      } else if (active) {
        playback.value = undefined
        state.value = result.status
      }
      return result
    } catch {
      if (active && current === request) {
        playback.value = undefined
        state.value = "failed"
      }
      return { status: "failed" }
    }
  }

  return {
    play,
    stop,
    pause,
    resume,
    isPlaying: computed(
      () => state.value === "playing" || state.value === "starting" || state.value === "resuming",
    ),
    state: computed(() => state.value),
    playback: computed(() => playback.value),
    lastResult: computed(() => lastResult.value),
  }
}

export function usePipiuControls() {
  const store = usePipiu()
  return {
    muted: store.muted,
    volume: store.volume,
    spatial: store.spatial,
    configuration: store.configuration,
    configure: store.configure,
    setMuted: store.setMuted,
    toggleMute: store.toggleMute,
    setVolume: store.setVolume,
    setSpatial: store.setSpatial,
    stopAll: store.stop,
  }
}
