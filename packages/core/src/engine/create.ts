import { available, lifecycle } from "./context"
import { startPlayback, type Completion, type PlayResult } from "./playback"
import { configure, defaults, type Configuration, type SoundOptions } from "./settings"
import type { Recipe } from "./schedule"
import { resolveSpatial } from "./spatial"

export function createEngine<Id extends string>(
  resolve: (id: Id, options: SoundOptions) => Recipe,
) {
  let config = defaults
  const voices = new Map<ReturnType<typeof startPlayback>, Id>()
  let generation = 0
  const audio = lifecycle(() => stopAll("interrupted"))
  const initialize = () => audio.initialize(config.volume)
  const muted = () => config.muted || config.volume === 0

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

  function trimSame(id: Id, limit: number) {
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

  function play(id: Id, options: SoundOptions = {}): Promise<PlayResult> {
    const resolved = resolve(id, options)
    const spatial = resolveSpatial(resolved.config.spatial, config.spatial)
    const recipe: Recipe = spatial ? { ...resolved, spatial } : resolved
    if (audio.disposed) return Promise.resolve({ status: "disposed" })
    if (muted()) return Promise.resolve({ status: "muted" })
    const ready = initialize()
    const request = generation
    return ready.then((status) => {
      if (audio.disposed) return { status: "disposed" }
      if (request !== generation) return { status: "cancelled" }
      if (status !== "ready") return { status }
      const device = audio.current
      if (device?.ctx.state !== "running") return { status: "blocked" }
      if (resolved.sound.maxVoices !== undefined) {
        trimSame(id, resolved.sound.maxVoices - 1)
      }
      trim(config.overlap ? config.maxPolyphony - 1 : 0)
      try {
        const voice = startPlayback(
          device,
          recipe,
          () => {
            voice.finish("replaced")
            return play(id, recipe.config)
          },
          () => voices.delete(voice),
        )
        voices.set(voice, id)
        return { status: "started", playback: voice.playback }
      } catch {
        return { status: "failed" }
      }
    })
  }

  return {
    available,
    initialize,
    play,
    get configuration() {
      return { ...config }
    },
    get activeCount() {
      return voices.size
    },
    configure(patch: Partial<Configuration>) {
      if (audio.disposed) throw new Error("Engine disposed")
      config = configure(config, patch)
      if (muted()) stopAll("muted")
      else trim(config.overlap ? config.maxPolyphony : 1)
      audio.current?.volume(config.volume)
    },
    stopAll: () => stopAll("stopped"),
    dispose() {
      stopAll("disposed")
      return audio.dispose()
    },
  }
}
