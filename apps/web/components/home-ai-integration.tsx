import { PageSection, SectionHeader } from "@pipiu/ui"
import { AGENTS_GUIDE_PATH, AI_INTEGRATION_DESCRIPTION, AI_INTEGRATION_HEADING } from "../lib/site"
import { AiPromptCard } from "./ai-prompt-card"
import { SoundTextAnchor } from "./interactive-primitives"

export function HomeAiIntegration() {
  return (
    <PageSection id="ai-integration" aria-labelledby="home-ai-heading">
      <SectionHeader
        headingId="home-ai-heading"
        title={AI_INTEGRATION_HEADING}
        description={AI_INTEGRATION_DESCRIPTION}
      />

      <AiPromptCard className="mt-6" />

      <div className="mt-5">
        <SoundTextAnchor href={AGENTS_GUIDE_PATH} hoverSound arrow>
          View agents.md
        </SoundTextAnchor>
      </div>
    </PageSection>
  )
}
