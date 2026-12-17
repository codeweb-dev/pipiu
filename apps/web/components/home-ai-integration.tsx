"use client"

import { LinkArrow, PageSection, SectionHeader, TextLink } from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import { AI_INTEGRATION_DESCRIPTION, AI_INTEGRATION_HEADING } from "../lib/ai-integration"
import { AGENTS_GUIDE_PATH } from "../lib/site"
import { AiPromptCard } from "./ai-prompt-card"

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

      <div className="mt-5">
        <TextLink href={AGENTS_GUIDE_PATH} onClick={(event) => playUi("tap", event)}>
          View agents.md
          <LinkArrow direction="right" />
        </TextLink>
      </div>
    </PageSection>
  )
}
