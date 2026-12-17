import type { SoundId } from "@pipiu/core"
import { SITE_GITHUB_ISSUES_URL } from "./site"

export const FEEDBACK_MAX_LENGTH = 1200

export type FeedbackTopicId = "sound-idea" | "bug" | "general"

export type FeedbackTopic = {
  id: FeedbackTopicId
  label: string
  soundId: Extract<SoundId, "sparkle" | "warning" | "message">
  issuePrefix: string
  githubLabel: string
  placeholder: string
}

export const feedbackTopics: readonly FeedbackTopic[] = [
  {
    id: "sound-idea",
    label: "Sound idea",
    soundId: "sparkle",
    issuePrefix: "[Sound idea]",
    githubLabel: "enhancement",
    placeholder: "Describe a UI interaction, mood, or sound you'd like to hear in Pipiu…",
  },
  {
    id: "bug",
    label: "Bug report",
    soundId: "warning",
    issuePrefix: "[Bug]",
    githubLabel: "bug",
    placeholder:
      "Share what happened, which browser or framework you used, and steps to reproduce…",
  },
  {
    id: "general",
    label: "General",
    soundId: "message",
    issuePrefix: "[Feedback]",
    githubLabel: "feedback",
    placeholder: "Tell us what works well, what feels off, or what you'd love to see next…",
  },
] as const

const MAX_TITLE_SUMMARY_LENGTH = 72

export function buildFeedbackTitle(topic: FeedbackTopic, message: string): string {
  const firstLine = message
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line.length > 0)

  if (!firstLine) {
    return `${topic.issuePrefix} `
  }

  const collapsed = firstLine.replace(/\s+/g, " ")
  if (collapsed.length <= MAX_TITLE_SUMMARY_LENGTH) {
    return `${topic.issuePrefix} ${collapsed}`
  }

  const truncated = collapsed.slice(0, MAX_TITLE_SUMMARY_LENGTH - 1).trimEnd()
  return `${topic.issuePrefix} ${truncated}…`
}

export function formatFeedbackNote(topic: FeedbackTopic, message: string): string {
  return `Topic: ${topic.label}\n\n${message.trim()}`
}

export function buildFeedbackIssueUrl(topic: FeedbackTopic, message: string): string {
  const url = new URL(`${SITE_GITHUB_ISSUES_URL}/new`)
  const trimmed = message.trim()
  const footer = `Submitted via Pipiu website feedback (${topic.label}).`
  const body = trimmed ? `${trimmed}\n\n---\n${footer}` : footer

  url.searchParams.set("labels", topic.githubLabel)
  url.searchParams.set("title", buildFeedbackTitle(topic, message))
  url.searchParams.set("body", body)

  return url.toString()
}
