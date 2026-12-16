import { available, lifecycle } from "./context"
import { startPlayback, type Completion, type PlayResult } from "./playback"
import { configure, defaults, type Configuration, type SoundOptions } from "./settings"
import type { Recipe } from "./schedule"
import { resolveSpatial } from "./spatial"

export function createEngine<Id extends string>(
  resolve: (id: Id, options: SoundOptions) => Recipe,
) {
  let config = defaults
  const voices = new Set<ReturnType<typeof startPlayback>>()
  let generation = 0
  const audio = lifecycle(() => stopAll("interrupted"))
  const initialize = () => audio.initialize(config.volume)
  const muted = () => config.muted || config.volume === 0

  function stopAll(reason: Completion) {
    generation++
    for (const voice of voices) voice.finish(reason)
  }

  function trim(limit: number) {
    for (const voice of voices) {
      if (voices.size <= limit) break
      voice.finish("replaced")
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
        voices.add(voice)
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
