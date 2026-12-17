import { renderSound, type SoundId, type SoundOptions } from "@pipiu/core"

const MAX_BUFFER_CACHE = 8
const MAX_WAVEFORM_CACHE = 32
const WAVEFORM_BINS = 40

export type WaveformMode = "normalized" | "amplitude"

const buffers = new Map<string, AudioBuffer>()
const waveformBarsCache = new Map<string, readonly number[]>()
let rendering = Promise.resolve()

function makeKey(id: SoundId, options: SoundOptions): string {
  return JSON.stringify([id, options])
}

function getLru<V>(cache: Map<string, V>, key: string): V | undefined {
  const hit = cache.get(key)
  if (hit === undefined) return undefined
  cache.delete(key)
  cache.set(key, hit)
  return hit
}

function setLru<V>(cache: Map<string, V>, key: string, value: V, maxSize: number) {
  if (cache.has(key)) cache.delete(key)
  else if (cache.size >= maxSize) {
    const oldest = cache.keys().next().value
    if (oldest !== undefined) cache.delete(oldest)
  }
  cache.set(key, value)
}

export function loadSoundBuffer(id: SoundId, options: SoundOptions, signal: AbortSignal) {
  const key = makeKey(id, options)
  const immediate = getLru(buffers, key)
  if (immediate) return Promise.resolve(immediate)

  // Serialize native renders and skip obsolete work before allocating a context.
  const job = rendering.then(async () => {
    signal.throwIfAborted()
    const cached = getLru(buffers, key)
    if (cached) return cached
    const buffer = await renderSound(id, options)
    setLru(buffers, key, buffer, MAX_BUFFER_CACHE)
    return buffer
  })
  rendering = job.then(
    () => {},
    () => {},
  )
  return job
}

export function extractWaveformBars(buffer: AudioBuffer, mode: WaveformMode): readonly number[] {
  const peaks = new Float32Array(WAVEFORM_BINS)
  const channelCount = buffer.numberOfChannels
  for (let channel = 0; channel < channelCount; channel++) {
    const samples = buffer.getChannelData(channel)
    const sampleCount = samples.length
    if (sampleCount === 0) continue
    const scale = WAVEFORM_BINS / sampleCount
    for (let i = 0; i < sampleCount; i++) {
      const bin = Math.min(WAVEFORM_BINS - 1, (i * scale) | 0)
      const mag = Math.abs(samples[i]!)
      if (mag > peaks[bin]!) peaks[bin] = mag
    }
  }

  if (mode === "normalized") {
    let maxPeak = 0
    for (let i = 0; i < WAVEFORM_BINS; i++) {
      if (peaks[i]! > maxPeak) maxPeak = peaks[i]!
    }
    const bars: number[] = new Array(WAVEFORM_BINS)
    for (let i = 0; i < WAVEFORM_BINS; i++) {
      bars[i] = maxPeak > 0 ? Math.round((peaks[i]! / maxPeak) * 100) : 0
    }
    return bars
  }

  const bars: number[] = new Array(WAVEFORM_BINS)
  for (let i = 0; i < WAVEFORM_BINS; i++) {
    bars[i] = Math.min(100, Math.sqrt(peaks[i]!) * 100)
  }
  return bars
}

export function getCachedWaveformBars(
  id: SoundId,
  options: SoundOptions,
  mode: WaveformMode,
): readonly number[] | undefined {
  return getLru(waveformBarsCache, `${mode}:${makeKey(id, options)}`)
}

export async function loadSoundWaveformBars(
  id: SoundId,
  options: SoundOptions,
  mode: WaveformMode,
  signal: AbortSignal,
): Promise<readonly number[]> {
  const cacheKey = `${mode}:${makeKey(id, options)}`
  const cached = getLru(waveformBarsCache, cacheKey)
  if (cached) return cached

  const buffer = await loadSoundBuffer(id, options, signal)
  signal.throwIfAborted()
  const bars = extractWaveformBars(buffer, mode)
  setLru(waveformBarsCache, cacheKey, bars, MAX_WAVEFORM_CACHE)
  return bars
}
