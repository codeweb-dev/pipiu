import { useSyncExternalStore } from "react"
import type { DemoSoundTelemetry } from "../../lib/demo/types"

type Listener = () => void

let currentTelemetry: DemoSoundTelemetry | null = null
const listeners = new Set<Listener>()

export function recordDemoSound(entry: DemoSoundTelemetry) {
  currentTelemetry = entry
  for (const listener of listeners) listener()
}

export function clearDemoSoundTelemetry() {
  currentTelemetry = null
  for (const listener of listeners) listener()
}

function subscribe(listener: Listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  return currentTelemetry
}

function getServerSnapshot() {
  return null
}

export function useDemoSoundTelemetry(): DemoSoundTelemetry | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
