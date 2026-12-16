import { JsonLd } from "../../components/json-ld"
import { ReleasesView } from "../../components/releases-view"
import { releases } from "../../lib/releases"
import { createPageMetadata } from "../../lib/site"
import { buildBreadcrumbJsonLd } from "../../lib/structured-data"

export const metadata = createPageMetadata({
  title: "Releases",
  description:
    "Release notes, sound library updates, core engine improvements, and version history for Pipiu.",
  path: "/releases/",
})

export default function ReleasesPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Releases", path: "/releases/" },
        ])}
      />
      <ReleasesView entries={releases} />
    </>
  )
}
