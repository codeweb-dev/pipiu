import { bounds, range, settings, type Settings } from "./settings"
import type { SpatialProfile } from "./spatial"

// Fractions of the layer's length, paired with Hz or linear gain.
export type Curve = readonly (readonly [number, number])[]
export type FilterValue = number | Curve
export type NoiseColor = "white" | "pink" | "brown"
export type Layer = {
  start: number
  length: number
  level: number
  amplitude?: Curve
  lowpass?: FilterValue
  highpass?: FilterValue
  bandpass?: FilterValue
  q?: number
} & (
  | { source: "sine" | "triangle" | "square"; frequency: Curve }
  | {
      source: "noise"
      lowpass?: FilterValue
      bandpass?: FilterValue
      noiseColor?: NoiseColor
      seed?: number
      frequency?: never
    }
)

export interface Definition {
  id: string
  name: string
  description: string
  category: string
  tags: readonly string[]
  defaults: Settings
  parameters: typeof bounds & { waveform?: true }
  layers: readonly Layer[]
  spatial?: SpatialProfile
  maxVoices?: number
}

function checkCurve(points: Curve, gain: boolean, minHz = 40, maxHz = 5200) {
  range("curve size", points.length, 2, 32)
  let previous = -1
  for (const [time, value] of points) {
    range("point time", time, 0, 1)
    if (time - previous < 0.001)
      throw new RangeError("Curve points must be separated by at least 0.001")
    previous = time
    range(gain ? "gain" : "frequency", value, gain ? 0 : minHz, gain ? 1 : maxHz)
  }
  if (points[0]?.[0] !== 0 || previous !== 1) throw new RangeError("Curve must span the note")
  if (gain && (points[0]?.[1] !== 0 || points.at(-1)?.[1] !== 0))
    throw new RangeError("Amplitude must start and end at zero")
}

function checkFilter(name: string, value: FilterValue, minHz: number, maxHz: number) {
  if (typeof value === "number") range(name, value, minHz, maxHz)
  else checkCurve(value, false, minHz, maxHz)
}

export function validate(sound: Definition) {
  if (
    !/^[a-z][a-z0-9-]*$/.test(sound.id) ||
    ![sound.id, sound.name, sound.description, sound.category, ...sound.tags].every(
      (s) => typeof s === "string" && s.trim(),
    ) ||
    !Array.isArray(sound.tags) ||
    !sound.tags.length
  )
    throw new TypeError("Invalid sound metadata")
  settings(sound.defaults, sound.defaults)
  range("layer count", sound.layers.length, 1, 10)
  let sum = 0
  let end = 0
  for (const layer of sound.layers) {
    range("start", layer.start, 0, 1)
    range("length", layer.length, 0.03, 1)
    range("end", layer.start + layer.length, 0, 1)
    range("level", layer.level, 0, 1)
    sum += layer.level
    end = Math.max(end, layer.start + layer.length)
    if (layer.source === "noise") {
      if (
        layer.frequency !== undefined ||
        (layer.lowpass === undefined && layer.bandpass === undefined)
      )
        throw new TypeError("Noise needs a low-pass or band-pass filter and no oscillator pitch")
      if (layer.noiseColor !== undefined && !["white", "pink", "brown"].includes(layer.noiseColor))
        throw new TypeError("Invalid noise color")
      if (
        layer.seed !== undefined &&
        (!Number.isFinite(layer.seed) || !Number.isInteger(layer.seed))
      )
        throw new TypeError("Noise seed must be an integer")
    } else {
      if (!["sine", "triangle", "square"].includes(layer.source) || !layer.frequency)
        throw new TypeError("Expected oscillator and frequency curve")
      checkCurve(layer.frequency, false)
    }
    if (layer.amplitude !== undefined) checkCurve(layer.amplitude, true)
    if (layer.lowpass !== undefined) checkFilter("lowpass", layer.lowpass, 40, 8000)
    if (layer.highpass !== undefined) checkFilter("highpass", layer.highpass, 20, 8000)
    if (layer.bandpass !== undefined) checkFilter("bandpass", layer.bandpass, 80, 8000)
    if (layer.q !== undefined) range("q", layer.q, 0.3, 8)
    if (
      typeof layer.highpass === "number" &&
      typeof layer.lowpass === "number" &&
      layer.highpass >= layer.lowpass
    )
      throw new RangeError("Invalid filter band")
  }
  if (end !== 1) throw new RangeError("The last note must reach the requested duration")
  range("combined level", sum, 0.001, 0.75)
  if (sound.maxVoices !== undefined) {
    range("maxVoices", sound.maxVoices, 1, 8)
    if (!Number.isInteger(sound.maxVoices)) throw new RangeError("maxVoices must be an integer")
  }
}
