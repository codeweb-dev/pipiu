import type { Curve, Definition, FilterValue, NoiseColor } from "./definition"
import type { Envelope, Settings } from "./settings"
import { createSpatialStage, neutralSpatialProfile, type ResolvedSpatial } from "./spatial"

export const seconds = (ms: number) => ms / 1000

// Reserve up to 2 ms at either end even if one requested stage dominates.
export function envelope(length: number, adsr: Envelope): Curve {
  const edge = Math.min(0.002, length / 4)
  const attack = Math.max(0, seconds(adsr.attack) - edge)
  const decay = Math.max(0.0005, seconds(adsr.decay))
  const release = Math.max(0, seconds(adsr.release) - edge)
  const scale = Math.min(1, (length - 2 * edge) / (attack + decay + release))
  const peak = (edge + attack * scale) / length
  const hold = peak + (decay * scale) / length
  const tail = 1 - (edge + release * scale) / length
  const points: [number, number][] = [
    [0, 0],
    [peak, 1],
    [hold, adsr.sustain],
  ]
  if (tail - hold > 1e-9) points.push([tail, adsr.sustain])
  return [...points, [1, 0]]
}

function automateFrequency(
  param: AudioParam,
  points: Curve,
  start: number,
  length: number,
  scale: number,
) {
  for (const [time, value] of points) {
    const target = Math.max(1, value * scale)
    if (time === 0) param.setValueAtTime(target, start)
    else if (typeof param.exponentialRampToValueAtTime === "function")
      param.exponentialRampToValueAtTime(target, start + time * length)
    else param.linearRampToValueAtTime(target, start + time * length)
  }
}

function automateFilter(
  param: AudioParam,
  value: FilterValue,
  start: number,
  length: number,
  scale: number,
) {
  if (typeof value === "number") {
    const target = Math.max(1, value * scale)
    if (typeof param.setValueAtTime === "function") param.setValueAtTime(target, start)
    else param.value = target
  } else {
    automateFrequency(param, value, start, length, scale)
  }
}

function maxFilterHz(value: FilterValue | undefined): number {
  if (value === undefined) return 0
  if (typeof value === "number") return value
  let max = 0
  for (const [, hz] of value) if (hz > max) max = hz
  return max
}

function automateAmplitude(
  param: AudioParam,
  points: Curve,
  start: number,
  length: number,
  scale: number,
) {
  for (let idx = 0; idx < points.length; idx++) {
    const [t1, v1] = points[idx]!
    if (idx === 0) {
      param.setValueAtTime(v1 * scale, start)
      continue
    }
    const [t0, v0] = points[idx - 1]!
    const dt = t1 - t0
    if (dt <= 0.002 || v1 === v0) {
      param.linearRampToValueAtTime(v1 * scale, start + t1 * length)
      continue
    }
    const steps = dt > 0.15 ? 8 : v1 < v0 ? 6 : 3
    for (let s = 1; s <= steps; s++) {
      const u = s / steps
      const t = t0 + dt * u
      const shaped =
        v1 < v0
          ? v1 + (v0 - v1) * Math.pow(1 - u, 2.2)
          : v0 + (v1 - v0) * (1 - Math.pow(1 - u, 1.4))
      param.linearRampToValueAtTime(shaped * scale, start + t * length)
    }
  }
}

function noise(ctx: BaseAudioContext, length: number, color: NoiseColor = "white", seed = 12345) {
  const frameCount = Math.max(1, Math.ceil(ctx.sampleRate * length))
  const buffer = ctx.createBuffer(1, frameCount, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let s = seed >>> 0
  let b0 = 0,
    b1 = 0,
    b2 = 0,
    b3 = 0,
    b4 = 0,
    b5 = 0,
    b6 = 0
  let brown = 0
  let sum = 0
  for (let i = 0; i < frameCount; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    const white = s / 2147483648 - 1
    let sample = white
    if (color === "pink") {
      b0 = 0.99886 * b0 + white * 0.0555179
      b1 = 0.99332 * b1 + white * 0.0750759
      b2 = 0.969 * b2 + white * 0.153852
      b3 = 0.8665 * b3 + white * 0.3104856
      b4 = 0.55 * b4 + white * 0.5329522
      b5 = -0.7616 * b5 - white * 0.016898
      sample = Math.tanh((b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.135)
      b6 = white * 0.115926
    } else if (color === "brown") {
      brown = (brown + 0.045 * white) / 1.045
      sample = Math.tanh(brown * 3.2)
    }
    data[i] = sample
    sum += sample
  }
  const mean = sum / frameCount
  for (let i = 0; i < frameCount; i++) data[i] = data[i]! - mean
  const fadeFrames = Math.min(Math.floor(ctx.sampleRate * 0.001), Math.floor(frameCount / 4))
  for (let i = 0; i < fadeFrames; i++) {
    const gain = i / fadeFrames
    data[i] = data[i]! * gain
    data[frameCount - 1 - i] = data[frameCount - 1 - i]! * gain
  }
  return buffer
}

export interface Recipe {
  sound: Definition
  config: Settings
  spatial?: ResolvedSpatial
}

export function schedule(
  ctx: BaseAudioContext,
  output: AudioNode,
  at: number,
  { sound, config, spatial }: Recipe,
  ended: () => void,
  buffer?: AudioBuffer,
  offset = 0,
) {
  const duration = seconds(config.duration)
  for (const layer of sound.layers) {
    const nyquist = ctx.sampleRate / 2
    const filterPitch = layer.source === "noise" ? config.pitch : 1
    if (
      layer.frequency?.some(([, hz]) => hz * config.pitch >= nyquist) ||
      maxFilterHz(layer.lowpass) * filterPitch >= nyquist ||
      maxFilterHz(layer.highpass) * filterPitch >= nyquist ||
      maxFilterHz(layer.bandpass) * filterPitch >= nyquist
    )
      throw new RangeError("Frequency exceeds the output sample rate limit")
  }
  const nodes: AudioNode[] = []
  const sources: AudioScheduledSourceNode[] = []
  let last: AudioScheduledSourceNode | undefined
  let end = -1
  function disconnect() {
    for (const source of sources) source.onended = null
    for (const node of nodes) node.disconnect()
  }
  function stop(time: number) {
    for (const source of sources) {
      try {
        source.stop(time)
      } catch {
        /* Source may already be stopped, ended, or unstarted in legacy implementations. */
      }
    }
  }
  try {
    if (buffer) {
      const source = ctx.createBufferSource()
      nodes.push(source)
      source.buffer = buffer
      source.connect(output)
      source.start(at, offset)
      sources.push(source)
      last = source
    } else {
      let target = output
      if (spatial) {
        const stage = createSpatialStage(
          ctx,
          output,
          at,
          duration,
          spatial,
          sound.spatial ?? neutralSpatialProfile,
        )
        nodes.push(...stage.nodes)
        target = stage.input
      }
      for (let layerIndex = 0; layerIndex < sound.layers.length; layerIndex++) {
        const layer = sound.layers[layerIndex]!
        const start = at + layer.start * duration
        const length = layer.length * duration
        let source: AudioBufferSourceNode | OscillatorNode
        if (layer.source === "noise") {
          source = ctx.createBufferSource()
          const seed = layer.seed ?? (layerIndex === 0 ? 12345 : 12345 + layerIndex * 7919)
          source.buffer = noise(ctx, length, layer.noiseColor ?? "white", seed)
        } else {
          source = ctx.createOscillator()
          source.type = config.waveform ?? layer.source
          automateFrequency(source.frequency, layer.frequency, start, length, config.pitch)
        }
        nodes.push(source)
        let tail: AudioNode = source
        for (const type of ["highpass", "bandpass", "lowpass"] as const) {
          const hz = layer[type]
          if (hz === undefined) continue
          const filter = ctx.createBiquadFilter()
          nodes.push(filter)
          filter.type = type
          filter.Q.value = type === "bandpass" ? (layer.q ?? 1.5) : 0
          automateFilter(
            filter.frequency,
            hz,
            start,
            length,
            layer.source === "noise" ? config.pitch : 1,
          )
          tail.connect(filter)
          tail = filter
        }
        const gain = ctx.createGain()
        nodes.push(gain)
        automateAmplitude(
          gain.gain,
          layer.amplitude ?? envelope(length, config),
          start,
          length,
          layer.level * config.volume,
        )
        tail.connect(gain).connect(target)
        source.start(start)
        sources.push(source)
        source.stop(start + length)
        if (start + length > end) {
          last = source
          end = start + length
        }
      }
    }
    if (!last) throw new Error("Empty schedule")
    last.onended = ended
    return { stop, disconnect }
  } catch (error) {
    stop(0)
    disconnect()
    throw error
  }
}

export async function render(recipe: Recipe, sampleRate: number) {
  const delaySec = seconds(recipe.config.delay ?? 0)
  const frames = Math.round((delaySec + seconds(recipe.config.duration)) * sampleRate)
  const channels = recipe.spatial ? 2 : 1
  const ctx = new OfflineAudioContext(channels, frames, sampleRate)
  const graph = schedule(ctx, ctx.destination, delaySec, recipe, () => {})
  try {
    return await ctx.startRendering()
  } finally {
    graph.disconnect()
  }
}
