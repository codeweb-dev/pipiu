"use client"

import type { ReactNode } from "react"
import { TooltipProvider, cn } from "@pipiu/ui"
import { getVisibleSponsors, type SponsorRecord } from "../../lib/sponsors"
import { SponsorAvatar, type SponsorAvatarSize } from "./sponsor-avatar"

const overflowSizeClasses: Record<SponsorAvatarSize, string> = {
  sm: "size-7 text-[12px]",
  md: "size-8 text-[12px]",
  lg: "size-11 text-base",
}

export type SponsorAvatarGroupProps = {
  sponsors?: readonly SponsorRecord[]
  placeholderCount?: number
  maxVisible?: number
  size?: SponsorAvatarSize
  layout?: "overlap" | "wrap"
  showTooltips?: boolean
  preferGithubHref?: boolean
  ariaLabel?: string
  action?: ReactNode
  ringClassName?: string
  className?: string
}

export function SponsorAvatarGroup({
  sponsors = [],
  placeholderCount = 4,
  maxVisible,
  size = "md",
  layout = "overlap",
  showTooltips = true,
  preferGithubHref = false,
  ariaLabel = "Sponsors",
  action,
  ringClassName = "ring-2 ring-background",
  className,
}: SponsorAvatarGroupProps) {
  const visibleSponsors = getVisibleSponsors(sponsors)
  const displayedSponsors =
    maxVisible !== undefined ? visibleSponsors.slice(0, maxVisible) : visibleSponsors
  const overflowCount = Math.max(0, visibleSponsors.length - displayedSponsors.length)
  const isOverlap = layout === "overlap"
  const stackClass = isOverlap
    ? "flex items-center -space-x-2"
    : "flex flex-wrap items-center gap-2.5"

  const groupContent =
    displayedSponsors.length > 0 ? (
      <TooltipProvider delayDuration={150} skipDelayDuration={300}>
        <ul aria-label={ariaLabel} className={stackClass}>
          {displayedSponsors.map((sponsor) => (
            <li key={sponsor.id} className="inline-flex">
              <SponsorAvatar
                sponsor={sponsor}
                size={size}
                ring={isOverlap}
                ringClassName={ringClassName}
                showTooltip={showTooltips}
                preferGithubHref={preferGithubHref}
              />
            </li>
          ))}
          {overflowCount > 0 && (
            <li className="inline-flex">
              <span
                aria-label={`${overflowCount} more ${overflowCount === 1 ? "sponsor" : "sponsors"}`}
                className={cn(
                  "inline-flex shrink-0 items-center justify-center rounded-full border border-black/[0.08] bg-[#F3F3F3] font-medium text-muted-foreground tabular-nums",
                  overflowSizeClasses[size],
                  isOverlap && ringClassName,
                )}
              >
                +{overflowCount}
              </span>
            </li>
          )}
        </ul>
      </TooltipProvider>
    ) : (
      <div aria-hidden="true" className={stackClass}>
        {Array.from({ length: placeholderCount }, (_, index) => (
          <SponsorAvatar key={index} size={size} ring={isOverlap} ringClassName={ringClassName} />
        ))}
      </div>
    )

  if (!action) {
    return <div className={cn("min-w-0", className)}>{groupContent}</div>
  }

  return (
    <div className={cn("flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2", className)}>
      {groupContent}
      {action}
    </div>
  )
}
