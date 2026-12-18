import { Button, LinkArrow, Surface, cn } from "@pipiu/ui"
import {
  getSponsorHref,
  getVisibleSponsors,
  sponsors as defaultSponsors,
  sponsorTiers,
  type SponsorRecord,
} from "../../lib/sponsors"
import { SoundAnchor } from "../interactive-primitives"
import { SoundLink } from "../sound-link"

const partnerTier = sponsorTiers.find((tier) => tier.id === "partner")
const DEFAULT_PARTNER_PRICE_LABEL =
  partnerTier && partnerTier.frequency === "monthly"
    ? `$${partnerTier.amountUsd}/month`
    : "$100/month"

function PartnerLogoPlaceholder() {
  return (
    <div
      aria-hidden="true"
      className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-dashed border-black/[0.12] bg-background px-3.5"
    >
      <span className="size-5 shrink-0 rounded-sm bg-black/[0.1]" />
      <span className="h-2.5 w-16 rounded-full bg-black/[0.08]" />
    </div>
  )
}

function ActivePartnerItem({ partner }: { partner: SponsorRecord }) {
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

export type DocsPartnerSpotlightProps = {
  sponsors?: readonly SponsorRecord[]
  sponsorHref?: string
  priceLabel?: string
  className?: string
}

export function DocsPartnerSpotlight({
  sponsors = defaultSponsors,
  sponsorHref = "/sponsor/#tiers",
  priceLabel = DEFAULT_PARTNER_PRICE_LABEL,
  className,
}: DocsPartnerSpotlightProps = {}) {
  const partners = getVisibleSponsors(sponsors, "partner")

  return (
    <Surface
      asChild
      variant="subtle"
      padding="none"
      radius="2xl"
      divided={partners.length > 1}
      className={cn("mt-10", className)}
    >
      <aside aria-label="Partners">
        {partners.length > 0 ? (
          partners.map((partner) => <ActivePartnerItem key={partner.id} partner={partner} />)
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-7 text-center sm:px-8 sm:py-8">
            <PartnerLogoPlaceholder />

            <span className="mt-4 block text-base leading-6 font-medium text-foreground">
              Your brand here
            </span>

            <span className="mt-1 block max-w-[40ch] text-balance text-base leading-6 font-medium text-muted-foreground">
              Support Pipiu and reach developers worldwide.
            </span>

            <Button asChild variant="default" size="md" className="group mt-5 px-5 no-underline">
              <SoundLink cue="click" hoverSound href={sponsorHref} stopOnNavigate>
                Become a partner
                <LinkArrow direction="right" tone="on-primary" />
              </SoundLink>
            </Button>

            <span className="mt-3 block text-base leading-6 font-medium text-muted-foreground tabular-nums">
              {priceLabel}
            </span>
          </div>
        )}
      </aside>
    </Surface>
  )
}
