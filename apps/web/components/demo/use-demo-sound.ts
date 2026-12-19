"use client"

import { useCallback, type PointerEvent, type SyntheticEvent } from "react"
import { spatialFromScreen, type SoundId, type SpatialOptions } from "@pipiu/core"
import { useWebAudioActions } from "../providers"
import {
  WEBSITE_DEFAULT_VOLUME,
  resolveSpatialForConfig,
  savePreviewPreferences,
  type SpatialSource,
} from "../../lib/spatial"
import {
  UI_SOUND_PROFILES,
  canPlayHoverForPointer,
  canTriggerCue,
  canTriggerHover,
  claimInteractionEvent,
  markActionTimestamp,
  resolveInteractionSound,
  toSpatialSource,
} from "../../lib/ui-sounds"
import { recordDemoSound } from "./sound-telemetry"

export type DemoSpatialInput = SpatialSource | SyntheticEvent<Element>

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

      if (!claimInteractionEvent(source)) return

      const resolvedId = meta?.force ? id : resolveInteractionSound(id, source)
      const now = Date.now()
      if (!canTriggerCue(resolvedId, now, meta?.force)) return

      const cfg = getConfiguration()
      const profile = UI_SOUND_PROFILES[resolvedId]
      const spatialEnabled = cfg.spatial && cfg.spatialMode !== "off"
      const spatial: boolean | SpatialOptions = !spatialEnabled
        ? false
        : meta?.xOverride !== undefined
          ? {
              x: meta.xOverride,
              y: 0,
              distance: profile.distance,
              intensity: profile.intensity,
              mode: cfg.spatialMode ?? "hrtf",
            }
          : resolveSpatialForConfig(toSpatialSource(source), cfg, {
              distance: profile.distance,
              intensity: profile.intensity,
            })

      const recordedCoords =
        spatial && typeof spatial === "object"
          ? { x: spatial.x ?? 0, y: spatial.y ?? 0 }
          : { x: 0, y: 0 }

      recordDemoSound({
        soundId: resolvedId,
        label: meta?.label ?? resolvedId,
        x: recordedCoords.x,
        y: recordedCoords.y,
        at: now,
      })

      if (cfg.muted || cfg.volume === 0) return

      void playCue(resolvedId, { volume: profile.volume, spatial }).catch(() => {})
    },
    [celebrationsEnabled, getConfiguration, isMediaPlaybackActive, playCue],
  )

  const playAtCoordinates = useCallback(
    (id: SoundId, clientX: number, clientY: number, label?: string) => {
      if (isMediaPlaybackActive()) return
      const now = Date.now()
      if (!canTriggerCue(id, now)) return

      const cfg = getConfiguration()
      const profile = UI_SOUND_PROFILES[id]
      const spatialEnabled = cfg.spatial && cfg.spatialMode !== "off"
      const spatial: boolean | SpatialOptions = spatialEnabled
        ? {
            ...spatialFromScreen(
              { clientX, clientY },
              { distance: profile.distance, intensity: profile.intensity },
            ),
            mode: cfg.spatialMode ?? "hrtf",
          }
        : false

      const recordedCoords =
        spatial && typeof spatial === "object"
          ? { x: spatial.x ?? 0, y: spatial.y ?? 0 }
          : { x: 0, y: 0 }

      recordDemoSound({
        soundId: id,
        label: label ?? id,
        x: recordedCoords.x,
        y: recordedCoords.y,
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
      if (!canPlayHoverForPointer(event.pointerType)) return
      if (isMediaPlaybackActive()) return
      const cfg = getConfiguration()
      if (cfg.muted || cfg.volume === 0) return

      const now = Date.now()
      if (!canTriggerHover(event.currentTarget, now)) return

      const profile = UI_SOUND_PROFILES.hover
      const spatial = resolveSpatialForConfig(event, cfg, {
        distance: profile.distance,
        intensity: profile.intensity,
      })

      const recordedCoords =
        spatial && typeof spatial === "object"
          ? { x: spatial.x ?? 0, y: spatial.y ?? 0 }
          : { x: 0, y: 0 }

      recordDemoSound({
        soundId: "hover",
        label,
        x: recordedCoords.x,
        y: recordedCoords.y,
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
      markActionTimestamp()
      const cfg = getConfiguration()
      const currentVolume = cfg.volume
      const nextVolume = nextOn
        ? currentVolume > 0
          ? currentVolume
          : WEBSITE_DEFAULT_VOLUME
        : currentVolume
      savePreviewPreferences({ muted: !nextOn, volume: nextVolume })
      const profile = nextOn ? UI_SOUND_PROFILES["toggle-on"] : UI_SOUND_PROFILES["toggle-off"]
      const spatial = resolveSpatialForConfig(toSpatialSource(source), cfg, {
        distance: profile.distance,
        intensity: profile.intensity,
      })
      const recordedCoords =
        spatial && typeof spatial === "object"
          ? { x: spatial.x ?? 0, y: spatial.y ?? 0 }
          : { x: 0, y: 0 }
      recordDemoSound({
        soundId: nextOn ? "toggle-on" : "toggle-off",
        label: nextOn ? "Sound enabled" : "Sound muted",
        x: recordedCoords.x,
        y: recordedCoords.y,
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
