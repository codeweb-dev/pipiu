// Exercise the actual ESM entry points from the consumer's workspace.
for (const name of [
  "window",
  "document",
  "AudioContext",
  "OfflineAudioContext",
  "webkitAudioContext",
]) {
  Object.defineProperty(globalThis, name, {
    get() {
      throw new Error("Browser global accessed on import: " + name)
    },
  })
}
for (const name of [
  "pipiu",
  "pipiu/sounds",
  "pipiu/sounds/bubble",
  "@pipiu/icons",
  "@pipiu/icons/svg",
  "@pipiu/react",
]) {
  await import(name)
}
await import("../../../packages/next/dist/index.js")
export {}
