import { bounds, range, settings, type Settings } from "./settings"
import type { SpatialProfile } from "./spatial"

// Fractions of the layer's length, paired with Hz or linear gain.
export type Curve = readonly (readonly [number, number])[]
export type Layer = {
  start: number
  length: number
  level: number
  amplitude?: Curve
  lowpass?: number
  highpass?: number
} & (
  | { source: "sine" | "triangle" | "square"; frequency: Curve }
  | { source: "noise"; lowpass: number; frequency?: never }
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

function checkCurve(points: Curve, gain: boolean) {
  range("curve size", points.length, 2, 32)
  let previous = -1
  for (const [time, value] of points) {
    range("point time", time, 0, 1)
    if (time - previous < 0.001)
      throw new RangeError("Curve points must be separated by at least 0.001")
    previous = time
    range(gain ? "gain" : "frequency", value, gain ? 0 : 40, gain ? 1 : 4000)
    if (gain && (time < 0.05 || time > 0.95) && value !== 0)
      throw new RangeError("Amplitude must start and end at zero")
  }
  if (points[0]?.[0] !== 0 || previous !== 1) throw new RangeError("Curve must span the note")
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
  range("layer count", sound.layers.length, 1, 8)
  let sum = 0
  let end = 0
  for (const layer of sound.layers) {
    range("start", layer.start, 0, 1)
    range("length", layer.length, 0.1, 1)
    range("end", layer.start + layer.length, 0, 1)
    range("level", layer.level, 0, 1)
    sum += layer.level
    end = Math.max(end, layer.start + layer.length)
    if (layer.source === "noise") {
      if (layer.frequency !== undefined || layer.lowpass === undefined)
        throw new TypeError("Noise needs a low-pass filter and no oscillator pitch")
    } else {
      if (!["sine", "triangle", "square"].includes(layer.source) || !layer.frequency)
        throw new TypeError("Expected oscillator and frequency curve")
      checkCurve(layer.frequency, false)
    }
    if (layer.amplitude !== undefined) checkCurve(layer.amplitude, true)
    if (layer.lowpass !== undefined) range("lowpass", layer.lowpass, 40, 8000)
    if (layer.highpass !== undefined) range("highpass", layer.highpass, 20, 8000)
    if ((layer.highpass ?? 0) >= (layer.lowpass ?? Infinity))
      throw new RangeError("Invalid filter band")
  }
  if (end !== 1) throw new RangeError("The last note must reach the requested duration")
  range("combined level", sum, 0.001, 0.55)
  if (sound.maxVoices !== undefined) {
    range("maxVoices", sound.maxVoices, 1, 8)
    if (!Number.isInteger(sound.maxVoices)) throw new RangeError("maxVoices must be an integer")
  }
}
