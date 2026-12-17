import { renderSound, type SoundId, type SoundOptions } from "@pipiu/core"

const buffers = new Map<string, AudioBuffer>()
let rendering = Promise.resolve()

export function loadSoundBuffer(id: SoundId, options: SoundOptions, signal: AbortSignal) {
  const key = JSON.stringify([id, options])
  // Serialize native renders and skip obsolete work before allocating a context.
  const job = rendering.then(async () => {
    signal.throwIfAborted()
    const cached = buffers.get(key)
    if (cached) return cached
    const buffer = await renderSound(id, options)
    if (buffers.size === 8) buffers.delete(buffers.keys().next().value!)
    buffers.set(key, buffer)
    return buffer
  })
  rendering = job.then(
    () => {},
    () => {},
  )
  return job
}
