import { catalog } from "pipiu"
import { DocsShell } from "../../components/docs/docs-shell"
import { JsonLd } from "../../components/json-ld"
import { createPageMetadata } from "../../lib/site"
import { buildBreadcrumbJsonLd } from "../../lib/structured-data"

export const metadata = createPageMetadata({
  title: "Documentation",
  description:
    "Developer documentation for Pipiu: React, Next.js, Vue, Nuxt, JavaScript, TypeScript, and plain HTML integrations, native spatial audio, WAV export, and animated SVG icons.",
  path: "/docs/",
  ogImage: "/og-docs.png",
  ogAlt: "Pipiu Documentation — React, Next.js, Vue, Nuxt, JavaScript, TypeScript & HTML.",
})

export default function Page() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Documentation", path: "/docs/" },
        ])}
      />
      <DocsShell sounds={catalog} />
    </>
  )
}
