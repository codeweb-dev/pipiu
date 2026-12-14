import type { Curve, Definition } from "./definition"
import type { Envelope, Settings } from "./settings"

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

function automate(param: AudioParam, points: Curve, start: number, length: number, scale: number) {
  for (const [time, value] of points) {
    if (time === 0) param.setValueAtTime(value * scale, start)
    else param.linearRampToValueAtTime(value * scale, start + time * length)
  }
}

function noise(ctx: BaseAudioContext, length: number) {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let seed = 12345
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    data[i] = seed / 2147483648 - 1
  }
  return buffer
}

export interface Recipe {
  sound: Definition
  config: Settings
}

export function schedule(
  ctx: BaseAudioContext,
  output: AudioNode,
  at: number,
  { sound, config }: Recipe,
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
      (layer.lowpass ?? 0) * filterPitch >= nyquist ||
      (layer.highpass ?? 0) * filterPitch >= nyquist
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
    for (const source of sources) source.stop(time)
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
      for (const layer of sound.layers) {
        const start = at + layer.start * duration
        const length = layer.length * duration
        let source: AudioBufferSourceNode | OscillatorNode
        if (layer.source === "noise") {
          source = ctx.createBufferSource()
          source.buffer = noise(ctx, length)
        } else {
          source = ctx.createOscillator()
          source.type = config.waveform ?? layer.source
          automate(source.frequency, layer.frequency, start, length, config.pitch)
        }
        nodes.push(source)
        let tail: AudioNode = source
        for (const type of ["highpass", "lowpass"] as const) {
          const hz = layer[type]
          if (hz === undefined) continue
          const filter = ctx.createBiquadFilter()
          nodes.push(filter)
          filter.type = type
          filter.frequency.value = layer.source === "noise" ? hz * config.pitch : hz
          filter.Q.value = -6
          tail.connect(filter)
          tail = filter
        }
        const gain = ctx.createGain()
        nodes.push(gain)
        automate(
          gain.gain,
          layer.amplitude ?? envelope(length, config),
          start,
          length,
          layer.level * config.volume,
        )
        tail.connect(gain).connect(output)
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
  const frames = Math.round(seconds(recipe.config.duration) * sampleRate)
  const ctx = new OfflineAudioContext(1, frames, sampleRate)
  const graph = schedule(ctx, ctx.destination, 0, recipe, () => {})
  try {
    return await ctx.startRendering()
  } finally {
    graph.disconnect()
  }
}
