"use client"

import { useState, type MouseEvent } from "react"
import type { SoundId } from "@pipiu/core"
import { useUiSound } from "../hooks/use-ui-sound"
import { spatialFromEvent } from "../lib/spatial"
import { useWebAudioActions } from "./providers"
import { SoundTileButton } from "./sound-tile"

export function AuditionTileButton({
  soundId,
  label,
  size = "sm",
  hoverSound = false,
  className,
}: {
  soundId: SoundId
  label: string
  size?: "sm" | "md" | "lg"
  hoverSound?: boolean
  className?: string
}) {
  const [playCount, setPlayCount] = useState(0)
  const { playCue, stop } = useWebAudioActions()
  const { onIconHover } = useUiSound()

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    setPlayCount((count) => count + 1)
    stop()
    void playCue(soundId, {
      spatial: spatialFromEvent(event, { distance: 0.28, intensity: 0.85 }),
    }).catch(() => {})
  }

  return (
    <SoundTileButton
      soundId={soundId}
      label={label}
      playId={playCount}
      size={size}
      className={className}
      onPointerEnter={hoverSound ? onIconHover : undefined}
      onClick={handleClick}
    />
  )
}
