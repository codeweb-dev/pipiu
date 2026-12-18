import { Button, LinkArrow, Surface } from "@pipiu/ui"
import {
  formatTierPriceLabel,
  getTierById,
  getTierCheckoutUrl,
  getVisibleSponsors,
  type SponsorRecord,
} from "../lib/sponsors"
import { SoundAnchor } from "./interactive-primitives"
import { ExternalLink, SoundLink } from "./sound-link"
import { BackerCard, PartnerCard, SponsorAvatarGroup } from "./sponsors"

const partnerTier = getTierById("partner")
const backerTier = getTierById("backer")
const supporterTier = getTierById("supporter")

const backerPlaceholderSlots = [
  { id: "slot-1", nameWidth: "w-24", subtitleWidth: "w-16" },
  { id: "slot-2", nameWidth: "w-28", subtitleWidth: "w-20" },
  { id: "slot-3", nameWidth: "w-20", subtitleWidth: "w-14" },
  { id: "slot-4", nameWidth: "w-24", subtitleWidth: "w-16" },
] as const

export function SponsorShowcase({
  sponsors,
  slotHref = "/sponsor/#tiers",
  slotExternal = false,
}: {
  sponsors: readonly SponsorRecord[]
  slotHref?: string
  slotExternal?: boolean
}) {
  const partners = getVisibleSponsors(sponsors, "partner")
  const backers = getVisibleSponsors(sponsors, "backer")
  const supporters = getVisibleSponsors(sponsors, "supporter")

  const partnerHref = slotExternal ? getTierCheckoutUrl(partnerTier, slotHref) : slotHref
  const backerHref = slotExternal ? getTierCheckoutUrl(backerTier, slotHref) : slotHref
  const supporterHref = slotExternal ? getTierCheckoutUrl(supporterTier, slotHref) : slotHref

  return (
    <div className="grid gap-6">
      <div className="grid gap-2.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-semibold text-foreground">Partners</h3>
          <span className="text-muted-foreground tabular-nums">
            {formatTierPriceLabel(partnerTier)}
          </span>
        </div>

        {partners.length > 0 ? (
          <Surface variant="default" padding="none" radius="2xl" divided={partners.length > 1}>
            {partners.map((partner) => (
              <PartnerCard key={partner.id} partner={partner} bare />
            ))}
          </Surface>
        ) : (
          <PartnerCard ctaHref={partnerHref} ctaExternal={slotExternal} surfaceVariant="default" />
        )}
      </div>

      <div className="grid gap-2.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-semibold text-foreground">Backers</h3>
          <span className="text-muted-foreground tabular-nums">
            {formatTierPriceLabel(backerTier)}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {backers.length > 0
            ? backers.map((sponsor) => <BackerCard key={sponsor.id} sponsor={sponsor} />)
            : backerPlaceholderSlots.map((slot) => (
                <BackerCard
                  key={slot.id}
                  placeholderNameWidthClass={slot.nameWidth}
                  placeholderSubtitleWidthClass={slot.subtitleWidth}
                />
              ))}
        </div>

        <div className="pt-0.5">
          {slotExternal ? (
            <ExternalLink href={backerHref} variant="muted" hoverSound>
              Become a backer
            </ExternalLink>
          ) : (
            <SoundLink
              cue="tap"
              hoverSound
              href={backerHref}
              stopOnNavigate
              variant="muted"
              arrow="right"
            >
              Become a backer
            </SoundLink>
          )}
        </div>
      </div>

      <div className="grid gap-2.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-semibold text-foreground">Supporters</h3>
          <span className="text-muted-foreground tabular-nums">
            {formatTierPriceLabel(supporterTier)}
          </span>
        </div>

        <Surface
          variant="default"
          padding="md"
          radius="2xl"
          className="flex flex-wrap items-center justify-between gap-4"
        >
          <SponsorAvatarGroup
            sponsors={supporters}
            placeholderCount={5}
            size="lg"
            layout="wrap"
            showTooltips
            preferGithubHref
            ariaLabel="Supporters"
          />

          <Button
            asChild
            variant="outline"
            size="md"
            className="group shrink-0 bg-background px-4 no-underline"
          >
            {slotExternal ? (
              <SoundAnchor
                cue="click"
                hoverSound
                href={supporterHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                Become a supporter
                <LinkArrow direction="up-right" tone="muted" />
              </SoundAnchor>
            ) : (
              <SoundLink cue="click" hoverSound href={supporterHref} stopOnNavigate>
                Become a supporter
                <LinkArrow direction="right" tone="muted" />
              </SoundLink>
            )}
          </Button>
        </Surface>
      </div>
    </div>
  )
}
