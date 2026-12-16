"use client"

import Link from "next/link"
import type { ComponentProps } from "react"
import { useUiSound, type UiSoundKind } from "../hooks/use-ui-sound"

export function SoundLink({
  cue = "tap",
  hoverSound = false,
  onClick,
  onPointerEnter,
  ...props
}: ComponentProps<typeof Link> & {
  cue?: Extract<UiSoundKind, "tap" | "click" | "back">
  hoverSound?: boolean
}) {
  const { playUi, onIconHover } = useUiSound()
  return (
    <Link
      onClick={(event) => {
        playUi(cue, event)
        onClick?.(event)
      }}
      onPointerEnter={(event) => {
        if (hoverSound) onIconHover(event)
        onPointerEnter?.(event)
      }}
      {...props}
    />
  )
}
