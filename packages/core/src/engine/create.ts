import { createRuntime, type PipiuRuntime } from "./runtime"
import type { Recipe } from "./schedule"
import type { Configuration, SoundOptions } from "./settings"

export function createEngine<Id extends string>(
  resolve: (id: Id, options: SoundOptions) => Recipe,
  runtime: PipiuRuntime = createRuntime(),
) {
  function play(id: Id, options: SoundOptions = {}) {
    return runtime.playResolved(resolve(id, options))
  }

  return {
    available: runtime.available,
    initialize: runtime.initialize,
    play,
    get configuration() {
      return runtime.configuration
    },
    get activeCount() {
      return runtime.activeCount
    },
    isMuted: runtime.isMuted,
    configure(patch: Partial<Configuration>) {
      runtime.configure(patch)
    },
    setMuted: runtime.setMuted,
    toggleMute: runtime.toggleMute,
    setVolume: runtime.setVolume,
    setSpatial: runtime.setSpatial,
    subscribe: runtime.subscribe,
    stopAll: runtime.stopAll,
    dispose: runtime.dispose,
  }
}

export type PipiuEngine<Id extends string = string> = ReturnType<typeof createEngine<Id>>
