import { available, lifecycle } from "./context"
import type { Definition } from "./definition"
import { startPlayback, type Completion, type PlayResult } from "./playback"
import { resolveDefinition } from "./registry"
import type { Recipe } from "./schedule"
import { configure, defaults, type Configuration, type SoundOptions } from "./settings"
import { resolveSpatial } from "./spatial"

export type ConfigurationListener = (configuration: Configuration) => void

export function createRuntime(initialConfig?: Partial<Configuration>) {
  let config = initialConfig ? configure(defaults, initialConfig) : defaults
  const voices = new Map<ReturnType<typeof startPlayback>, string>()
  const listeners = new Set<ConfigurationListener>()
  let generation = 0
  const isMuted = () => config.muted || config.volume === 0
  const audio = lifecycle(() => stopAll("interrupted"), isMuted)
  const initialize = () => audio.initialize(config.volume)

  function notify() {
    const snapshot = Object.freeze({ ...config })
    for (const listener of listeners) listener(snapshot)
  }

  function stopAll(reason: Completion) {
    generation++
    for (const voice of voices.keys()) voice.finish(reason)
  }

  function trim(limit: number) {
    for (const voice of voices.keys()) {
      if (voices.size <= limit) break
      voice.finish("replaced")
    }
  }

  function trimSame(id: string, limit: number) {
    let count = 0
    for (const voiceId of voices.values()) {
      if (voiceId === id) count++
    }
    for (const [voice, voiceId] of voices) {
      if (count <= limit) break
      if (voiceId === id) {
        voice.finish("replaced")
        count--
      }
    }
  }

  function configureRuntime(patch: Partial<Configuration>) {
    if (audio.disposed) throw new Error("Engine disposed")
    config = configure(config, patch)
    if (isMuted()) stopAll("muted")
    else trim(config.overlap ? config.maxPolyphony : 1)
    audio.current?.volume(config.muted ? 0 : config.volume)
    notify()
  }

  function playResolved(resolved: {
    sound: Definition
    config: Recipe["config"]
  }): Promise<PlayResult> {
    const spatial = resolveSpatial(resolved.config.spatial, config.spatial, config.spatialMode)
    const recipe: Recipe = spatial ? { ...resolved, spatial } : resolved
    if (audio.disposed) return Promise.resolve({ status: "disposed" })
    if (isMuted()) return Promise.resolve({ status: "muted" })
    const ready = initialize()
    const request = generation
    return ready.then((status) => {
      if (audio.disposed) return { status: "disposed" }
      if (request !== generation) return { status: "cancelled" }
      if (status !== "ready") return { status }
      const device = audio.current
      if (device?.ctx.state !== "running") return { status: "blocked" }
      if (resolved.sound.maxVoices !== undefined) {
        trimSame(resolved.sound.id, resolved.sound.maxVoices - 1)
      }
      trim(config.overlap ? config.maxPolyphony - 1 : 0)
      try {
        let active = true
        const ref: { voice?: ReturnType<typeof startPlayback> } = {}
        const started = startPlayback(
          device,
          recipe,
          () => {
            started.finish("replaced")
            return playResolved(resolved)
          },
          () => {
            active = false
            if (ref.voice) voices.delete(ref.voice)
          },
        )
        ref.voice = started
        if (active) voices.set(started, resolved.sound.id)
        return { status: "started", playback: started.playback }
      } catch {
        return { status: "failed" }
      }
    })
  }

  function playDefinition(sound: Definition, options: SoundOptions = {}): Promise<PlayResult> {
    return playResolved(resolveDefinition(sound, options))
  }

  return {
    available,
    initialize,
    playResolved,
    playDefinition,
    get configuration() {
      return { ...config }
    },
    get activeCount() {
      return voices.size
    },
    isMuted,
    configure: configureRuntime,
    setMuted(muted: boolean) {
      configureRuntime({ muted })
    },
    toggleMute() {
      const next = !config.muted
      configureRuntime({ muted: next })
      return next
    },
    setVolume(volume: number) {
      configureRuntime({ volume })
    },
    setSpatial(spatial: boolean) {
      configureRuntime({ spatial })
    },
    subscribe(listener: ConfigurationListener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    stopAll: () => stopAll("stopped"),
    dispose() {
      stopAll("disposed")
      return audio.dispose()
    },
  }
}

export type PipiuRuntime = ReturnType<typeof createRuntime>

const SHARED_RUNTIME_KEY = Symbol.for("pipiu.core.sharedRuntime")

export function getSharedRuntime(): PipiuRuntime {
  const host = globalThis as Record<PropertyKey, unknown>
  let runtime = host[SHARED_RUNTIME_KEY] as PipiuRuntime | undefined
  if (!runtime) {
    runtime = createRuntime()
    host[SHARED_RUNTIME_KEY] = runtime
  }
  return runtime
}

export const sharedRuntime = /* @__PURE__ */ getSharedRuntime()
