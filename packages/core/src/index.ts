import { createEngine, type PipiuEngine } from "./engine/create"
import { createRuntime, sharedRuntime, type ConfigurationListener } from "./engine/runtime"
import type { Configuration } from "./engine/settings"
import { catalog, resolve, type SoundId } from "./presets/registry"

export { catalog, type SoundId, type Preset } from "./presets/registry"
export type { Curve, Definition, FilterValue, Layer, NoiseColor } from "./engine/definition"
export type { Configuration, Envelope, Settings, SoundOptions } from "./engine/settings"
export type { Recipe } from "./engine/schedule"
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
export {
  available,
  getAudioSupport,
  type AudioSupport,
  type Initialization,
} from "./engine/context"
export type { PipiuEngine } from "./engine/create"
export type { ConfigurationListener, PipiuRuntime } from "./engine/runtime"
export {
  validateSoundOptions,
  renderSound,
  exportWav,
  encodeWav,
  type SampleRate,
} from "./export/audio"
export { playSound, createSoundPlayer, type SoundModule } from "./sounds/define"
export {
  spatialFromElement,
  spatialFromInteraction,
  attachSound,
  bindSounds,
  type SpatialInteractionSource,
  type AttachSoundOptions,
  type BindSoundsOptions,
} from "./dom"

export function createPipiu(initialConfig?: Partial<Configuration>): PipiuEngine<SoundId> {
  return createEngine(resolve, createRuntime(initialConfig))
}

export const pipiu: PipiuEngine<SoundId> = /* @__PURE__ */ createEngine(resolve, sharedRuntime)

export function getSound(id: SoundId) {
  return catalog.find((item) => item.id === id)
}

export function configurePipiu(patch: Partial<Configuration>) {
  sharedRuntime.configure(patch)
}

export function setMuted(muted: boolean) {
  sharedRuntime.setMuted(muted)
}

export function toggleMute() {
  return sharedRuntime.toggleMute()
}

export function setVolume(volume: number) {
  sharedRuntime.setVolume(volume)
}

export function setSpatial(spatial: boolean) {
  sharedRuntime.setSpatial(spatial)
}

export function stopAllSounds() {
  sharedRuntime.stopAll()
}

export function subscribePipiu(listener: ConfigurationListener) {
  return sharedRuntime.subscribe(listener)
}
