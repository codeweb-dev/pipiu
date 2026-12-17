"use client"

import { createContext, useContext, useLayoutEffect, useMemo, useRef, type ReactNode } from "react"
import { PipiuProvider, usePipiu } from "@pipiu/react"
import type { Configuration } from "@pipiu/core"
import { TooltipProvider } from "@pipiu/ui"
import { WEBSITE_DEFAULT_VOLUME } from "../lib/spatial"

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
}

const WebAudioActionsContext = createContext<WebAudioActions | null>(null)
const PreviewPlayingContext = createContext(false)

function WebAudioBridge({ children }: { children: ReactNode }) {
  const { play, playCue, setMutedWithCue, stop, pause, resume, configure, configuration, preview } =
    usePipiu()
  const configRef = useRef(configuration)
  useLayoutEffect(() => {
    configRef.current = configuration
  }, [configuration])

  const actions = useMemo<WebAudioActions>(
    () => ({
      play,
      playCue,
      setMutedWithCue,
      stop,
      pause,
      resume,
      configure,
      getConfiguration: () => configRef.current,
    }),
    [play, playCue, setMutedWithCue, stop, pause, resume, configure],
  )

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
