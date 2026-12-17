import { JsonLd } from "../../components/json-ld"
import { SponsorView } from "../../components/sponsor-view"
import { createPageMetadata, getSponsorUrl } from "../../lib/site"
import { sponsorFaqItems, sponsors } from "../../lib/sponsors"
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "../../lib/structured-data"

export const metadata = createPageMetadata({
  title: "Sponsor",
  description:
    "Support Pipiu and help keep 24 procedural UI sounds, native spatial audio, framework adapters, and WAV export free and open source.",
  path: "/sponsor/",
})

export default function SponsorPage() {
  const sponsorUrl = getSponsorUrl()

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Sponsor", path: "/sponsor/" },
        ])}
      />
      <JsonLd data={buildFaqJsonLd(sponsorFaqItems, "/sponsor/#faq")} />
      <SponsorView sponsorUrl={sponsorUrl} sponsors={sponsors} />
    </>
  )
}
