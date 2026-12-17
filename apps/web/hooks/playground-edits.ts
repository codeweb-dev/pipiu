import { useCallback, useSyncExternalStore } from "react"
import { catalog, validateSoundOptions, type SoundId, type SoundOptions } from "@pipiu/core"

const storageKey = "pipiu-playground"
const PERSIST_DEBOUNCE_MS = 250
const empty: SoundOptions = Object.freeze({})
const serverEdits: Readonly<Partial<Record<SoundId, SoundOptions>>> = Object.freeze({})

let initialized = false
let cachedEdits: Partial<Record<SoundId, SoundOptions>> = {}
let persistTimer: number | undefined
let pendingValue: string | undefined
let lifecycleBound = false
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

function parseRaw(raw: string): Partial<Record<SoundId, SoundOptions>> {
  const edits: Partial<Record<SoundId, SoundOptions>> = {}
  if (!raw) return edits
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

function flushPendingPersist() {
  if (persistTimer !== undefined) {
    window.clearTimeout(persistTimer)
    persistTimer = undefined
  }
  if (pendingValue === undefined) return
  const toWrite = pendingValue
  pendingValue = undefined
  try {
    localStorage.setItem(storageKey, toWrite)
  } catch {
    /* Edits remain in memory for this visit. */
  }
}

function ensureLifecycleListeners() {
  if (lifecycleBound || typeof window === "undefined") return
  lifecycleBound = true
  window.addEventListener("pagehide", flushPendingPersist)
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushPendingPersist()
  })
  window.addEventListener("storage", (event) => {
    if (event.key !== storageKey) return
    pendingValue = undefined
    if (persistTimer !== undefined) {
      window.clearTimeout(persistTimer)
      persistTimer = undefined
    }
    cachedEdits = parseRaw(event.newValue ?? "")
    initialized = true
    emit()
  })
}

function getEditsSnapshot(): Readonly<Partial<Record<SoundId, SoundOptions>>> {
  if (!initialized && typeof window !== "undefined") {
    initialized = true
    ensureLifecycleListeners()
    try {
      cachedEdits = parseRaw(localStorage.getItem(storageKey) ?? "")
    } catch {
      cachedEdits = {}
    }
  }
  return cachedEdits
}

function subscribe(listener: () => void) {
  ensureLifecycleListeners()
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getServerEditsSnapshot() {
  return serverEdits
}

export function usePlaygroundEdits(id: SoundId): [SoundOptions, (next: SoundOptions) => void] {
  const allEdits = useSyncExternalStore(subscribe, getEditsSnapshot, getServerEditsSnapshot)
  const options = allEdits[id] ?? empty

  const update = useCallback(
    (next: SoundOptions) => {
      const overrides = validateSoundOptions(id, next)
      const current = getEditsSnapshot()
      const nextEdits: Partial<Record<SoundId, SoundOptions>> = { ...current }
      if (Object.keys(overrides).length) nextEdits[id] = overrides
      else delete nextEdits[id]
      cachedEdits = nextEdits
      emit()

      if (typeof window !== "undefined") {
        pendingValue = JSON.stringify({ version: 1, edits: nextEdits })
        if (persistTimer !== undefined) window.clearTimeout(persistTimer)
        persistTimer = window.setTimeout(flushPendingPersist, PERSIST_DEBOUNCE_MS)
      }
    },
    [id],
  )

  return [options, update]
}
