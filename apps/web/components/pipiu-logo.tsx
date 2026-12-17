"use client"

import { memo } from "react"
import { useIsPreviewPlaying } from "./providers"

function PipiuMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      width={22}
      height={22}
      aria-hidden="true"
      className="pipiu-mark shrink-0"
    >
      <rect width="24" height="24" rx="7" fill="currentColor" />
      <rect
        className="pipiu-bar pipiu-bar-1"
        x="6.25"
        y="10"
        width="2.5"
        height="6.5"
        rx="1.25"
        fill="#FFFFFF"
      />
      <rect
        className="pipiu-bar pipiu-bar-2"
        x="10.75"
        y="6.75"
        width="2.5"
        height="10.5"
        rx="1.25"
        fill="#FFFFFF"
      />
      <rect
        className="pipiu-bar pipiu-bar-3"
        x="15.25"
        y="11"
        width="2.5"
        height="5.5"
        rx="1.25"
        fill="#FFFFFF"
      />
      <circle className="pipiu-dot" cx="16.5" cy="8.25" r="1.25" fill="#FFFFFF" />
    </svg>
  )
}

export const PipiuLogo = memo(function PipiuLogo({ playing }: { playing?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2" data-playing={playing || undefined}>
      <PipiuMark />
      <span className="font-sans text-base leading-6 font-semibold tracking-normal text-foreground">
        Pipiu
      </span>
    </span>
  )
})

export function LivePipiuLogo() {
  const playing = useIsPreviewPlaying()
  return <PipiuLogo playing={playing} />
}
