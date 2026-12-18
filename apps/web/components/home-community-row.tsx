import { getOrderedPublicSponsors, type SponsorRecord } from "../lib/sponsors"
import { GitHubStarButton } from "./github-star-button"
import { SoundLink } from "./sound-link"
import { SponsorAvatarGroup } from "./sponsors"

export function HomeCommunityRow({
  initialStarCount = null,
  sponsors,
}: {
  initialStarCount?: number | null
  sponsors: readonly SponsorRecord[]
}) {
  const publicSponsors = getOrderedPublicSponsors(sponsors)

  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <GitHubStarButton initialStarCount={initialStarCount} />

      <SponsorAvatarGroup
        sponsors={publicSponsors}
        placeholderCount={4}
        maxVisible={5}
        size="md"
        layout="overlap"
        showTooltips
        ariaLabel="Pipiu sponsors"
        action={
          <SoundLink
            cue="tap"
            hoverSound
            href="/sponsor/"
            stopOnNavigate
            variant="muted"
            arrow="right"
            className="whitespace-nowrap"
          >
            Become a sponsor
          </SoundLink>
        }
      />
    </div>
  )
}
