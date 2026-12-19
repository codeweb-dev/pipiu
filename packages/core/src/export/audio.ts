import type { Definition } from "../engine/definition"
import { resolveDefinition } from "../engine/registry"
import { render, type Recipe } from "../engine/schedule"
import type { SoundOptions } from "../engine/settings"
import { resolveSpatial, spatialDefaults, type SpatialOptions } from "../engine/spatial"
import { resolve, type SoundId } from "../presets/registry"

export type SampleRate = 44100 | 48000

const spatialKeys = ["x", "y", "distance", "intensity"] as const

export function validateSoundOptions(id: SoundId, options: SoundOptions = {}): SoundOptions {
  const { sound, config } = resolve(id, options)
  const result: SoundOptions = {}
  for (const key of Object.keys(config) as (keyof SoundOptions)[]) {
    if (key === "spatial" || key === "delay") continue
    if (config[key] !== sound.defaults[key]) {
      ;(result as Record<string, unknown>)[key] = config[key]
    }
  }
  if (config.delay !== undefined && config.delay > 0) {
    result.delay = config.delay
  }
  if (config.spatial === false) {
    result.spatial = false
  } else if (config.spatial && typeof config.spatial === "object") {
    if (config.spatial.enabled === false) {
      result.spatial = false
    } else {
      const diff: SpatialOptions = {}
      if (config.spatial.mode !== undefined && config.spatial.mode !== spatialDefaults.mode) {
        diff.mode = config.spatial.mode
      }
      for (const key of spatialKeys) {
        const value = config.spatial[key]
        if (value !== undefined && value !== spatialDefaults[key]) diff[key] = value
      }
      if (Object.keys(diff).length) result.spatial = diff
    }
  }
  return result
}

export async function renderSoundDefinition(
  definition: Definition,
  options: SoundOptions = {},
  sampleRate: SampleRate = 44100,
) {
  const resolved = resolveDefinition(definition, options)
  if (sampleRate !== 44100 && sampleRate !== 48000) throw new RangeError("Unsupported sample rate")
  if (typeof OfflineAudioContext !== "function") throw new Error("Offline audio is unavailable")
  const spatial = resolveSpatial(resolved.config.spatial, true)
  const recipe: Recipe = spatial ? { ...resolved, spatial } : resolved
  return render(recipe, sampleRate)
}

export async function exportSoundDefinitionWav(
  definition: Definition,
  options?: SoundOptions,
  sampleRate?: SampleRate,
) {
  return encodeWav(await renderSoundDefinition(definition, options, sampleRate))
}

export async function renderSound(
  id: SoundId,
  options: SoundOptions = {},
  sampleRate: SampleRate = 44100,
) {
  const resolved = resolve(id, options)
  if (sampleRate !== 44100 && sampleRate !== 48000) throw new RangeError("Unsupported sample rate")
  if (typeof OfflineAudioContext !== "function") throw new Error("Offline audio is unavailable")
  const spatial = resolveSpatial(resolved.config.spatial, true)
  const recipe: Recipe = spatial ? { ...resolved, spatial } : resolved
  return render(recipe, sampleRate)
}

export function encodeWav(
  buffer: Pick<AudioBuffer, "sampleRate" | "numberOfChannels" | "getChannelData">,
): ArrayBuffer {
  const { sampleRate, numberOfChannels } = buffer
  if (numberOfChannels !== 1 && numberOfChannels !== 2)
    throw new RangeError("Expected mono or stereo audio")
  if (sampleRate !== 44100 && sampleRate !== 48000) throw new RangeError("Unsupported sample rate")
  const left = buffer.getChannelData(0)
  const right = numberOfChannels === 2 ? buffer.getChannelData(1) : undefined
  if (right && right.length !== left.length) throw new RangeError("Mismatched channel lengths")
  const blockAlign = numberOfChannels * 2
  const bytes = left.length * blockAlign
  if (!bytes || bytes > 0xffffffff - 36) throw new RangeError("Invalid WAV length")
  const data = new ArrayBuffer(44 + bytes)
  const view = new DataView(data)
  view.setUint32(0, 0x52494646) // RIFF
  view.setUint32(4, 36 + bytes, true)
  view.setUint32(8, 0x57415645) // WAVE
  view.setUint32(12, 0x666d7420) // fmt
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, numberOfChannels, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * blockAlign, true)
  view.setUint16(32, blockAlign, true)
  view.setUint16(34, 16, true)
  view.setUint32(36, 0x64617461) // data
  view.setUint32(40, bytes, true)
  for (let i = 0; i < left.length; i++) {
    const l = left[i]!
    if (!Number.isFinite(l)) throw new RangeError("Nonfinite audio sample")
    const clampedL = Math.min(1, Math.max(-1, l))
    const offset = 44 + i * blockAlign
    view.setInt16(offset, Math.round(clampedL * (clampedL < 0 ? 32768 : 32767)), true)
    if (right) {
      const r = right[i]!
      if (!Number.isFinite(r)) throw new RangeError("Nonfinite audio sample")
      const clampedR = Math.min(1, Math.max(-1, r))
      view.setInt16(offset + 2, Math.round(clampedR * (clampedR < 0 ? 32768 : 32767)), true)
    }
  }
  return data
}

export async function exportWav(id: SoundId, options?: SoundOptions, sampleRate?: SampleRate) {
  return encodeWav(await renderSound(id, options, sampleRate))
}
