"use client"

import { memo, type MouseEvent, type PointerEventHandler } from "react"
import { Tooltip, TooltipContent, TooltipTrigger, cn } from "@pipiu/ui"
import type { SoundId } from "@pipiu/core"
import { SoundIcon } from "./sound-icons"

const soundTileSizeClasses = {
  sm: "size-10",
  md: "size-11",
  lg: "size-12",
} as const

export const SoundTileButton = memo(function SoundTileButton({
  soundId,
  label,
  playId = 0,
  duration,
  size = "sm",
  tooltip,
  disabled,
  dataState,
  describedBy,
  className,
  iconClassName,
  onClick,
  onPointerEnter,
}: {
  soundId: SoundId
  label: string
  playId?: number
  duration?: number
  size?: keyof typeof soundTileSizeClasses
  tooltip?: string
  disabled?: boolean
  dataState?: string
  describedBy?: string
  className?: string
  iconClassName?: string
  onClick: (event: MouseEvent<HTMLButtonElement>) => void
  onPointerEnter?: PointerEventHandler<HTMLButtonElement>
}) {
  const button = (
    <button
      type="button"
      disabled={disabled}
      aria-label={label}
      aria-describedby={describedBy}
      data-state={dataState}
      onPointerEnter={onPointerEnter}
      onClick={onClick}
      className={cn(
        "home-tile-icon-btn relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-black/[0.08] bg-[#FAFAFA] text-foreground shadow-[0_1px_1px_rgba(0,0,0,0.02)] transition-[border-color,box-shadow,transform] duration-150 hover:border-black/[0.16] hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)] active:scale-[0.95] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100",
        soundTileSizeClasses[size],
        className,
      )}
    >
      <span className="home-tile-icon inline-flex items-center justify-center">
        <SoundIcon
          id={soundId}
          playId={playId}
          duration={duration}
          className={cn(size === "sm" && "size-5", iconClassName)}
        />
      </span>
    </button>
  )

  if (!tooltip) return button

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent sideOffset={6}>{tooltip}</TooltipContent>
    </Tooltip>
  )
})
