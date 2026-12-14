import { render } from "../../packages/core/src/engine/schedule"
import { resolve } from "../../packages/core/src/presets/registry"
import type { SoundId, SoundOptions } from "../../packages/core/src"

export async function measure(id: SoundId, options: SoundOptions, rate = 44100) {
  const buffer = await render(resolve(id, options), rate)
  const data = buffer.getChannelData(0)
  let sum = 0,
    energy = 0,
    slope = 0,
    peak = 0,
    invalid = 0,
    clipped = 0,
    previous = 0
  const bars = Array<number>(80).fill(0)
  for (let i = 0; i < data.length; i++) {
    const sample = data[i]!
    if (!Number.isFinite(sample)) invalid++
    if (Math.abs(sample) >= 1) clipped++
    sum += sample
    energy += sample * sample
    slope += (sample - previous) ** 2
    previous = sample
    const index = Math.floor((i * bars.length) / data.length)
    bars[index] = Math.max(bars[index]!, Math.abs(sample))
    peak = Math.max(peak, Math.abs(sample))
  }
  // First-difference energy gives the equivalent sine frequency, including noise and overtones.
  const hz = energy ? (rate / Math.PI) * Math.asin(Math.min(1, Math.sqrt(slope / energy) / 2)) : 0
  return {
    id,
    rate,
    frames: data.length,
    ms: buffer.duration * 1000,
    peak,
    rms: Math.sqrt(energy / data.length),
    dc: sum / data.length,
    edge: Math.max(Math.abs(data[0]!), Math.abs(data[data.length - 1]!)),
    invalid,
    clipped,
    hz,
    bars,
  }
}
