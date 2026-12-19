"use client"

import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react"
import { PipiuProvider, usePipiu } from "@pipiu/react"
import type { Configuration } from "@pipiu/core"
import { TooltipProvider } from "@pipiu/ui"
import { WEBSITE_DEFAULT_VOLUME, applySpatialConfig } from "../lib/spatial"

type PipiuValue = ReturnType<typeof usePipiu>

export interface WebAudioActions {
  play: PipiuValue["play"]
  playCue: PipiuValue["playCue"]
  setMutedWithCue: PipiuValue["setMutedWithCue"]
  stop: PipiuValue["stop"]
  pause: PipiuValue["pause"]
  resume: PipiuValue["resume"]
  configure: PipiuValue["configure"]
  getConfiguration: () => Readonly<Configuration>
  isMediaPlaybackActive: () => boolean
  beginMediaPlayback: (onInterrupt?: () => void) => () => void
  pauseActiveMedia: () => void
  onMediaPlaybackStart: (listener: () => void) => () => void
}

const WebAudioActionsContext = createContext<WebAudioActions | null>(null)
const PreviewPlayingContext = createContext(false)

function noop() {}

function WebAudioBridge({ children }: { children: ReactNode }) {
  const { play, playCue, setMutedWithCue, stop, pause, resume, configure, configuration, preview } =
    usePipiu()
  const configRef = useRef(configuration)
  const mediaSessionsRef = useRef(new Map<symbol, () => void>())
  const mediaStartListenersRef = useRef(new Set<() => void>())
  const lastPreviewRequestRef = useRef<number | undefined>(undefined)

  useLayoutEffect(() => {
    configRef.current = configuration
  }, [configuration])

  useEffect(() => {
    if (!preview || preview.request === lastPreviewRequestRef.current) return
    lastPreviewRequestRef.current = preview.request
    if (preview.state !== "starting" && preview.state !== "playing") return
    if (mediaSessionsRef.current.size === 0) return
    for (const onInterrupt of [...mediaSessionsRef.current.values()]) {
      onInterrupt()
    }
  }, [preview])

  const actions = useMemo<WebAudioActions>(() => {
    const pauseActiveMedia = () => {
      if (mediaSessionsRef.current.size === 0) return
      for (const onInterrupt of [...mediaSessionsRef.current.values()]) {
        onInterrupt()
      }
    }

    const playWithMediaCheck: PipiuValue["play"] = (id, options) => {
      pauseActiveMedia()
      return play(id, options)
    }

    const playCueWithMediaCheck: PipiuValue["playCue"] = (id, options, cueOptions) => {
      pauseActiveMedia()
      const resolvedSpatial = applySpatialConfig(options?.spatial, configRef.current)
      const nextOptions =
        options !== undefined
          ? { ...options, spatial: resolvedSpatial }
          : resolvedSpatial === false
            ? { spatial: false as const }
            : { spatial: resolvedSpatial }
      return playCue(id, nextOptions, cueOptions)
    }

    const setMutedWithConfig: PipiuValue["setMutedWithCue"] = (nextMuted, options) => {
      const resolvedSpatial = applySpatialConfig(options?.spatial, configRef.current)
      const nextOptions =
        options !== undefined
          ? { ...options, spatial: resolvedSpatial }
          : resolvedSpatial === false
            ? { spatial: false as const }
            : { spatial: resolvedSpatial }
      return setMutedWithCue(nextMuted, nextOptions)
    }

    return {
      play: playWithMediaCheck,
      playCue: playCueWithMediaCheck,
      setMutedWithCue: setMutedWithConfig,
      stop,
      pause,
      resume,
      configure,
      getConfiguration: () => configRef.current,
      isMediaPlaybackActive: () => mediaSessionsRef.current.size > 0,
      beginMediaPlayback: (onInterrupt?: () => void) => {
        const token = Symbol("media-playback")
        mediaSessionsRef.current.set(token, onInterrupt ?? noop)
        stop()
        for (const listener of [...mediaStartListenersRef.current]) {
          listener()
        }
        return () => {
          mediaSessionsRef.current.delete(token)
        }
      },
      pauseActiveMedia,
      onMediaPlaybackStart: (listener: () => void) => {
        mediaStartListenersRef.current.add(listener)
        return () => {
          mediaStartListenersRef.current.delete(listener)
        }
      },
    }
  }, [play, playCue, setMutedWithCue, stop, pause, resume, configure])

  const isPlaying = preview?.state === "playing"

  return (
    <WebAudioActionsContext.Provider value={actions}>
      <PreviewPlayingContext.Provider value={isPlaying}>{children}</PreviewPlayingContext.Provider>
    </WebAudioActionsContext.Provider>
  )
}

export function useWebAudioActions(): WebAudioActions {
  const ctx = useContext(WebAudioActionsContext)
  if (!ctx) throw new Error("useWebAudioActions requires Providers")
  return ctx
}

export function useIsPreviewPlaying(): boolean {
  return useContext(PreviewPlayingContext)
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider delayDuration={300}>
      <PipiuProvider defaults={{ volume: WEBSITE_DEFAULT_VOLUME }}>
        <WebAudioBridge>{children}</WebAudioBridge>
      </PipiuProvider>
    </TooltipProvider>
  )
}
