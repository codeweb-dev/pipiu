"use client"

import { useCallback, type PointerEvent, type SyntheticEvent } from "react"
import { spatialFromScreen, type SoundId } from "@pipiu/core"
import { useWebAudioActions } from "../providers"
import {
  WEBSITE_DEFAULT_VOLUME,
  savePreviewPreferences,
  spatialFromEvent,
  type SpatialSource,
} from "../../lib/spatial"
import { recordDemoSound } from "./sound-telemetry"

interface SoundProfile {
  volume: number
  distance: number
  intensity: number
}

const DEMO_SOUND_PROFILES: Record<SoundId, SoundProfile> = {
  click: { volume: 0.46, distance: 0.18, intensity: 0.72 },
  tap: { volume: 0.46, distance: 0.18, intensity: 0.72 },
  hover: { volume: 0.24, distance: 0.26, intensity: 0.6 },
  pop: { volume: 0.54, distance: 0.18, intensity: 0.76 },
  success: { volume: 0.7, distance: 0.18, intensity: 0.76 },
  error: { volume: 0.62, distance: 0.18, intensity: 0.74 },
  warning: { volume: 0.64, distance: 0.18, intensity: 0.76 },
  complete: { volume: 0.74, distance: 0.18, intensity: 0.78 },
  open: { volume: 0.54, distance: 0.2, intensity: 0.76 },
  close: { volume: 0.5, distance: 0.2, intensity: 0.76 },
  back: { volume: 0.52, distance: 0.18, intensity: 0.78 },
  swipe: { volume: 0.62, distance: 0.18, intensity: 0.8 },
  "toggle-on": { volume: 0.52, distance: 0.18, intensity: 0.76 },
  "toggle-off": { volume: 0.48, distance: 0.18, intensity: 0.76 },
  select: { volume: 0.48, distance: 0.18, intensity: 0.74 },
  deselect: { volume: 0.42, distance: 0.2, intensity: 0.72 },
  sparkle: { volume: 0.68, distance: 0.18, intensity: 0.8 },
  bubble: { volume: 0.58, distance: 0.18, intensity: 0.76 },
  heart: { volume: 0.64, distance: 0.18, intensity: 0.78 },
  achievement: { volume: 0.76, distance: 0.18, intensity: 0.8 },
  notification: { volume: 0.66, distance: 0.2, intensity: 0.78 },
  send: { volume: 0.58, distance: 0.18, intensity: 0.76 },
  receive: { volume: 0.62, distance: 0.2, intensity: 0.78 },
  message: { volume: 0.6, distance: 0.18, intensity: 0.76 },
}

const HOVER_COOLDOWN_MS = 165
const SAME_TARGET_HOVER_COOLDOWN_MS = 380
const POST_ACTION_HOVER_QUIET_MS = 240
const SAME_CUE_COOLDOWN_MS = 45

const handledEvents = new WeakSet<Event>()
const lastHoverByTarget = new WeakMap<EventTarget, number>()
let lastHoverAt = 0
let lastActionAt = 0
let lastCueId: SoundId | undefined
let lastCueAt = 0

export type DemoSpatialInput = SpatialSource | SyntheticEvent<Element>

function extractNativeEvent(source: DemoSpatialInput): Event | null {
  if (!source || typeof source !== "object") return null
  if ("nativeEvent" in source && source.nativeEvent instanceof Event) {
    return source.nativeEvent
  }
  if (source instanceof Event) return source
  return null
}

function toSpatialSource(source: DemoSpatialInput): SpatialSource {
  if (!source) return undefined
  if (typeof Element !== "undefined" && source instanceof Element) return source
  if (typeof source === "object" && "nativeEvent" in source) {
    const native = source.nativeEvent
    if (
      native &&
      "clientX" in native &&
      typeof (native as MouseEvent).clientX === "number" &&
      typeof (native as MouseEvent).clientY === "number"
    ) {
      const m = native as MouseEvent
      return {
        clientX: m.clientX,
        clientY: m.clientY,
        currentTarget: source.currentTarget,
      }
    }
    return { currentTarget: source.currentTarget }
  }
  return source as SpatialSource
}

export function useDemoSound(options?: { hoverEnabled?: boolean; celebrationsEnabled?: boolean }) {
  const { playCue, setMutedWithCue, configure, getConfiguration, isMediaPlaybackActive } =
    useWebAudioActions()
  const hoverEnabled = options?.hoverEnabled ?? true
  const celebrationsEnabled = options?.celebrationsEnabled ?? true

  const playSound = useCallback(
    (
      id: SoundId,
      source?: DemoSpatialInput,
      meta?: { label?: string; force?: boolean; xOverride?: number },
    ) => {
      if (isMediaPlaybackActive()) return
      if (!celebrationsEnabled && (id === "achievement" || id === "sparkle") && !meta?.force) {
        return
      }

      const nativeEvent = extractNativeEvent(source)
      if (nativeEvent) {
        if (handledEvents.has(nativeEvent)) return
        handledEvents.add(nativeEvent)
      }

      const now = Date.now()
      if (!meta?.force && id === lastCueId && now - lastCueAt < SAME_CUE_COOLDOWN_MS) return
      lastCueId = id
      lastCueAt = now
      if (id !== "hover") lastActionAt = now

      const cfg = getConfiguration()
      const profile = DEMO_SOUND_PROFILES[id]
      const spatial =
        meta?.xOverride !== undefined
          ? {
              x: meta.xOverride,
              y: 0,
              distance: profile.distance,
              intensity: profile.intensity,
            }
          : spatialFromEvent(toSpatialSource(source), {
              distance: profile.distance,
              intensity: profile.intensity,
            })

      recordDemoSound({
        soundId: id,
        label: meta?.label ?? id,
        x: spatial.x ?? 0,
        y: spatial.y ?? 0,
        at: now,
      })

      if (cfg.muted || cfg.volume === 0) return

      void playCue(id, { volume: profile.volume, spatial }).catch(() => {})
    },
    [celebrationsEnabled, getConfiguration, isMediaPlaybackActive, playCue],
  )

  const playAtCoordinates = useCallback(
    (id: SoundId, clientX: number, clientY: number, label?: string) => {
      if (isMediaPlaybackActive()) return
      const now = Date.now()
      lastCueId = id
      lastCueAt = now
      lastActionAt = now

      const cfg = getConfiguration()
      const profile = DEMO_SOUND_PROFILES[id]
      const spatial = spatialFromScreen(
        { clientX, clientY },
        { distance: profile.distance, intensity: profile.intensity },
      )

      recordDemoSound({
        soundId: id,
        label: label ?? id,
        x: spatial.x ?? 0,
        y: spatial.y ?? 0,
        at: now,
      })

      if (cfg.muted || cfg.volume === 0) return
      void playCue(id, { volume: profile.volume, spatial }).catch(() => {})
    },
    [getConfiguration, isMediaPlaybackActive, playCue],
  )

  const onSoftHover = useCallback(
    (event: PointerEvent<HTMLElement>, label = "Soft hover") => {
      if (!hoverEnabled) return
      if (event.pointerType && event.pointerType !== "mouse") return
      if (isMediaPlaybackActive()) return
      const cfg = getConfiguration()
      if (cfg.muted || cfg.volume === 0) return

      const target = event.currentTarget
      const now = Date.now()
      if (now - lastHoverAt < HOVER_COOLDOWN_MS) return
      if (now - lastActionAt < POST_ACTION_HOVER_QUIET_MS) return
      const targetLastAt = lastHoverByTarget.get(target)
      if (targetLastAt !== undefined && now - targetLastAt < SAME_TARGET_HOVER_COOLDOWN_MS) return
      lastHoverAt = now
      lastHoverByTarget.set(target, now)

      const profile = DEMO_SOUND_PROFILES.hover
      const spatial = spatialFromEvent(event, {
        distance: profile.distance,
        intensity: profile.intensity,
      })

      recordDemoSound({
        soundId: "hover",
        label,
        x: spatial.x ?? 0,
        y: spatial.y ?? 0,
        at: now,
      })

      void playCue("hover", { volume: profile.volume, spatial }, { requireUnlocked: true }).catch(
        () => {},
      )
    },
    [getConfiguration, hoverEnabled, isMediaPlaybackActive, playCue],
  )

  const toggleMute = useCallback(
    (nextOn: boolean, source?: DemoSpatialInput) => {
      lastActionAt = Date.now()
      const currentVolume = getConfiguration().volume
      const nextVolume = nextOn
        ? currentVolume > 0
          ? currentVolume
          : WEBSITE_DEFAULT_VOLUME
        : currentVolume
      savePreviewPreferences({ muted: !nextOn, volume: nextVolume })
      const profile = nextOn ? DEMO_SOUND_PROFILES["toggle-on"] : DEMO_SOUND_PROFILES["toggle-off"]
      const spatial = spatialFromEvent(toSpatialSource(source), {
        distance: profile.distance,
        intensity: profile.intensity,
      })
      recordDemoSound({
        soundId: nextOn ? "toggle-on" : "toggle-off",
        label: nextOn ? "Sound enabled" : "Sound muted",
        x: spatial.x ?? 0,
        y: spatial.y ?? 0,
        at: Date.now(),
      })
      if (isMediaPlaybackActive()) {
        configure({ muted: !nextOn, volume: nextVolume })
        return
      }
      void setMutedWithCue(!nextOn, { volume: profile.volume, spatial }).catch(() => {})
    },
    [configure, getConfiguration, isMediaPlaybackActive, setMutedWithCue],
  )

  const setVolumeLevel = useCallback(
    (nextVolume: number) => {
      const clamped = Math.min(1, Math.max(0, Math.round(nextVolume * 100) / 100))
      const nextMuted = clamped === 0
      configure({ volume: clamped, muted: nextMuted })
      savePreviewPreferences({ muted: nextMuted, volume: clamped })
    },
    [configure],
  )

  const setSpatialEnabled = useCallback(
    (nextSpatial: boolean, source?: DemoSpatialInput) => {
      configure({ spatial: nextSpatial })
      playSound(nextSpatial ? "toggle-on" : "toggle-off", source, {
        label: nextSpatial ? "Spatial audio enabled" : "Spatial audio disabled",
      })
    },
    [configure, playSound],
  )

  return {
    playSound,
    playAtCoordinates,
    onSoftHover,
    toggleMute,
    setVolumeLevel,
    setSpatialEnabled,
  }
}
