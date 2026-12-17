"use client"

import type { SoundId, SoundOptions } from "@pipiu/core"
import { integrationExamples } from "../lib/sounds"
import { CodeSnippetTabs } from "./code-snippet-tabs"

const languages = ["JavaScript", "TypeScript", "React", "Next.js", "Vue", "Nuxt", "HTML"] as const

export function Frameworks({
  sound = "bubble",
  options = {},
  variant = "card",
}: {
  sound?: SoundId
  options?: SoundOptions
  variant?: "card" | "minimal"
}) {
  const examples = integrationExamples(sound, options)
  const tabs = languages.map((label) => ({
    id: label,
    label,
    code: examples[label],
    blockLabel: `${label} button example`,
  }))

  return (
    <CodeSnippetTabs
      tabs={tabs}
      ariaLabel="Integration"
      copyLabel={variant === "minimal" ? "Copy code" : "Copy"}
      variant={variant}
      copyWrapperClassName="framework-copy"
    />
  )
}
