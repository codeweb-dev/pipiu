import { expect, test, vi } from "vitest"
import { catalog, encodeWav, renderSound, validateSoundOptions, type SampleRate } from "../src"

const buffer = (samples: number[], sampleRate = 44100) => ({
  sampleRate,
  numberOfChannels: 1,
  getChannelData: () => Float32Array.from(samples),
})

test("mono 16-bit little-endian WAV encodes exactly and bounds signed samples", () => {
  const data = encodeWav(buffer([-2, -0.5, 0, 0.5, 2], 48000))
  const view = new DataView(data)
  const bytes = Buffer.from(data)
  expect(bytes.toString("ascii", 0, 4)).toBe("RIFF")
  expect(view.getUint32(4, true)).toBe(data.byteLength - 8)
  expect(bytes.toString("ascii", 8, 16)).toBe("WAVEfmt ")
  expect(view.getUint32(16, true)).toBe(16)
  expect(view.getUint16(20, true)).toBe(1)
  expect(view.getUint16(22, true)).toBe(1)
  expect(view.getUint32(24, true)).toBe(48000)
  expect(view.getUint32(28, true)).toBe(96000)
  expect(view.getUint16(32, true)).toBe(2)
  expect(view.getUint16(34, true)).toBe(16)
  expect(bytes.toString("ascii", 36, 40)).toBe("data")
  expect(view.getUint32(40, true)).toBe(10)
  expect(Array.from({ length: 5 }, (_, i) => view.getInt16(44 + i * 2, true))).toEqual([
    -32768, -16384, 0, 16384, 32767,
  ])
  expect(() => encodeWav(buffer([NaN]))).toThrow(/Nonfinite/)
  expect(() => encodeWav(buffer([]))).toThrow(/length/)
  expect(() => encodeWav({ ...buffer([0]), numberOfChannels: 2 })).toThrow(/mono/)
})

test("canonical overrides share catalog validation without allocating audio", async () => {
  const offline = vi.fn()
  vi.stubGlobal("OfflineAudioContext", offline)
  try {
    const bubble = catalog.find(({ id }) => id === "bubble")!
    expect(validateSoundOptions("bubble", bubble.defaults)).toEqual({})
    expect(validateSoundOptions("bubble", { duration: 40, attack: 1000, pitch: 1 })).toEqual({
      duration: 40,
      attack: 1000,
    })
    expect(() => validateSoundOptions("bubble", { pitch: 5 })).toThrow(RangeError)
    await expect(renderSound("bubble", { duration: Infinity })).rejects.toThrow(RangeError)
    await expect(renderSound("bubble", {}, 8000 as SampleRate)).rejects.toThrow(/sample rate/)
    expect(offline).not.toHaveBeenCalled()
  } finally {
    vi.unstubAllGlobals()
  }
  await expect(renderSound("bubble")).rejects.toThrow(/Offline audio is unavailable/)
})
