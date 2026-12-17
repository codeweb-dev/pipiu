"use client"

import { useState, type MouseEvent } from "react"
import { usePipiu } from "@pipiu/react"
import { Button, Check, LinkArrow, cn } from "@pipiu/ui"
import type { SoundId } from "@pipiu/core"
import { useUiSound } from "../hooks/use-ui-sound"
import { spatialFromEvent } from "../lib/spatial"
import { SPONSOR_CONFIG, getTierCheckoutUrl, sponsorTiers } from "../lib/sponsors"
import { SoundTileButton } from "./sound"

export const sponsorTiersContainerClass =
  "mx-auto w-full max-w-[640px] px-5 sm:px-6 min-[900px]:max-w-[1120px]"

export function SponsorTiersGrid({
  sponsorUrl = SPONSOR_CONFIG.profileUrl,
  className,
}: {
  sponsorUrl?: string
  className?: string
}) {
  const [playCounts, setPlayCounts] = useState<Record<string, number>>({})

  const { playCue, stop } = usePipiu()
  const { playUi, onIconHover } = useUiSound()

  function auditionTier(key: string, soundId: SoundId, event: MouseEvent<HTMLButtonElement>) {
    setPlayCounts((counts) => ({ ...counts, [key]: (counts[key] ?? 0) + 1 }))
    stop()
    void playCue(soundId, {
      spatial: spatialFromEvent(event, { distance: 0.28, intensity: 0.85 }),
    }).catch(() => {})
  }

  return (
    <div className={cn("grid grid-cols-1 gap-5 min-[900px]:grid-cols-3", className)}>
      {sponsorTiers.map((tier) => {
        const key = `tier:${tier.id}`
        const checkoutHref = getTierCheckoutUrl(tier, sponsorUrl)
        const isPartner = tier.id === "partner"

        return (
          <div
            key={tier.id}
            className={cn(
              "relative flex min-w-0 flex-col rounded-2xl p-6 lg:p-7",
              isPartner
                ? "border border-black bg-[#0F0F0F] text-white shadow-[0_18px_40px_-20px_rgba(0,0,0,0.48),0_2px_8px_rgba(0,0,0,0.12)] ring-1 ring-inset ring-white/[0.08] [--color-focus-ring:#FFFFFF] [--color-secondary-text:rgba(255,255,255,0.78)]"
                : "border border-black/[0.07] bg-[#F7F7F7] text-foreground",
            )}
          >
            <div className="flex items-center justify-between gap-3">
              <SoundTileButton
                soundId={tier.soundId}
                label={`Play ${tier.soundId} cue for ${tier.name} tier`}
                playId={playCounts[key] ?? 0}
                size="sm"
                className={
                  isPartner
                    ? "border-white/[0.15] bg-white/[0.08] text-white shadow-none hover:border-white/[0.3] hover:bg-white/[0.14] hover:shadow-none"
                    : "bg-background"
                }
                onPointerEnter={onIconHover}
                onClick={(event) => auditionTier(key, tier.soundId, event)}
              />

              {isPartner && (
                <span className="inline-flex items-center rounded-full border border-white/[0.16] bg-white/[0.1] px-2.5 py-0.5 font-code text-code text-white/90">
                  Featured
                </span>
              )}
            </div>

            <div className="mt-5">
              <h3 className={cn("font-semibold", isPartner ? "text-white" : "text-foreground")}>
                {tier.name}
              </h3>
              <span
                className={cn(
                  "mt-0.5 block",
                  isPartner ? "text-white/65" : "text-muted-foreground",
                )}
              >
                {tier.audience}
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-1.5 tabular-nums">
              <span className={cn("font-semibold", isPartner ? "text-white" : "text-foreground")}>
                ${tier.amountUsd}
              </span>
              <span
                className={cn(
                  "font-code text-code",
                  isPartner ? "text-white/70" : "text-muted-foreground",
                )}
              >
                {tier.frequency === "one-time" ? "one-time" : "/ mo"}
              </span>
            </div>

            <p className="mt-2">{tier.summary}</p>

            <hr
              className={cn(
                "my-5 border-0 border-t",
                isPartner ? "border-white/[0.12]" : "border-black/[0.06]",
              )}
            />

            <ul className={cn("grid gap-2.5", isPartner ? "text-white/85" : "text-secondary-text")}>
              {tier.perks.map((perk) => (
                <li key={perk} className="flex items-start gap-2.5">
                  <Check
                    aria-hidden="true"
                    className={cn(
                      "mt-1 size-4 shrink-0",
                      isPartner ? "text-white" : "text-foreground/65",
                    )}
                  />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-7">
              <Button
                asChild
                variant={isPartner ? "default" : "outline"}
                size="md"
                fullWidth
                className={cn(
                  "group",
                  isPartner
                    ? "bg-white text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.2)] hover:bg-white/90"
                    : "bg-background",
                )}
              >
                <a
                  href={checkoutHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onPointerEnter={onIconHover}
                  onClick={(event) => playUi("click", event)}
                >
                  {tier.ctaLabel}
                  <LinkArrow direction="up-right" tone={isPartner ? "inherit" : "muted"} />
                </a>
              </Button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
