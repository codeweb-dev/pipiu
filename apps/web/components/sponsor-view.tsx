"use client"

import { useState, type MouseEvent } from "react"
import { usePipiu } from "@pipiu/react"
import {
  Badge,
  Button,
  LinkArrow,
  PageSection,
  SectionHeader,
  Surface,
  cn,
  pageContainerVariants,
} from "@pipiu/ui"
import type { SoundId } from "@pipiu/core"
import { useUiSound } from "../hooks/use-ui-sound"
import { SITE_GITHUB_URL, SITE_X_URL } from "../lib/site"
import { spatialFromEvent } from "../lib/spatial"
import {
  SPONSOR_CONFIG,
  getTierCheckoutUrl,
  sponsorFaqItems,
  sponsorSupportAreas,
  sponsorTiers,
  type SponsorRecord,
} from "../lib/sponsors"
import { FaqAccordion } from "./faq-accordion"
import { PageEndNav } from "./page-end-nav"
import { SoundTileButton } from "./sound"
import { ExternalLink, SoundLink } from "./sound-link"
import { SponsorShowcase } from "./sponsor-showcase"

export function SponsorView({
  sponsorUrl = SPONSOR_CONFIG.profileUrl,
  sponsors,
}: {
  sponsorUrl?: string
  sponsors: readonly SponsorRecord[]
}) {
  const [playCounts, setPlayCounts] = useState<Record<string, number>>({})

  const { playCue, stop } = usePipiu()
  const { playUi, onIconHover } = useUiSound()

  function auditionIcon(key: string, soundId: SoundId, event: MouseEvent<HTMLButtonElement>) {
    setPlayCounts((counts) => ({ ...counts, [key]: (counts[key] ?? 0) + 1 }))
    stop()
    void playCue(soundId, {
      spatial: spatialFromEvent(event, { distance: 0.28, intensity: 0.85 }),
    }).catch(() => {})
  }

  function handleScrollToTiers(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault()
    playUi("tap", event)
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    document.getElementById("tiers")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" })
    window.history.replaceState(null, "", "#tiers")
  }

  return (
    <article className={cn("sponsor-page", pageContainerVariants({ size: "md" }))}>
      <header>
        <div className="flex items-center gap-3">
          <SoundTileButton
            soundId="heart"
            label="Play heart cue"
            playId={playCounts["hero:heart"] ?? 0}
            size="sm"
            onPointerEnter={onIconHover}
            onClick={(event) => auditionIcon("hero:heart", "heart", event)}
          />
          <h1 tabIndex={-1} className="text-foreground">
            Sponsor Pipiu
          </h1>
        </div>

        <p className="mt-2 text-muted-foreground">
          Help keep Pipiu free, open source, and independently crafted.
        </p>

        <p className="mt-4 text-secondary-text">
          Pipiu ships 24 procedurally synthesized Web Audio sounds, native spatial audio,
          multi-framework adapters, and offline WAV export with zero external audio files, zero
          tracking, and no paywalls—built independently by Allen Labrague.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button asChild variant="default" size="md" className="group">
            <a
              href={sponsorUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => playUi("click", event)}
            >
              Sponsor on GitHub
              <LinkArrow direction="up-right" tone="on-primary" />
            </a>
          </Button>

          <Button asChild variant="secondary" size="md">
            <a href="#tiers" onPointerEnter={onIconHover} onClick={handleScrollToTiers}>
              View tiers
            </a>
          </Button>

          <ExternalLink href={SITE_GITHUB_URL} variant="muted" size="md" hoverSound>
            View repository
          </ExternalLink>
        </div>
      </header>

      <PageSection id="what-it-funds" aria-labelledby="what-it-funds-heading" spacing="md">
        <SectionHeader
          headingId="what-it-funds-heading"
          title="What sponsorship supports."
          description="Contributions directly fund engineering time, acoustic tuning, and hosting across the library."
        />

        <Surface variant="muted" padding="md" className="mt-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {sponsorSupportAreas.map((area) => {
              const key = `area:${area.id}`
              return (
                <Surface key={area.id} variant="default" padding="none" radius="xl" className="p-4">
                  <SoundTileButton
                    soundId={area.soundId}
                    label={`Play ${area.soundId} cue for ${area.title}`}
                    playId={playCounts[key] ?? 0}
                    size="sm"
                    onPointerEnter={onIconHover}
                    onClick={(event) => auditionIcon(key, area.soundId, event)}
                  />

                  <h3 className="mt-3.5 font-semibold text-foreground">{area.title}</h3>
                  <p className="mt-1 text-muted-foreground">{area.description}</p>
                </Surface>
              )
            })}
          </div>
        </Surface>
      </PageSection>

      <PageSection id="tiers" aria-labelledby="tiers-heading" spacing="md">
        <SectionHeader
          headingId="tiers-heading"
          title="Ways to sponsor."
          description="Choose a one-time Supporter contribution or a monthly Backer or Partner sponsorship on GitHub Sponsors—every tier is recognized on the home screen."
        />

        <Surface variant="muted" padding="md" className="mt-6 grid gap-3">
          {sponsorTiers.map((tier) => {
            const key = `tier:${tier.id}`
            const checkoutHref = getTierCheckoutUrl(tier, sponsorUrl)
            const isPartner = tier.id === "partner"

            return (
              <Surface key={tier.id} variant="default" padding="md" radius="xl">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <SoundTileButton
                      soundId={tier.soundId}
                      label={`Play ${tier.soundId} cue for ${tier.name} tier`}
                      playId={playCounts[key] ?? 0}
                      size="sm"
                      onPointerEnter={onIconHover}
                      onClick={(event) => auditionIcon(key, tier.soundId, event)}
                    />
                    <div>
                      <h3 className="font-semibold text-foreground">{tier.name}</h3>
                      <p className="text-muted-foreground">{tier.audience}</p>
                    </div>
                  </div>

                  <Badge variant="subtle" size="md" mono>
                    {tier.amountLabel}
                  </Badge>
                </div>

                <p className="mt-3.5 text-secondary-text">{tier.summary}</p>

                <ul className="mt-3 grid list-disc gap-1.5 pl-5 text-secondary-text">
                  {tier.perks.map((perk) => (
                    <li key={perk}>{perk}</li>
                  ))}
                </ul>

                <div className="mt-4">
                  <Button
                    asChild
                    variant={isPartner ? "default" : "secondary"}
                    size="md"
                    className="group"
                  >
                    <a
                      href={checkoutHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onPointerEnter={onIconHover}
                      onClick={(event) => playUi("click", event)}
                    >
                      {tier.ctaLabel}
                      <LinkArrow direction="up-right" tone={isPartner ? "on-primary" : "muted"} />
                    </a>
                  </Button>
                </div>
              </Surface>
            )
          })}

          <Surface
            variant="default"
            padding="bar"
            radius="xl"
            className="flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex flex-wrap items-center gap-3.5">
              <Button asChild variant="default" size="md" className="group">
                <a
                  href={sponsorUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => playUi("click", event)}
                >
                  Sponsor on GitHub
                  <LinkArrow direction="up-right" tone="on-primary" />
                </a>
              </Button>

              <ExternalLink href={SITE_GITHUB_URL} variant="muted" size="md" hoverSound>
                View repository
              </ExternalLink>

              <SoundLink cue="tap" href="/license/" stopOnNavigate variant="muted">
                License &amp; permissions
              </SoundLink>
            </div>
          </Surface>
        </Surface>
      </PageSection>

      <PageSection id="sponsors" aria-labelledby="sponsors-heading" spacing="md">
        <SectionHeader
          headingId="sponsors-heading"
          title="Sponsors."
          description="People, studios, and companies helping keep Pipiu free for everyone—listed with explicit permission."
        />

        <Surface variant="muted" padding="md" className="mt-6">
          <SponsorShowcase sponsors={sponsors} slotHref={sponsorUrl} slotExternal />
        </Surface>
      </PageSection>

      <PageSection id="other-ways" aria-labelledby="other-ways-heading" spacing="md">
        <SectionHeader
          headingId="other-ways-heading"
          title="Other ways to help."
          description="Non-financial support makes just as much difference to an open-source library."
        />

        <Surface variant="subtle" padding="none" divided className="mt-6 border-black/[0.06]">
          <a
            href={SITE_GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => playUi("click", event)}
            className="group flex items-center justify-between gap-4 rounded-t-[15px] px-4 py-3.5 no-underline transition-colors duration-150 hover:bg-black/[0.02] sm:px-5"
          >
            <div className="min-w-0">
              <span className="block font-medium text-foreground">Star &amp; share on GitHub</span>
              <span className="block text-muted-foreground">
                Help other developers discover Pipiu and report edge cases.
              </span>
            </div>
            <LinkArrow direction="up-right" tone="muted" className="size-4" />
          </a>

          <SoundLink
            cue="tap"
            href="/docs/#contributing"
            stopOnNavigate
            className="group flex items-center justify-between gap-4 px-4 py-3.5 no-underline transition-colors duration-150 hover:bg-black/[0.02] sm:px-5"
          >
            <div className="min-w-0">
              <span className="block font-medium text-foreground">
                Contribute code, presets, or docs
              </span>
              <span className="block text-muted-foreground">
                Review the contributing guide and workspace conventions.
              </span>
            </div>
            <LinkArrow direction="right" tone="muted" className="size-4" />
          </SoundLink>

          <a
            href={SITE_X_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => playUi("click", event)}
            className="group flex items-center justify-between gap-4 rounded-b-[15px] px-4 py-3.5 no-underline transition-colors duration-150 hover:bg-black/[0.02] sm:px-5"
          >
            <div className="min-w-0">
              <span className="block font-medium text-foreground">
                Share what you built with @a11endev
              </span>
              <span className="block text-muted-foreground">
                Tag your site, app, or custom WAV experiments using Pipiu.
              </span>
            </div>
            <LinkArrow direction="up-right" tone="muted" className="size-4" />
          </a>
        </Surface>
      </PageSection>

      <PageSection id="faq" aria-labelledby="sponsor-faq-heading" spacing="md">
        <SectionHeader
          headingId="sponsor-faq-heading"
          title="Sponsor FAQ."
          description="Common questions about supporting Pipiu, recognition, and licensing."
        />

        <FaqAccordion items={sponsorFaqItems} className="mt-6" />
      </PageSection>

      <PageEndNav href="/sounds/" label="Explore all 24 sounds" bordered />
    </article>
  )
}
