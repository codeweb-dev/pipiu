import type { DocPageId } from "./docs-navigation"
import { getSiteUrl } from "./site"

export type AiProviderId = "chatgpt" | "claude"

export type AiProviderConfig = {
  id: AiProviderId
  label: string
  supportsPrefill: boolean
  buildUrl: (prompt: string) => string
}

export function getDocMarkdownPath(pageId: DocPageId): string {
  return `/docs/${pageId}.md`
}

export function getDocMarkdownUrl(pageId: DocPageId, runtimeOrigin?: string): string {
  const path = getDocMarkdownPath(pageId)
  const configured = getSiteUrl()
  if (configured) {
    return new URL(path, configured).toString()
  }
  if (runtimeOrigin) {
    try {
      return new URL(path, runtimeOrigin).toString()
    } catch {
      return path
    }
  }
  return path
}

export function buildAiDocsPrompt(markdownUrl: string): string {
  return `Read the Pipiu documentation at ${markdownUrl} and help me integrate this feature into my project using the official published @pipiu/* npm packages (v0.1.1). Follow the documented API and implementation guidelines.`
}

export const AI_PROVIDERS: Record<AiProviderId, AiProviderConfig> = {
  chatgpt: {
    id: "chatgpt",
    label: "Open in ChatGPT",
    supportsPrefill: true,
    buildUrl: (prompt) => `https://chatgpt.com/?hints=search&q=${encodeURIComponent(prompt)}`,
  },
  claude: {
    id: "claude",
    label: "Open in Claude",
    supportsPrefill: true,
    buildUrl: (prompt) => `https://claude.ai/new?q=${encodeURIComponent(prompt)}`,
  },
}
