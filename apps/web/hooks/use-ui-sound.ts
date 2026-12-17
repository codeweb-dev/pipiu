"use client"

import { useCallback, type PointerEvent } from "react"
import type { SoundId } from "@pipiu/core"
import { useWebAudioActions } from "../components/providers"
import {
  WEBSITE_DEFAULT_VOLUME,
  savePreviewPreferences,
  spatialFromEvent,
  type SpatialSource,
} from "../lib/spatial"

export type UiSoundKind = Extract<
  SoundId,
  | "click"
  | "tap"
  | "hover"
  | "open"
  | "close"
  | "toggle-on"
  | "toggle-off"
  | "select"
  | "deselect"
  | "success"
  | "complete"
  | "error"
  | "pop"
  | "back"
  | "send"
>

const uiProfiles: Record<UiSoundKind, { volume: number; distance: number; intensity: number }> = {
  hover: { volume: 0.3, distance: 0.24, intensity: 0.62 },
  click: { volume: 0.46, distance: 0.18, intensity: 0.7 },
  tap: { volume: 0.48, distance: 0.18, intensity: 0.7 },
  open: { volume: 0.56, distance: 0.2, intensity: 0.75 },
  close: { volume: 0.52, distance: 0.2, intensity: 0.75 },
  "toggle-on": { volume: 0.52, distance: 0.18, intensity: 0.75 },
  "toggle-off": { volume: 0.48, distance: 0.18, intensity: 0.75 },
  select: { volume: 0.46, distance: 0.18, intensity: 0.72 },
  deselect: { volume: 0.42, distance: 0.2, intensity: 0.72 },
  pop: { volume: 0.56, distance: 0.18, intensity: 0.75 },
  back: { volume: 0.54, distance: 0.18, intensity: 0.78 },
  send: { volume: 0.56, distance: 0.18, intensity: 0.75 },
  success: { volume: 0.72, distance: 0.18, intensity: 0.75 },
  complete: { volume: 0.76, distance: 0.18, intensity: 0.78 },
  error: { volume: 0.62, distance: 0.18, intensity: 0.75 },
}

const HOVER_COOLDOWN_MS = 150
const SAME_TARGET_HOVER_COOLDOWN_MS = 320
const POST_ACTION_HOVER_QUIET_MS = 220
const SAME_CUE_COOLDOWN_MS = 45

let lastHoverAt = 0
const lastHoverByTarget = new WeakMap<EventTarget, number>()
let lastActionAt = 0
let lastCueKind: UiSoundKind | undefined
let lastCueAt = 0

export function useUiSound() {
  const { playCue, setMutedWithCue, configure, getConfiguration, isMediaPlaybackActive } =
    useWebAudioActions()

  const playUi = useCallback(
    (kind: UiSoundKind, source?: SpatialSource) => {
      if (isMediaPlaybackActive()) return
      const cfg = getConfiguration()
      if (cfg.muted || cfg.volume === 0) return

      const now = Date.now()
      if (kind === lastCueKind && now - lastCueAt < SAME_CUE_COOLDOWN_MS) return
      lastCueKind = kind
      lastCueAt = now
      if (kind !== "hover") lastActionAt = now

      const profile = uiProfiles[kind]
      const spatial = spatialFromEvent(source, {
        distance: profile.distance,
        intensity: profile.intensity,
      })
      void playCue(kind, { volume: profile.volume, spatial }).catch(() => {})
    },
    [getConfiguration, isMediaPlaybackActive, playCue],
  )

  const onIconHover = useCallback(
    (event: PointerEvent<HTMLElement>) => {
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

      const profile = uiProfiles.hover
      const spatial = spatialFromEvent(event, {
        distance: profile.distance,
        intensity: profile.intensity,
      })
      void playCue("hover", { volume: profile.volume, spatial }, { requireUnlocked: true }).catch(
        () => {},
      )
    },
    [getConfiguration, isMediaPlaybackActive, playCue],
  )

  const toggleSound = useCallback(
    (nextOn: boolean, source?: SpatialSource) => {
      lastActionAt = Date.now()
      const currentVolume = getConfiguration().volume
      const nextVolume = nextOn
        ? currentVolume > 0
          ? currentVolume
          : WEBSITE_DEFAULT_VOLUME
        : currentVolume
      savePreviewPreferences({ muted: !nextOn, volume: nextVolume })
      if (isMediaPlaybackActive()) {
        configure({ muted: !nextOn, volume: nextVolume })
        return
      }
      const profile = nextOn ? uiProfiles["toggle-on"] : uiProfiles["toggle-off"]
      const spatial = spatialFromEvent(source, {
        distance: profile.distance,
        intensity: profile.intensity,
      })
      void setMutedWithCue(!nextOn, { volume: profile.volume, spatial }).catch(() => {})
    },
    [configure, getConfiguration, isMediaPlaybackActive, setMutedWithCue],
  )

  return { playUi, onIconHover, toggleSound }
}
