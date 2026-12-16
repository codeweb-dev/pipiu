"use client"

import { createContext, useContext } from "react"
import type { createStore } from "./store"

export type PipiuStore = ReturnType<typeof createStore>

export const AudioContext = createContext<PipiuStore | null>(null)

export function useOptionalPipiuStore() {
  return useContext(AudioContext)
}
