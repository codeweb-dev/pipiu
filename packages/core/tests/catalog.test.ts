import { expect, test } from "vitest"
import { readFileSync } from "node:fs"
import { catalog, pipiu } from "../src"
import { resolve } from "../src/presets/registry"
import { bounds } from "../src/engine/settings"
import { validate } from "../src/engine/definition"

test("production IDs, descriptions, categories, tags and timing match the approved briefs", () => {
  const rows = readFileSync(new URL("../../../docs/SOUND_GUIDELINES.md", import.meta.url), "utf8")
    .split("\n")
    .filter((row) => /^\| \w+ \| [a-z-]+ \| \d+ \|/.test(row))
  expect(catalog).toHaveLength(24)
  expect(
    catalog.map((s) => [
      s.category,
      s.id,
      String(s.defaults.duration),
      s.description,
      s.tags.join(", "),
    ]),
  ).toEqual(rows.map((row) => row.split(" | ").map((value) => value.replace(/^\| | \|$/g, ""))))
  expect(new Set(catalog.map((s) => s.name)).size).toBe(24)
  // @ts-expect-error Internal fixtures are excluded from the production ID union.
  expect(() => pipiu.play("test-sine")).toThrow(RangeError)
})

test.each(catalog)("$id has bounded layers, protected metadata and editable tones", (s) => {
  const { sound, config } = resolve(s.id, {})
  validate(sound)
  expect(sound.layers.some((layer) => layer.frequency && !layer.amplitude)).toBe(true)
  expect(config).toEqual(s.defaults)
  expect(s).not.toHaveProperty("layers")
  expect(Object.isFrozen(s.defaults)).toBe(true)
  for (const [key, limits] of Object.entries(bounds)) {
    expect(s.parameters[key as keyof typeof bounds]).toEqual(limits)
    for (const value of limits)
      expect(resolve(s.id, { [key]: value }).config).toHaveProperty(key, value)
    expect(() => pipiu.play(s.id, { [key]: limits[1] + 0.01 })).toThrow(RangeError)
  }
  for (const waveform of s.parameters.waveform)
    expect(resolve(s.id, { waveform }).config.waveform).toBe(waveform)
})
