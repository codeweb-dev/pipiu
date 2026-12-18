import { Button, LinkArrow, Surface, cn, type SurfaceProps } from "@pipiu/ui"
import {
  formatTierPriceLabel,
  getSponsorHref,
  getTierById,
  type SponsorRecord,
} from "../../lib/sponsors"
import { SoundAnchor } from "../interactive-primitives"
import { SoundLink } from "../sound-link"
import { SponsorPlaceholder } from "./sponsor-placeholder"

const DEFAULT_PARTNER_PRICE_LABEL = formatTierPriceLabel(getTierById("partner"))

export type PartnerCardProps = {
  partner?: SponsorRecord
  ctaHref?: string
  ctaExternal?: boolean
  ctaLabel?: string
  placeholderTitle?: string
  placeholderDescription?: string
  priceLabel?: string
  showPrice?: boolean
  surfaceVariant?: SurfaceProps["variant"]
  bare?: boolean
  className?: string
}

export function PartnerCard({
  partner,
  ctaHref = "/sponsor/#tiers",
  ctaExternal = false,
  ctaLabel = "Become a partner",
  placeholderTitle = "Your brand here",
  placeholderDescription = "Support Pipiu and reach developers worldwide.",
  priceLabel = DEFAULT_PARTNER_PRICE_LABEL,
  showPrice = false,
  surfaceVariant = "default",
  bare = false,
  className,
}: PartnerCardProps) {
  const isVisiblePartner =
    partner !== undefined && partner.publicConsent === true && partner.active !== false

  const content = isVisiblePartner ? (
    <ActivePartnerContent partner={partner} />
  ) : (
    <div className="flex flex-col items-center justify-center px-6 py-7 text-center sm:px-8 sm:py-8">
      <SponsorPlaceholder variant="logo" />

      <span className="mt-4 block text-base leading-6 font-medium text-foreground">
        {placeholderTitle}
      </span>

      {placeholderDescription && (
        <span className="mt-1 block max-w-[40ch] text-balance text-base leading-6 font-medium text-muted-foreground">
          {placeholderDescription}
        </span>
      )}

      <Button asChild variant="default" size="md" className="group mt-5 px-5 no-underline">
        {ctaExternal ? (
          <SoundAnchor
            cue="click"
            hoverSound
            href={ctaHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            {ctaLabel}
            <LinkArrow direction="up-right" tone="on-primary" />
          </SoundAnchor>
        ) : (
          <SoundLink cue="click" hoverSound href={ctaHref} stopOnNavigate>
            {ctaLabel}
            <LinkArrow direction="right" tone="on-primary" />
          </SoundLink>
        )}
      </Button>

      {showPrice && priceLabel && (
        <span className="mt-3 block text-base leading-6 font-medium text-muted-foreground tabular-nums">
          {priceLabel}
        </span>
      )}
    </div>
  )

  if (bare) {
    return <div className={className}>{content}</div>
  }

  return (
    <Surface variant={surfaceVariant} padding="none" radius="2xl" className={className}>
      {content}
    </Surface>
  )
}

function ActivePartnerContent({ partner }: { partner: SponsorRecord }) {
  const href = getSponsorHref(partner)

  return (
    <div className="flex flex-col items-center justify-center px-6 py-7 text-center sm:px-8 sm:py-8">
      {partner.logo && (
        <div className="flex h-10 items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={partner.logo.src}
            alt={partner.logo.alt}
            width={partner.logo.width}
            height={partner.logo.height}
            loading="lazy"
            decoding="async"
            className="max-h-8 w-auto max-w-[180px] object-contain"
          />
        </div>
      )}

      <span
        className={cn(
          "block text-base leading-6 font-medium text-foreground",
          partner.logo && "mt-4",
        )}
      >
        {partner.name}
      </span>

      {partner.tagline && (
        <span className="mt-1 block max-w-[44ch] text-balance text-base leading-6 font-medium text-muted-foreground">
          {partner.tagline}
        </span>
      )}

      {href && (
        <Button asChild variant="default" size="md" className="group mt-5 px-5 no-underline">
          <SoundAnchor
            cue="click"
            hoverSound
            href={href}
            target="_blank"
            rel="noopener noreferrer sponsored"
          >
            Visit website
            <span className="sr-only"> ({partner.name})</span>
            <LinkArrow direction="up-right" tone="on-primary" />
          </SoundAnchor>
        </Button>
      )}
    </div>
  )
}
