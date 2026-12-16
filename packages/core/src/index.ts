import { createEngine } from "./engine/create"
import { resolve } from "./presets/registry"

export { catalog, type SoundId, type Preset } from "./presets/registry"
export type { Configuration, SoundOptions } from "./engine/settings"
export {
  spatialBounds,
  spatialDefaults,
  spatialFromScreen,
  type SpatialOptions,
  type SpatialProfile,
  type SpatialMode,
  type ScreenPoint,
} from "./engine/spatial"
export type { Playback, Completion, PlaybackState, PlayResult } from "./engine/playback"
export type { Initialization } from "./engine/context"
export {
  validateSoundOptions,
  renderSound,
  exportWav,
  encodeWav,
  type SampleRate,
} from "./export/audio"

export function createPipiu() {
  return createEngine(resolve)
}

export const pipiu = /* @__PURE__ */ createPipiu()
