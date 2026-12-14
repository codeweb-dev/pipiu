import type { Metadata } from "next"
import { Suspense } from "react"
import { catalog } from "pipiu"
import { Playground, PlaygroundView } from "../../components/playground"

export const metadata: Metadata = { title: "Playground" }

export default function Page() {
  const bubble = catalog.find((sound) => sound.id === "bubble")!
  return (
    <Suspense fallback={<PlaygroundView sounds={catalog} sound={bubble} />}>
      <Playground sounds={catalog} fallback={bubble} />
    </Suspense>
  )
}
