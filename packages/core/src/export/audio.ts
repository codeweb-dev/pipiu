import { render } from "../engine/schedule"
import type { SoundOptions } from "../engine/settings"
import { resolve, type SoundId } from "../presets/registry"

export type SampleRate = 44100 | 48000

export function validateSoundOptions(id: SoundId, options: SoundOptions = {}): SoundOptions {
  const { sound, config } = resolve(id, options)
  return Object.fromEntries(
    (Object.keys(config) as (keyof SoundOptions)[])
      .filter((key) => config[key] !== sound.defaults[key])
      .map((key) => [key, config[key]]),
  )
}

export async function renderSound(
  id: SoundId,
  options: SoundOptions = {},
  sampleRate: SampleRate = 44100,
) {
  const recipe = resolve(id, options)
  if (sampleRate !== 44100 && sampleRate !== 48000) throw new RangeError("Unsupported sample rate")
  if (typeof OfflineAudioContext !== "function") throw new Error("Offline audio is unavailable")
  return render(recipe, sampleRate)
}

export function encodeWav(
  buffer: Pick<AudioBuffer, "sampleRate" | "numberOfChannels" | "getChannelData">,
): ArrayBuffer {
  const { sampleRate, numberOfChannels } = buffer
  if (numberOfChannels !== 1) throw new RangeError("Expected mono audio")
  if (sampleRate !== 44100 && sampleRate !== 48000) throw new RangeError("Unsupported sample rate")
  const samples = buffer.getChannelData(0)
  const bytes = samples.length * 2
  if (!bytes || bytes > 0xffffffff - 36) throw new RangeError("Invalid WAV length")
  const data = new ArrayBuffer(44 + bytes)
  const view = new DataView(data)
  view.setUint32(0, 0x52494646) // RIFF
  view.setUint32(4, 36 + bytes, true)
  view.setUint32(8, 0x57415645) // WAVE
  view.setUint32(12, 0x666d7420) // fmt
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  view.setUint32(36, 0x64617461) // data
  view.setUint32(40, bytes, true)
  for (let i = 0; i < samples.length; i++) {
    const sample = samples[i]!
    if (!Number.isFinite(sample)) throw new RangeError("Nonfinite audio sample")
    const clamped = Math.min(1, Math.max(-1, sample))
    view.setInt16(44 + i * 2, Math.round(clamped * (clamped < 0 ? 32768 : 32767)), true)
  }
  return data
}

export async function exportWav(id: SoundId, options?: SoundOptions, sampleRate?: SampleRate) {
  return encodeWav(await renderSound(id, options, sampleRate))
}
