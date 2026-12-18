import { LinkArrow, Surface, cn } from "@pipiu/ui"
import { getSponsorHref, getSponsorInitials, type SponsorRecord } from "../../lib/sponsors"
import { SoundAnchor } from "../interactive-primitives"
import { SponsorAvatar } from "./sponsor-avatar"
import { SponsorPlaceholder } from "./sponsor-placeholder"

export type BackerCardProps = {
  sponsor?: SponsorRecord
  placeholderNameWidthClass?: string
  placeholderSubtitleWidthClass?: string
  className?: string
}

export function BackerCard({
  sponsor,
  placeholderNameWidthClass = "w-24",
  placeholderSubtitleWidthClass = "w-16",
  className,
}: BackerCardProps) {
  if (!sponsor) {
    return (
      <Surface
        variant="default"
        padding="none"
        radius="xl"
        aria-hidden="true"
        className={cn("flex items-center gap-3 border-black/[0.07] px-4 py-3.5", className)}
      >
        <SponsorPlaceholder variant="mark" />
        <div className="min-w-0 flex-1 space-y-2">
          <SponsorPlaceholder
            variant="line"
            className={cn("h-3 bg-black/[0.1]", placeholderNameWidthClass)}
          />
          <SponsorPlaceholder
            variant="line"
            className={cn("h-2.5 bg-black/[0.06]", placeholderSubtitleWidthClass)}
          />
        </div>
      </Surface>
    )
  }

  if (sponsor.publicConsent !== true || sponsor.active === false) {
    return null
  }

  const href = getSponsorHref(sponsor)
  const hasAvatar = Boolean(sponsor.avatar || sponsor.github)

  const media = sponsor.logo ? (
    <div className="flex h-9 max-w-[96px] shrink-0 items-center justify-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={sponsor.logo.src}
        alt={sponsor.logo.alt}
        width={sponsor.logo.width}
        height={sponsor.logo.height}
        loading="lazy"
        decoding="async"
        className="max-h-7 w-auto max-w-[96px] object-contain"
      />
    </div>
  ) : hasAvatar ? (
    <SponsorAvatar sponsor={sponsor} size="md" interactive={false} />
  ) : (
    <span
      aria-hidden="true"
      className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-black/[0.07] bg-[#FAFAFA] text-[13px] font-medium text-foreground"
    >
      {getSponsorInitials(sponsor.name)}
    </span>
  )

  const body = (
    <>
      <div className="flex min-w-0 items-center gap-3">
        {media}
        <div className="min-w-0">
          <span className="block truncate font-semibold text-foreground">{sponsor.name}</span>
          {sponsor.tagline && (
            <span className="block truncate text-muted-foreground">{sponsor.tagline}</span>
          )}
        </div>
      </div>
      {href && <LinkArrow direction="up-right" tone="muted" className="shrink-0" />}
    </>
  )

  if (href) {
    return (
      <Surface
        asChild
        variant="default"
        padding="none"
        radius="xl"
        className={cn(
          "group flex items-center justify-between gap-3 px-4 py-3.5 no-underline transition-[border-color,background-color] duration-150 hover:border-black/[0.15] hover:bg-[#FAFAFA]",
          className,
        )}
      >
        <SoundAnchor
          cue="click"
          hoverSound
          href={href}
          target="_blank"
          rel="noopener noreferrer sponsored"
        >
          {body}
        </SoundAnchor>
      </Surface>
    )
  }

  return (
    <Surface
      variant="default"
      padding="none"
      radius="xl"
      className={cn("flex items-center justify-between gap-3 px-4 py-3.5", className)}
    >
      {body}
    </Surface>
  )
}
