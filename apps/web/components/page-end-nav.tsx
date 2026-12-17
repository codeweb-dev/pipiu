"use client"

import { Button, cn } from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import { SoundLink } from "./sound-link"

export function PageEndNav({
  href,
  label,
  bordered = false,
  className,
}: {
  href: string
  label: string
  bordered?: boolean
  className?: string
}) {
  const { playUi } = useUiSound()

  return (
    <div
      className={cn(
        "mt-12 flex flex-wrap items-center justify-between gap-4",
        bordered && "border-t border-black/[0.06] pt-6",
        className,
      )}
    >
      <SoundLink cue="tap" href={href} stopOnNavigate variant="default" size="md" arrow="right">
        {label}
      </SoundLink>

      <Button
        variant="ghost"
        size="sm"
        onClick={(event) => {
          playUi("back", event)
          const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
          window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })
        }}
      >
        Back to top
      </Button>
    </div>
  )
}
