import { validate, type Definition, type Layer } from "../engine/definition"
import { bounds, settings, type SoundOptions } from "../engine/settings"

const tone: Layer = {
  start: 0,
  length: 1,
  level: 0.4,
  source: "sine",
  frequency: [
    [0, 440],
    [1, 440],
  ],
}

function test<const Id extends string>(
  id: Id,
  name: string,
  description: string,
  duration: number,
  layers: Layer[],
  options: SoundOptions = {},
) {
  return {
    id,
    name,
    description,
    category: "Diagnostic",
    tags: ["test"],
    defaults: settings(
      { duration, pitch: 1, volume: 0.7, attack: 5, decay: 30, sustain: 0.6, release: 40 },
      options,
    ),
    parameters: layers.some((l) => l.source !== "noise")
      ? { ...bounds, waveform: true as const }
      : bounds,
    layers,
  }
}

export const diagnostics = [
  test("test-sine", "Soft sine", "Steady 440 Hz with a rounded tail.", 500, [tone]),
  test("test-triangle", "Triangle", "Compare the brighter edge at the same pitch.", 500, [
    { ...tone, source: "triangle" },
  ]),
  test("test-sweep", "Bubble sweep", "A short rise and dip.", 150, [
    {
      ...tone,
      frequency: [
        [0, 290],
        [0.6, 680],
        [1, 490],
      ],
    },
  ]),
  test("test-harmonics", "Harmonic layers", "A fundamental with a quiet octave.", 500, [
    { ...tone, level: 0.32 },
    {
      ...tone,
      level: 0.08,
      frequency: [
        [0, 880],
        [1, 880],
      ],
      amplitude: [
        [0, 0],
        [0.1, 1],
        [0.45, 0.3],
        [1, 0],
      ],
    },
  ]),
  test("test-pair", "Two notes", "Pause between the low and high notes.", 1000, [
    { ...tone, level: 0.26, length: 0.44 },
    {
      ...tone,
      level: 0.26,
      start: 0.5,
      length: 0.5,
      frequency: [
        [0, 660],
        [1, 660],
      ],
    },
  ]),
  test("test-noise", "Filtered noise", "A brief seeded breath between two filters.", 200, [
    { source: "noise", start: 0, length: 1, level: 0.5, highpass: 350, lowpass: 2300 },
  ]),
  test(
    "test-swell",
    "Slow attack",
    "Compare with Soft sine to hear the longer fades.",
    500,
    [tone],
    { attack: 180, release: 220 },
  ),
  test("test-square", "Filtered square", "Low-pass filter softens the upper harmonics.", 400, [
    { ...tone, source: "square", level: 0.22, lowpass: 900 },
  ]),
] satisfies Definition[]

const ids = diagnostics.map((sound) => {
  validate(sound)
  return sound.id
})
if (new Set(ids).size !== ids.length) throw new RangeError("Duplicate sound ID")
export type SoundId = (typeof ids)[number]

export function resolve(id: SoundId, options: SoundOptions) {
  const sound = diagnostics[ids.indexOf(id)]
  if (!sound) throw new RangeError("Unknown sound ID: " + String(id))
  const config = settings(sound.defaults, options)
  if (config.waveform && !("waveform" in sound.parameters))
    throw new TypeError("Noise has no oscillator waveform")
  return { sound, config }
}
