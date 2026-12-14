import { expect, test, vi } from "vitest"
import manifest from "../package.json"

test("core loads in Node without creating audio or requiring a framework", async () => {
  expect(manifest).not.toHaveProperty("dependencies")
  expect(manifest).not.toHaveProperty("peerDependencies")
  const audio = vi.fn()
  vi.stubGlobal("AudioContext", audio)
  vi.stubGlobal("OfflineAudioContext", audio)
  try {
    await import("../src/index")
    expect(audio).not.toHaveBeenCalled()
  } finally {
    vi.unstubAllGlobals()
  }
})
