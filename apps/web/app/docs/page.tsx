import type { Metadata } from "next"
import { catalog } from "pipiu"
import { DocsShell } from "../../components/docs/docs-shell"

export const metadata: Metadata = {
  title: "Documentation",
  description:
    "Guides, framework integrations, audio controls, and animated icon references for Pipiu.",
}

export default function Page() {
  return <DocsShell sounds={catalog} />
}
