import type { Curve, Definition, Layer } from "../engine/definition"
import { bounds } from "../engine/settings"
import type { SpatialProfile } from "../engine/spatial"

export function preset<Id extends string, Category extends string>(
  category: Category,
  id: Id,
  name: string,
  description: string,
  tags: string[],
  duration: number,
  volume: number,
  [attack, decay, sustain, release]: [number, number, number, number],
  layers: Layer[],
  spatial: SpatialProfile,
): Definition & { id: Id; category: Category } {
  return {
    category,
    id,
    name,
    description,
    tags,
    defaults: { duration, volume, pitch: 1, attack, decay, sustain, release },
    parameters: { ...bounds, waveform: true as const },
    layers,
    spatial,
  }
}

export function tone(
  start: number,
  length: number,
  level: number,
  hz: number | Curve,
  source: "sine" | "triangle" = "sine",
): Layer {
  return {
    start,
    length,
    level,
    source,
    frequency:
      typeof hz === "number"
        ? [
            [0, hz],
            [1, hz],
          ]
        : hz,
  }
}

export function air(
  start: number,
  length: number,
  level: number,
  highpass: number,
  lowpass: number,
): Layer {
  return { start, length, level, source: "noise", highpass, lowpass }
}
