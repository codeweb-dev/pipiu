"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { usePipiu } from "@pipiu/react"
import { Tooltip, TooltipContent, TooltipTrigger } from "@pipiu/ui"

type Pose = "happy" | "listening" | "success"

/**
 * Renders the white Pipiu bird mascot with reactive listening and success poses.
 * Keeps the 240x220 artboard and >=64px minimum width consistent across placements.
 */
export function Mascot({
  size = "hero",
  interactive = false,
  onChirp,
  label = "Hear Pipiu chirp",
  className = "",
}: {
  size?: "hero" | "compact"
  interactive?: boolean
  onChirp?: () => void
  label?: string
  className?: string
}) {
  const { preview } = usePipiu()
  const [celebrating, setCelebrating] = useState(false)
  const seenEnded = useRef<number | undefined>(undefined)
  const isPlaying = preview?.state === "playing"

  useEffect(() => {
    if (preview?.state !== "ended" || preview.request === seenEnded.current) return
    seenEnded.current = preview.request
    const show = window.setTimeout(() => setCelebrating(true), 0)
    const settle = window.setTimeout(() => setCelebrating(false), 950)
    return () => {
      window.clearTimeout(show)
      window.clearTimeout(settle)
    }
  }, [preview?.request, preview?.state])

  const pose: Pose = isPlaying ? "listening" : celebrating ? "success" : "happy"

  const artwork = (
    <span
      className={`bird bird-${size} ${className}`.trim()}
      data-pose={pose}
      data-listening={isPlaying}
    >
      <Image
        className="happy-art"
        src="/mascot/happy.svg"
        width={240}
        height={220}
        alt=""
        loading="eager"
        unoptimized
      />
      <Image
        className="listening-art"
        src="/mascot/listening.svg"
        width={240}
        height={220}
        alt=""
        loading="eager"
        unoptimized
      />
      <Image
        className="success-art"
        src="/mascot/success.svg"
        width={240}
        height={220}
        alt=""
        loading="eager"
        unoptimized
      />
    </span>
  )

  if (interactive && onChirp) {
    return (
      <div className="illustration">
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button" className="mascot-trigger" aria-label={label} onClick={onChirp}>
              {artwork}
            </button>
          </TooltipTrigger>
          <TooltipContent>Tap Pipiu</TooltipContent>
        </Tooltip>
      </div>
    )
  }

  return (
    <div className="illustration" aria-hidden="true">
      {artwork}
    </div>
  )
}
