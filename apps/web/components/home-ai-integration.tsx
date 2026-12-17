"use client"

import { LinkArrow, PageSection, SectionHeader, TextLink } from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import {
  AI_COMPATIBLE_AGENTS,
  AI_INTEGRATION_DESCRIPTION,
  AI_INTEGRATION_HEADING,
} from "../lib/ai-integration"
import { AGENTS_GUIDE_PATH } from "../lib/site"
import { AiPromptCard } from "./ai-prompt-card"

const agentList = `${AI_COMPATIBLE_AGENTS.slice(0, -1).join(", ")}, and ${AI_COMPATIBLE_AGENTS.at(-1)}`

export function HomeAiIntegration() {
  const { playUi } = useUiSound()

  return (
    <PageSection id="ai-integration" aria-labelledby="home-ai-heading">
      <SectionHeader
        headingId="home-ai-heading"
        title={AI_INTEGRATION_HEADING}
        description={AI_INTEGRATION_DESCRIPTION}
      />

      <AiPromptCard className="mt-6" />

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        <TextLink href={AGENTS_GUIDE_PATH} onClick={(event) => playUi("tap", event)}>
          View agents.md
          <LinkArrow direction="right" />
        </TextLink>
      </div>

      <p className="mt-3 text-muted-foreground">
        Compatible with AI coding agents such as {agentList}, or any coding agent that can read a
        Markdown URL and edit your project.
      </p>
    </PageSection>
  )
}
