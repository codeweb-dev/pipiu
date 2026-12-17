"use client"

import Link from "next/link"
import type { ComponentProps, MouseEvent, ReactNode } from "react"
import { LinkArrow, textLinkVariants, type TextLinkProps, cn } from "@pipiu/ui"
import { useUiSound, type UiSoundKind } from "../hooks/use-ui-sound"
import { useWebAudioActions } from "./providers"

export function SoundLink({
  cue = "tap",
  hoverSound = false,
  stopOnNavigate = false,
  variant,
  size = "inline",
  arrow = "none",
  className,
  children,
  onClick,
  onNavigate,
  onPointerEnter,
  ...props
}: ComponentProps<typeof Link> & {
  cue?: Extract<UiSoundKind, "tap" | "click" | "back">
  hoverSound?: boolean
  stopOnNavigate?: boolean
  variant?: TextLinkProps["variant"]
  size?: TextLinkProps["size"]
  arrow?: "none" | "right" | "left"
}) {
  const { stop } = useWebAudioActions()
  const { playUi, onIconHover } = useUiSound()

  return (
    <Link
      className={cn(variant ? textLinkVariants({ variant, size }) : undefined, className)}
      onNavigate={(event) => {
        if (stopOnNavigate) stop()
        onNavigate?.(event)
      }}
      onClick={(event) => {
        playUi(cue, event)
        onClick?.(event)
      }}
      onPointerEnter={(event) => {
        if (hoverSound) onIconHover(event)
        onPointerEnter?.(event)
      }}
      {...props}
    >
      {arrow === "left" && <LinkArrow direction="left" />}
      {children}
      {arrow === "right" && <LinkArrow direction="right" />}
    </Link>
  )
}

export function ExternalLink({
  href,
  children,
  variant = "default",
  size = "inline",
  arrow = true,
  sponsored = false,
  hoverSound = false,
  cue = "click",
  className,
  onClick,
  onPointerEnter,
  ...props
}: Omit<ComponentProps<"a">, "href" | "children"> & {
  href: string
  children: ReactNode
  variant?: TextLinkProps["variant"]
  size?: TextLinkProps["size"]
  arrow?: boolean
  sponsored?: boolean
  hoverSound?: boolean
  cue?: Extract<UiSoundKind, "click" | "tap" | "send">
}) {
  const { playUi, onIconHover } = useUiSound()

  return (
    <a
      href={href}
      target="_blank"
      rel={sponsored ? "noopener noreferrer sponsored" : "noopener noreferrer"}
      className={cn(textLinkVariants({ variant, size }), "gap-1", className)}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        playUi(cue, event)
        onClick?.(event)
      }}
      onPointerEnter={(event) => {
        if (hoverSound) onIconHover(event)
        onPointerEnter?.(event)
      }}
      {...props}
    >
      {children}
      {arrow && <LinkArrow direction="up-right" />}
    </a>
  )
}
