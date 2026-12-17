import { useMemo, useSyncExternalStore } from "react"
import { catalog, validateSoundOptions, type SoundId, type SoundOptions } from "@pipiu/core"

const storageKey = "pipiu-playground"
const empty = Object.freeze({}) satisfies SoundOptions
let memory: string | undefined

function subscribe(update: () => void) {
  window.addEventListener("storage", update)
  window.addEventListener(storageKey, update)
  return () => {
    window.removeEventListener("storage", update)
    window.removeEventListener(storageKey, update)
  }
}

function read() {
  try {
    return memory ?? localStorage.getItem(storageKey) ?? ""
  } catch {
    return ""
  }
}

function restore(raw: string) {
  const edits: Partial<Record<SoundId, SoundOptions>> = {}
  try {
    const saved = JSON.parse(raw)
    if (saved?.version !== 1 || !saved.edits || typeof saved.edits !== "object") return edits
    for (const { id } of catalog) {
      if (!Object.hasOwn(saved.edits, id)) continue
      try {
        const options = validateSoundOptions(id, saved.edits[id])
        if (Object.keys(options).length) edits[id] = options
      } catch {
        // A damaged entry does not discard other saved presets.
      }
    }
  } catch {
    // Start from defaults when storage is missing or corrupted.
  }
  return edits
}

export function usePlaygroundEdits(id: SoundId): [SoundOptions, (next: SoundOptions) => void] {
  const raw = useSyncExternalStore(subscribe, read, () => "")
  const options = useMemo(() => restore(raw)[id] ?? empty, [raw, id])

  function update(next: SoundOptions) {
    const overrides = validateSoundOptions(id, next)
    const edits = restore(read())
    if (Object.keys(overrides).length) edits[id] = overrides
    else delete edits[id]
    const value = JSON.stringify({ version: 1, edits })
    try {
      localStorage.setItem(storageKey, value)
      memory = undefined
    } catch {
      memory = value
    }
    window.dispatchEvent(new Event(storageKey))
  }

  return [options, update]
}
