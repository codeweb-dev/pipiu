import { Surface, cn } from "@pipiu/ui"
import {
  formatTierPriceLabel,
  getTierById,
  getVisibleSponsors,
  sponsors as defaultSponsors,
  type SponsorRecord,
} from "../../lib/sponsors"
import { PartnerCard } from "../sponsors"

const DEFAULT_PARTNER_PRICE_LABEL = formatTierPriceLabel(getTierById("partner"))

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
          partners.map((partner) => <PartnerCard key={partner.id} partner={partner} bare />)
        ) : (
          <PartnerCard ctaHref={sponsorHref} priceLabel={priceLabel} showPrice bare />
        )}
      </aside>
    </Surface>
  )
}
