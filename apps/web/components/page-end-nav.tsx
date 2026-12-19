import { cn } from "@pipiu/ui"
import { ScrollTopButton } from "./interactive-primitives"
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
  return (
    <div
      className={cn(
        "mt-12 flex flex-wrap items-center justify-between gap-4",
        bordered && "border-t border-black/[0.06] pt-6",
        className,
      )}
    >
      <SoundLink
        cue="tap"
        hoverSound
        href={href}
        stopOnNavigate
        variant="default"
        size="md"
        arrow="right"
      >
        {label}
      </SoundLink>

      <ScrollTopButton />
    </div>
  )
}
