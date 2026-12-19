"use client"

import { useEffect, useRef, type ReactNode, type SyntheticEvent } from "react"
import { PipiuProvider, usePipiu, type PreviewSettings } from "@pipiu/react"
import {
  pipiu,
  spatialFromInteraction,
  type Configuration,
  type SoundId,
  type SoundModule,
  type SoundOptions,
} from "@pipiu/core"

export {
  PipiuProvider,
  SoundButton,
  SoundTrigger,
  usePipiu,
  usePipiuControls,
  useSound,
  type CueOptions,
  type PipiuStore,
  type Preview,
  type PreviewSettings,
  type SoundButtonProps,
  type SoundTriggerProps,
  type UseSoundState,
} from "@pipiu/react"

export function isServer() {
  return typeof window === "undefined"
}

export function isBrowser() {
  return typeof window !== "undefined"
}

export interface PipiuNextProviderProps {
  children: ReactNode
  defaults?: Partial<PreviewSettings>
  storageKey?: string
  pathname?: string | null
  stopOnRouteChange?: boolean
}

function readStoredSettings(storageKey: string): Partial<PreviewSettings> | undefined {
  if (isServer()) return undefined
  try {
    const raw = window.localStorage.getItem(storageKey)
    if (!raw) return undefined
    const parsed = JSON.parse(raw) as Partial<PreviewSettings>
    const patch: Partial<Pick<Configuration, "volume" | "muted" | "spatial">> = {}
    if (typeof parsed.muted === "boolean") patch.muted = parsed.muted
    if (
      typeof parsed.volume === "number" &&
      Number.isFinite(parsed.volume) &&
      parsed.volume >= 0 &&
      parsed.volume <= 1
    ) {
      patch.volume = parsed.volume
    }
    if (typeof parsed.spatial === "boolean") patch.spatial = parsed.spatial
    return Object.keys(patch).length > 0 ? patch : undefined
  } catch {
    return undefined
  }
}

function NextLifecycleBridge({
  children,
  storageKey,
  pathname,
  stopOnRouteChange = true,
}: Omit<PipiuNextProviderProps, "defaults">) {
  const { configuration, configure, stop } = usePipiu()
  const hydratedRef = useRef(false)
  const previousPathRef = useRef(pathname)

  useEffect(() => {
    if (!storageKey || isServer()) {
      hydratedRef.current = true
      return
    }
    const stored = readStoredSettings(storageKey)
    if (stored) configure(stored)
    hydratedRef.current = true
  }, [configure, storageKey])

  useEffect(() => {
    if (!storageKey || !hydratedRef.current || isServer()) return
    try {
      const payload: PreviewSettings = {
        volume: configuration.volume,
        muted: configuration.muted,
        spatial: configuration.spatial,
      }
      window.localStorage.setItem(storageKey, JSON.stringify(payload))
    } catch {
      /* Storage may be unavailable in private browsing or restricted contexts. */
    }
  }, [configuration.muted, configuration.spatial, configuration.volume, storageKey])

  useEffect(() => {
    if (!stopOnRouteChange) {
      previousPathRef.current = pathname
      return
    }
    if (previousPathRef.current !== pathname) {
      previousPathRef.current = pathname
      stop()
    }
  }, [pathname, stop, stopOnRouteChange])

  return <>{children}</>
}

export function PipiuNextProvider({
  children,
  defaults,
  storageKey,
  pathname,
  stopOnRouteChange = true,
}: PipiuNextProviderProps) {
  return (
    <PipiuProvider defaults={defaults}>
      <NextLifecycleBridge
        storageKey={storageKey}
        pathname={pathname}
        stopOnRouteChange={stopOnRouteChange}
      >
        {children}
      </NextLifecycleBridge>
    </PipiuProvider>
  )
}

export function createNextSoundHandler(
  sound: SoundId | SoundModule,
  options?: SoundOptions,
  spatialFromEvent = true,
) {
  return (event?: Event | SyntheticEvent) => {
    if (isServer()) return
    const native = event && "nativeEvent" in event ? event.nativeEvent : event
    const existingSpatial =
      options?.spatial && typeof options.spatial === "object" ? options.spatial : undefined
    const skipSpatial =
      !spatialFromEvent ||
      options?.spatial === false ||
      existingSpatial?.enabled === false ||
      existingSpatial?.mode === "off"
    const coords = !skipSpatial ? spatialFromInteraction(native) : undefined
    const merged: SoundOptions | undefined = coords
      ? {
          ...options,
          spatial: existingSpatial ? { ...coords, ...existingSpatial } : coords,
        }
      : options
    if (typeof sound === "string") void pipiu.play(sound, merged)
    else void sound.play(merged)
  }
}
