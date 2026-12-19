"use client"

import type { ComponentProps, ReactNode } from "react"
import { Button, LinkArrow, TextLink } from "@pipiu/ui"
import { useUiSound, type UiSoundKind } from "../hooks/use-ui-sound"

export function SoundAnchor({
  cue = "tap",
  hoverSound = false,
  onClick,
  onPointerEnter,
  ...props
}: ComponentProps<"a"> & {
  cue?: UiSoundKind
  hoverSound?: boolean
}) {
  const { playUi, onIconHover } = useUiSound()
  return (
    <a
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

export function SoundTextAnchor({
  href,
  cue = "tap",
  hoverSound = false,
  arrow = false,
  children,
}: {
  href: string
  cue?: UiSoundKind
  hoverSound?: boolean
  arrow?: boolean
  children: ReactNode
}) {
  const { playUi, onIconHover } = useUiSound()
  return (
    <TextLink
      href={href}
      onPointerEnter={hoverSound ? onIconHover : undefined}
      onClick={(event) => playUi(cue, event)}
    >
      {children}
      {arrow && <LinkArrow direction="right" />}
    </TextLink>
  )
}

export function SmoothHashLink({
  targetId,
  cue = "tap",
  hoverSound = false,
  className,
  children,
}: {
  targetId: string
  cue?: UiSoundKind
  hoverSound?: boolean
  className?: string
  children: ReactNode
}) {
  const { playUi, onIconHover } = useUiSound()
  return (
    <a
      href={`#${targetId}`}
      className={className}
      onPointerEnter={hoverSound ? onIconHover : undefined}
      onClick={(event) => {
        event.preventDefault()
        playUi(cue, event)
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        document.getElementById(targetId)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" })
        window.history.replaceState(null, "", `#${targetId}`)
      }}
    >
      {children}
    </a>
  )
}

export function ScrollTopButton() {
  const { playUi, onIconHover } = useUiSound()
  return (
    <Button
      variant="ghost"
      size="sm"
      onPointerEnter={onIconHover}
      onClick={(event) => {
        playUi("back", event)
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        window.scrollTo({ top: 0, left: 0, behavior: reduced ? "auto" : "smooth" })
      }}
    >
      Back to top
    </Button>
  )
}
