"use client"

import { useCallback, type PointerEvent, type SyntheticEvent } from "react"
import type { SoundId, SpatialOptions } from "@pipiu/core"
import { useWebAudioActions } from "../components/providers"
import {
  WEBSITE_DEFAULT_VOLUME,
  resolveSpatialForConfig,
  savePreviewPreferences,
  type SpatialSource,
} from "../lib/spatial"
import {
  UI_SOUND_PROFILES,
  canPlayHoverForPointer,
  canTriggerCue,
  canTriggerHover,
  claimInteractionEvent,
  markActionTimestamp,
  resolveInteractionSound,
  toSpatialSource,
} from "../lib/ui-sounds"

export type UiSoundKind = SoundId
export type UiSpatialInput = SpatialSource | SyntheticEvent<Element>

export function useUiSound() {
  const { playCue, setMutedWithCue, configure, getConfiguration, isMediaPlaybackActive } =
    useWebAudioActions()

  const playUi = useCallback(
    (kind: UiSoundKind, source?: UiSpatialInput) => {
      if (isMediaPlaybackActive()) return
      const cfg = getConfiguration()
      if (cfg.muted || cfg.volume === 0) return

      if (!claimInteractionEvent(source)) return

      const resolvedKind = resolveInteractionSound(kind, source)
      if (!canTriggerCue(resolvedKind, Date.now())) return

      const profile = UI_SOUND_PROFILES[resolvedKind]
      const spatial = resolveSpatialForConfig(toSpatialSource(source), cfg, {
        distance: profile.distance,
        intensity: profile.intensity,
      })
      void playCue(resolvedKind, { volume: profile.volume, spatial }).catch(() => {})
    },
    [getConfiguration, isMediaPlaybackActive, playCue],
  )

  const onIconHover = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (!canPlayHoverForPointer(event.pointerType)) return
      if (isMediaPlaybackActive()) return
      const cfg = getConfiguration()
      if (cfg.muted || cfg.volume === 0) return

      const target = event.currentTarget
      if (!canTriggerHover(target, Date.now())) return

      const profile = UI_SOUND_PROFILES.hover
      const spatial = resolveSpatialForConfig(event, cfg, {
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
    (nextOn: boolean, source?: UiSpatialInput) => {
      markActionTimestamp()
      const cfg = getConfiguration()
      const currentVolume = cfg.volume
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
      const profile = nextOn ? UI_SOUND_PROFILES["toggle-on"] : UI_SOUND_PROFILES["toggle-off"]
      const spatial = resolveSpatialForConfig(toSpatialSource(source), cfg, {
        distance: profile.distance,
        intensity: profile.intensity,
      })
      const options: { volume: number; spatial: boolean | SpatialOptions } = {
        volume: profile.volume,
        spatial,
      }
      void setMutedWithCue(!nextOn, options).catch(() => {})
    },
    [configure, getConfiguration, isMediaPlaybackActive, setMutedWithCue],
  )

  return { playUi, onIconHover, toggleSound }
}
