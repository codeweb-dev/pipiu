"use client"

import { memo, useMemo } from "react"
import type { SoundId, SoundOptions } from "@pipiu/core"
import { integrationExamples } from "../lib/sounds"
import { CodeSnippetTabs } from "./code-snippet-tabs"

const languages = ["JavaScript", "TypeScript", "React", "Next.js", "Vue", "Nuxt", "HTML"] as const
const EMPTY_OPTIONS: SoundOptions = Object.freeze({})

export const Frameworks = memo(function Frameworks({
  sound = "bubble",
  options = EMPTY_OPTIONS,
  variant = "card",
}: {
  sound?: SoundId
  options?: SoundOptions
  variant?: "card" | "minimal"
}) {
  const tabs = useMemo(() => {
    const examples = integrationExamples(sound, options)
    return languages.map((label) => ({
      id: label,
      label,
      code: examples[label],
      blockLabel: `${label} button example`,
    }))
  }, [options, sound])

  return (
    <CodeSnippetTabs
      tabs={tabs}
      ariaLabel="Integration"
      copyLabel={variant === "minimal" ? "Copy code" : "Copy"}
      variant={variant}
      copyWrapperClassName="framework-copy"
    />
  )
})
