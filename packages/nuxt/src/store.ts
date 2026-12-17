import { computed, shallowRef, type InjectionKey } from "vue"
import {
  createPipiu,
  pipiu,
  type Configuration,
  type PipiuEngine,
  type Playback,
  type PlaybackState,
  type PlayResult,
  type SoundId,
  type SoundModule,
  type SoundOptions,
} from "@pipiu/core"

export function isServer() {
  return typeof window === "undefined"
}

export function isClient() {
  return typeof window !== "undefined"
}

export type NuxtPreviewState = {
  id: SoundId
  request: number
  state: "starting" | Exclude<PlayResult["status"], "started"> | PlaybackState
}

export type PipiuNuxtStore = ReturnType<typeof createNuxtStore>

export const PIPIU_KEY: InjectionKey<PipiuNuxtStore> = Symbol.for(
  "pipiu.vue.store",
) as InjectionKey<PipiuNuxtStore>

export function createNuxtStore(
  defaults?: Partial<Configuration>,
  externalEngine?: PipiuEngine<SoundId>,
) {
  const engine = externalEngine ?? createPipiu(defaults)
  if (externalEngine && defaults) engine.configure(defaults)

  const configuration = shallowRef<Readonly<Configuration>>(Object.freeze(engine.configuration))
  const preview = shallowRef<NuxtPreviewState | undefined>(undefined)

  let request = 0
  let active: Playback | undefined
  const unsubscribe = engine.subscribe((next) => {
    configuration.value = Object.freeze(next)
  })

  function syncConfiguration() {
    configuration.value = Object.freeze(engine.configuration)
  }

  function stop() {
    request++
    active?.stop()
    active = undefined
    if (isClient()) engine.stopAll()
    if (preview.value) preview.value = undefined
  }

  async function play(sound: SoundId | SoundModule, options?: SoundOptions): Promise<PlayResult> {
    if (isServer()) {
      return { status: "unavailable" }
    }
    const id = (typeof sound === "string" ? sound : sound.id) as SoundId
    const current = ++request
    active = undefined

    if (configuration.value.muted || configuration.value.volume === 0) {
      preview.value = { id, request: current, state: "muted" }
      return { status: "muted" }
    }

    preview.value = { id, request: current, state: "starting" }
    try {
      const result = await engine.play(id, options)
      if (current !== request) {
        if (result.status === "started") result.playback.stop()
        return { status: "cancelled" }
      }
      if (result.status === "started") {
        active = result.playback
        preview.value = { id, request: current, state: "playing" }
        void active.finished.then((reason) => {
          if (current !== request) return
          active = undefined
          preview.value = { id, request: current, state: reason }
        })
      } else {
        preview.value = { id, request: current, state: result.status }
      }
      return result
    } catch (error) {
      if (current === request) preview.value = { id, request: current, state: "failed" }
      throw error
    }
  }

  function pause() {
    const current = preview.value
    if (!active || current?.state !== "playing") return "unavailable" as const
    const next = active.pause()
    if (next !== "unavailable") preview.value = { ...current, state: next }
    return next
  }

  async function resume() {
    const current = preview.value
    const handle = active
    if (!handle || current?.state !== "paused") return "stopped" as const
    const pending = handle.resume()
    preview.value = { ...current, state: handle.state }
    const next = await pending
    if (active === handle && preview.value) preview.value = { ...preview.value, state: next }
    return next
  }

  function configure(patch: Partial<Configuration>) {
    engine.configure(patch)
    syncConfiguration()
    if (configuration.value.muted || configuration.value.volume === 0) {
      request++
      active?.stop()
      active = undefined
      if (preview.value) preview.value = { ...preview.value, state: "muted" }
    } else if (preview.value?.state === "muted") {
      preview.value = undefined
    }
  }

  function setMuted(muted: boolean) {
    configure({ muted })
  }

  function toggleMute() {
    const next = !configuration.value.muted
    configure({ muted: next })
    return next
  }

  function setVolume(volume: number) {
    configure({ volume })
  }

  function setSpatial(spatial: boolean) {
    configure({ spatial })
  }

  function dispose() {
    unsubscribe()
    stop()
    if (!externalEngine) void engine.dispose()
  }

  return {
    engine,
    configuration: computed(() => configuration.value),
    preview: computed(() => preview.value),
    muted: computed(() => configuration.value.muted),
    volume: computed(() => configuration.value.volume),
    spatial: computed(() => configuration.value.spatial),
    isPlaying: computed(() => {
      const state = preview.value?.state
      return state === "starting" || state === "playing" || state === "resuming"
    }),
    play,
    stop,
    pause,
    resume,
    configure,
    setMuted,
    toggleMute,
    setVolume,
    setSpatial,
    dispose,
  }
}

let sharedNuxtFallbackStore: PipiuNuxtStore | undefined

export function getSharedNuxtStore(): PipiuNuxtStore {
  if (!sharedNuxtFallbackStore) {
    sharedNuxtFallbackStore = createNuxtStore(undefined, pipiu)
  }
  return sharedNuxtFallbackStore
}
