"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import {
  pipiu,
  spatialFromInteraction,
  type Playback,
  type PlaybackState,
  type PlayResult,
  type SoundId,
  type SoundModule,
  type SoundOptions,
  type SpatialInteractionSource,
} from "@pipiu/core"
import { useOptionalPipiuStore } from "./context"

export type UseSoundState =
  "idle" | "starting" | Exclude<PlayResult["status"], "started"> | PlaybackState

function mergeOptions(
  defaults: SoundOptions | undefined,
  overrides: SoundOptions | undefined,
  source?: SpatialInteractionSource,
): SoundOptions | undefined {
  const merged: SoundOptions = { ...defaults, ...overrides }
  if (source && merged.spatial !== false) {
    const existing =
      merged.spatial && typeof merged.spatial === "object" ? merged.spatial : undefined
    if (
      !existing ||
      (existing.enabled !== false &&
        existing.mode !== "off" &&
        existing.x === undefined &&
        existing.y === undefined)
    ) {
      const coords = spatialFromInteraction(source, existing)
      if (coords) {
        merged.spatial = existing ? { ...coords, ...existing } : coords
      }
    }
  }
  return Object.keys(merged).length > 0 ? merged : undefined
}

export function useSound(sound: SoundId | SoundModule, defaultOptions?: SoundOptions) {
  const store = useOptionalPipiuStore()
  const mountedRef = useRef(true)
  const playbackRef = useRef<Playback | undefined>(undefined)
  const requestRef = useRef(0)
  const [state, setState] = useState<UseSoundState>("idle")
  const [playback, setPlayback] = useState<Playback | undefined>(undefined)
  const [lastResult, setLastResult] = useState<PlayResult | undefined>(undefined)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const stop = useCallback(() => {
    requestRef.current++
    playbackRef.current?.stop()
    playbackRef.current = undefined
    if (mountedRef.current) {
      setPlayback(undefined)
      setState("stopped")
    }
  }, [])

  const pause = useCallback(() => {
    const active = playbackRef.current
    if (!active) return "unavailable" as const
    const next = active.pause()
    if (next !== "unavailable" && mountedRef.current) setState(next)
    return next
  }, [])

  const resume = useCallback(async () => {
    const active = playbackRef.current
    if (!active) return "stopped" as const
    const pending = active.resume()
    if (mountedRef.current) setState(active.state)
    const next = await pending
    if (mountedRef.current && playbackRef.current === active) setState(next)
    return next
  }, [])

  const play = useCallback(
    async (overrides?: SoundOptions, source?: SpatialInteractionSource): Promise<PlayResult> => {
      const current = ++requestRef.current
      const merged = mergeOptions(defaultOptions, overrides, source)
      if (mountedRef.current) setState("starting")

      try {
        let result: PlayResult
        if (store) {
          const id = typeof sound === "string" ? sound : (sound.id as SoundId)
          result = await store.playCue(id, merged)
        } else if (typeof sound === "string") {
          result = await pipiu.play(sound, merged)
        } else {
          result = await sound.play(merged)
        }

        if (current !== requestRef.current) {
          if (result.status === "started") result.playback.stop()
          return { status: "cancelled" }
        }

        if (mountedRef.current) setLastResult(result)

        if (result.status === "started") {
          const handle = result.playback
          playbackRef.current = handle
          if (mountedRef.current) {
            setPlayback(handle)
            setState("playing")
          }
          void handle.finished.then((reason) => {
            if (playbackRef.current === handle) playbackRef.current = undefined
            if (mountedRef.current && current === requestRef.current) {
              setPlayback(undefined)
              setState(reason)
            }
          })
        } else if (mountedRef.current) {
          setPlayback(undefined)
          setState(result.status)
        }
        return result
      } catch {
        if (mountedRef.current && current === requestRef.current) {
          setPlayback(undefined)
          setState("failed")
        }
        return { status: "failed" }
      }
    },
    [defaultOptions, sound, store],
  )

  return {
    play,
    stop,
    pause,
    resume,
    isPlaying: state === "playing" || state === "starting" || state === "resuming",
    state,
    playback,
    lastResult,
  }
}
