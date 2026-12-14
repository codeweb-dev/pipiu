import { expect, test } from "vitest"
import { type Configuration, type SoundOptions } from "../src"
import { validate, type Layer } from "../src/engine/definition"
import { envelope, seconds } from "../src/engine/schedule"
import { bounds } from "../src/engine/settings"
import { createDiagnostics, diagnostics, resolve } from "../src/presets/diagnostics"

test("configuration validates atomically and never requires audio", async () => {
  const engine = createDiagnostics()
  expect(engine.available()).toBe(false)
  expect(await engine.initialize()).toBe("unavailable")
  expect(engine.configuration).toEqual({
    volume: 0.4,
    muted: false,
    maxPolyphony: 4,
    overlap: false,
  })
  for (const patch of [
    null,
    [],
    false,
    new Date(),
    { pitch: 1 },
    { volume: NaN },
    { muted: 0 },
    { overlap: "true" },
    ...[0, -1, Infinity, 1.1, 9, NaN, "2"].map((maxPolyphony) => ({ maxPolyphony })),
  ])
    expect(() => engine.configure(patch as Partial<Configuration>)).toThrow()
  engine.configure({ volume: 0.6 })
  expect(() => engine.configure({ volume: 0, maxPolyphony: 10 })).toThrow()
  expect(engine.configuration.volume).toBe(0.6)
  expect(await engine.play("test-sine")).toEqual({ status: "unavailable" })
})

test("public input is strict before any allocation, including unsupported IDs and keys", () => {
  const engine = createDiagnostics()
  // @ts-expect-error Production presets are unavailable in the diagnostic registry.
  expect(() => engine.play("click")).toThrow(/Unknown sound/)
  for (const options of [
    null,
    [],
    new Date(),
    { frequency: 440 },
    { waveform: "square" },
    { waveform: undefined },
    { volume: "0.5" },
    { [Symbol()]: 1 },
  ]) {
    expect(() => engine.play("test-sine", options as SoundOptions)).toThrow()
  }
  expect(() => engine.play("test-noise", { waveform: "sine" })).toThrow(/Noise/)
  for (const [key, [min, max]] of Object.entries(bounds)) {
    for (const value of [NaN, Infinity, -Infinity, undefined, min - 0.01, max + 0.01]) {
      expect(() => engine.play("test-sine", { [key]: value })).toThrow(key)
    }
    for (const value of [min, max])
      expect(resolve("test-sine", { [key]: value }).config).toHaveProperty(key, value)
  }
})

test("unique definitions have bounded notes, gain, filters and strictly ordered curves", () => {
  expect(new Set(diagnostics.map((s) => s.id)).size).toBe(diagnostics.length)
  for (const s of diagnostics) validate(s)
  const base = diagnostics[0]!
  const layer = base.layers[0]!
  for (const edit of [
    { name: "" },
    { id: "123" },
    { tags: [] },
    { layers: [] },
    { layers: [layer, layer] },
    { defaults: { ...base.defaults, duration: 20 } },
  ])
    expect(() => validate({ ...base, ...edit })).toThrow()
  for (const patch of [
    { source: "sawtooth" },
    { source: "noise" },
    { length: NaN },
    { start: 0.5 },
    { length: 0 },
    { level: -1 },
    { lowpass: 0 },
    { highpass: 500, lowpass: 400 },
    {
      frequency: [
        [0, 440],
        [1, Infinity],
      ],
    },
    {
      frequency: [
        [0, 0],
        [1, 440],
      ],
    },
    {
      frequency: [
        [0, 440],
        [0, 220],
      ],
    },
    {
      amplitude: [
        [0, 1],
        [1, 0],
      ],
    },
    {
      amplitude: [
        [0, 0],
        [0.5, 2],
        [1, 0],
      ],
    },
  ])
    expect(() => validate({ ...base, layers: [{ ...layer, ...patch } as Layer] })).toThrow()
})

test("ADSR fits every note, retains both fades and holds sustain for remaining time", () => {
  expect(seconds(150)).toBe(0.15)
  const points = envelope(0.5, { attack: 5, decay: 30, sustain: 0.6, release: 40 })
  expect(points.map(([t]) => Math.round(t * 500))).toEqual([0, 5, 35, 460, 500])
  expect(points.map(([, v]) => v)).toEqual([0, 1, 0.6, 0.6, 0])
  for (const ms of [4, 40, 1000])
    for (const attack of [0, 1000])
      for (const decay of [0, 1000])
        for (const release of [0, 1000]) {
          const curve = envelope(seconds(ms), { attack, decay, sustain: 1, release })
          expect(curve[0]).toEqual([0, 0])
          expect(curve.at(-1)).toEqual([1, 0])
          expect(curve[1]![0] * ms).toBeGreaterThanOrEqual(Math.min(ms / 4, 2) - 1e-9)
          expect((1 - curve.at(-2)![0]) * ms).toBeGreaterThanOrEqual(Math.min(ms / 4, 2) - 1e-9)
          let previous = -1
          for (const [time, value] of curve) {
            expect(time).toBeGreaterThan(previous)
            expect(value).toBeGreaterThanOrEqual(0)
            expect(value).toBeLessThanOrEqual(1)
            previous = time
          }
        }
})
