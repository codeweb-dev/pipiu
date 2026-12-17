import { catalog } from "@pipiu/core"
import { JsonLd } from "../../components/json-ld"
import { Library } from "../../components/library"
import { createPageMetadata } from "../../lib/site"
import { buildBreadcrumbJsonLd } from "../../lib/structured-data"

export const metadata = createPageMetadata({
  title: "Sound Library",
  description:
    "Browse and audition all 24 open-source UI sounds across Interaction, Feedback, Navigation, Controls, Delight, and Communication with native spatial audio and WAV export.",
  path: "/sounds/",
  ogImage: "/og-sounds.png",
  ogAlt: "Pipiu Sound Library — 24 procedural UI sounds with native spatial audio.",
})

export default function Page() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Sound Library", path: "/sounds/" },
        ])}
      />
      <Library sounds={catalog} />
    </>
  )
}
