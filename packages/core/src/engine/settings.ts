import { spatialBounds, spatialDefaults, type SpatialMode, type SpatialOptions } from "./spatial"

export interface Configuration {
  volume: number
  muted: boolean
  maxPolyphony: number
  overlap: boolean
  spatial: boolean
  /** Spatial rendering mode: "hrtf" (default), "stereo", or "off". */
  spatialMode?: SpatialMode
}

export interface Envelope {
  /** Attack, decay and release in milliseconds. */
  attack: number
  decay: number
  sustain: number
  release: number
}

export interface Settings extends Envelope {
  volume: number
  pitch: number
  /** Total milliseconds including all tails. */
  duration: number
  /** Optional start delay in milliseconds (0-5000). */
  delay?: number
  waveform?: "sine" | "triangle"
  spatial?: boolean | SpatialOptions
}
export type SoundOptions = Partial<Settings>

export const defaults: Configuration = {
  volume: 0.4,
  muted: false,
  maxPolyphony: 4,
  overlap: false,
  spatial: true,
  spatialMode: "hrtf",
}

function isSpatialMode(value: unknown): value is SpatialMode {
  return value === "hrtf" || value === "stereo" || value === "off"
}

export function range(name: string, value: number, min: number, max: number) {
  if (!Number.isFinite(value) || value < min || value > max)
    throw new RangeError(`${name} must be a finite number in [${min}, ${max}]`)
}

export const bounds = {
  volume: [0, 1],
  pitch: [0.5, 2],
  duration: [40, 1000],
  attack: [0, 1000],
  decay: [0, 1000],
  sustain: [0, 1],
  release: [0, 1000],
} as const

function snapshot<T extends object>(input: T, allowed: object): T {
  if (
    !input ||
    typeof input !== "object" ||
    ![null, Object.prototype].includes(Object.getPrototypeOf(input))
  )
    throw new TypeError("Expected a plain settings object")
  for (const key of Reflect.ownKeys(input))
    if (!Object.hasOwn(allowed, key) || !Object.prototype.propertyIsEnumerable.call(input, key))
      throw new TypeError("Unsupported setting: " + String(key))
  return { ...input }
}

export function configure(current: Configuration, patch: Partial<Configuration>) {
  const next = { ...current, ...snapshot(patch, defaults) }
  range("volume", next.volume, 0, 1)
  range("maxPolyphony", next.maxPolyphony, 1, 8)
  if (!Number.isInteger(next.maxPolyphony)) throw new RangeError("maxPolyphony must be an integer")
  if (
    typeof next.muted !== "boolean" ||
    typeof next.overlap !== "boolean" ||
    typeof next.spatial !== "boolean"
  )
    throw new TypeError("muted, overlap and spatial must be boolean")
  if (!isSpatialMode(next.spatialMode))
    throw new TypeError("spatialMode must be hrtf, stereo, or off")
  return next
}

export function settings(base: Settings, patch: SoundOptions) {
  const result = {
    ...base,
    ...snapshot(patch, { ...bounds, delay: true, waveform: true, spatial: true }),
  }
  for (const key of Object.keys(bounds) as (keyof typeof bounds)[]) {
    const [min, max] = bounds[key]
    range(key, result[key], min, max)
  }
  if (Object.hasOwn(result, "delay")) {
    range("delay", result.delay!, 0, 5000)
  }
  if (
    Object.hasOwn(result, "waveform") &&
    result.waveform !== "sine" &&
    result.waveform !== "triangle"
  )
    throw new TypeError("waveform must be sine or triangle")
  if (Object.hasOwn(result, "spatial")) {
    const spatial = result.spatial
    if (typeof spatial !== "boolean") {
      const checked = snapshot(spatial as SpatialOptions, spatialDefaults)
      if (Object.hasOwn(checked, "enabled") && typeof checked.enabled !== "boolean")
        throw new TypeError("spatial.enabled must be boolean")
      if (Object.hasOwn(checked, "mode") && !isSpatialMode(checked.mode))
        throw new TypeError("spatial.mode must be hrtf, stereo, or off")
      for (const key of Object.keys(spatialBounds) as (keyof typeof spatialBounds)[]) {
        if (!Object.hasOwn(checked, key)) continue
        const [min, max] = spatialBounds[key]
        range(`spatial.${key}`, checked[key]!, min, max)
      }
      result.spatial = checked
    }
  }
  return result
}
