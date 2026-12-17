import { Suspense } from "react"
import { catalog } from "@pipiu/core"
import { JsonLd } from "../../components/json-ld"
import { Playground, PlaygroundView } from "../../components/playground"
import { createPageMetadata } from "../../lib/site"
import { buildBreadcrumbJsonLd } from "../../lib/structured-data"

export const metadata = createPageMetadata({
  title: "Playground",
  description:
    "Customize Pipiu UI sounds in real time. Adjust pitch, duration, ADSR envelope, waveform, and 2D spatial audio position, then copy framework code or export a 16-bit WAV.",
  path: "/playground/",
  ogImage: "/og-playground.png",
  ogAlt: "Pipiu Playground — Shape pitch, timing, envelope, and 2D spatial audio.",
})

export default function Page() {
  const bubble = catalog.find((sound) => sound.id === "bubble")!
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Playground", path: "/playground/" },
        ])}
      />
      <Suspense fallback={<PlaygroundView sounds={catalog} sound={bubble} />}>
        <Playground sounds={catalog} fallback={bubble} />
      </Suspense>
    </>
  )
}
