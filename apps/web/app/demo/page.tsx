import { OverviewPage } from "../../components/demo/overview-page"
import { JsonLd } from "../../components/json-ld"
import { createPageMetadata } from "../../lib/site"
import { buildBreadcrumbJsonLd } from "../../lib/structured-data"

export const metadata = createPageMetadata({
  title: "Live Demo",
  description:
    "Explore Pipiu inside a realistic monochrome workspace admin dashboard. Experience all 24 procedural UI sounds, native spatial audio, drag-and-drop Kanban, Inbox, and developer code snippets.",
  path: "/demo/",
  ogAlt: "Pipiu Live Demo: Interactive workspace admin dashboard powered by Pipiu UI sounds.",
})

export default function Page() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Live Demo", path: "/demo/" },
        ])}
      />
      <OverviewPage />
    </>
  )
}
