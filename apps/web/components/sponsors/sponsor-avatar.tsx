"use client"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  cn,
} from "@pipiu/ui"
import {
  getSponsorAvatarUrl,
  getSponsorGithubHandle,
  getSponsorGithubUrl,
  getSponsorHref,
  getSponsorInitials,
  type SponsorRecord,
} from "../../lib/sponsors"
import { SoundAnchor } from "../interactive-primitives"
import { SponsorPlaceholder, type SponsorPlaceholderSize } from "./sponsor-placeholder"

export type SponsorAvatarSize = SponsorPlaceholderSize

const avatarSizes: Record<SponsorAvatarSize, { className: string; pixels: number }> = {
  sm: { className: "size-7", pixels: 28 },
  md: { className: "size-8", pixels: 32 },
  lg: { className: "size-11", pixels: 44 },
}

export type SponsorAvatarProps = {
  sponsor?: SponsorRecord
  size?: SponsorAvatarSize
  ring?: boolean
  ringClassName?: string
  interactive?: boolean
  showTooltip?: boolean
  preferGithubHref?: boolean
  className?: string
}

export function SponsorAvatar({
  sponsor,
  size = "md",
  ring = false,
  ringClassName = "ring-2 ring-background",
  interactive = true,
  showTooltip = false,
  preferGithubHref = false,
  className,
}: SponsorAvatarProps) {
  if (!sponsor) {
    return (
      <SponsorPlaceholder
        variant="avatar"
        size={size}
        ring={ring}
        ringClassName={ringClassName}
        className={className}
      />
    )
  }

  if (sponsor.publicConsent !== true || sponsor.active === false) {
    return null
  }

  const { className: sizeClass, pixels } = avatarSizes[size]
  const avatarUrl = getSponsorAvatarUrl(sponsor, pixels * 2)
  const githubHandle = getSponsorGithubHandle(sponsor)
  const href = preferGithubHref
    ? (getSponsorGithubUrl(sponsor) ?? getSponsorHref(sponsor))
    : getSponsorHref(sponsor)
  const initials = getSponsorInitials(sponsor.name)

  const accessibleLabel =
    href && href.startsWith("https://github.com/")
      ? githubHandle
        ? `${sponsor.name} (@${githubHandle}) on GitHub`
        : `${sponsor.name} on GitHub`
      : href
        ? `${sponsor.name} website`
        : sponsor.name

  const avatarNode = (
    <Avatar
      className={cn(
        sizeClass,
        "border border-black/[0.08] bg-[#F2F2F2]",
        ring && ringClassName,
        className,
      )}
    >
      {avatarUrl && (
        <AvatarImage
          src={avatarUrl}
          alt={sponsor.name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
        />
      )}
      <AvatarFallback
        className={cn(
          "bg-[#EFEFEF] font-medium text-foreground",
          size === "lg" ? "text-base leading-none" : "text-[12px] leading-none",
        )}
      >
        {initials}
      </AvatarFallback>
    </Avatar>
  )

  const content =
    interactive && href ? (
      <SoundAnchor
        cue="click"
        hoverSound
        href={href}
        target="_blank"
        rel="noopener noreferrer sponsored"
        aria-label={accessibleLabel}
        className="relative inline-flex rounded-full transition-transform duration-150 ease-[var(--motion-ease-out)] hover:z-10 hover:-translate-y-0.5 focus-visible:z-10 active:scale-[0.96] motion-reduce:transition-none motion-reduce:hover:translate-none motion-reduce:active:scale-100"
      >
        {avatarNode}
      </SoundAnchor>
    ) : showTooltip ? (
      <span
        tabIndex={0}
        role="img"
        aria-label={sponsor.name}
        className="relative inline-flex rounded-full focus-visible:z-10"
      >
        {avatarNode}
      </span>
    ) : (
      avatarNode
    )

  if (!showTooltip) {
    return content
  }

  const showHandleInTooltip =
    githubHandle !== undefined &&
    githubHandle.toLowerCase() !== sponsor.name.trim().replace(/^@/, "").toLowerCase()

  return (
    <Tooltip>
      <TooltipTrigger asChild>{content}</TooltipTrigger>
      <TooltipContent sideOffset={6}>
        <span>{sponsor.name}</span>
        {showHandleInTooltip && <span className="ml-1.5 text-white/70">@{githubHandle}</span>}
      </TooltipContent>
    </Tooltip>
  )
}
