import type { SoundId } from "@pipiu/core"
import { SITE_GITHUB_DISCUSSIONS_URL, SITE_GITHUB_ISSUES_URL } from "./site"

export const FEEDBACK_MAX_LENGTH = 1200

export type FeedbackTopicId = "sound-idea" | "bug" | "general"
export type FeedbackDestination = "discussions" | "issues"

export type FeedbackTopic = {
  id: FeedbackTopicId
  label: string
  soundId: Extract<SoundId, "sparkle" | "warning" | "message">
  destination: FeedbackDestination
  titlePrefix: string
  discussionCategory?: string
  githubLabel?: string
  placeholder: string
  actionLabel: string
  openedStatus: string
}

export const feedbackTopics: readonly FeedbackTopic[] = [
  {
    id: "sound-idea",
    label: "Sound idea",
    soundId: "sparkle",
    destination: "discussions",
    titlePrefix: "[Sound idea]",
    discussionCategory: "ideas",
    placeholder: "Describe a UI interaction, mood, or sound you'd like to hear in Pipiu…",
    actionLabel: "Open in Discussions",
    openedStatus: "Opened draft in GitHub Discussions.",
  },
  {
    id: "bug",
    label: "Bug report",
    soundId: "warning",
    destination: "issues",
    titlePrefix: "[Bug]",
    githubLabel: "bug",
    placeholder:
      "Share what happened, which browser or framework you used, and steps to reproduce…",
    actionLabel: "Open GitHub Issue",
    openedStatus: "Opened draft in GitHub Issues.",
  },
  {
    id: "general",
    label: "General",
    soundId: "message",
    destination: "discussions",
    titlePrefix: "[Feedback]",
    discussionCategory: "general",
    placeholder: "Ask a question, suggest a feature, or tell us what you'd love to see next…",
    actionLabel: "Open in Discussions",
    openedStatus: "Opened draft in GitHub Discussions.",
  },
] as const

const MAX_TITLE_SUMMARY_LENGTH = 72

function buildFeedbackTitle(topic: FeedbackTopic, message: string): string {
  const firstLine = message
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line.length > 0)

  if (!firstLine) {
    return `${topic.titlePrefix} `
  }

  const collapsed = firstLine.replace(/\s+/g, " ")
  if (collapsed.length <= MAX_TITLE_SUMMARY_LENGTH) {
    return `${topic.titlePrefix} ${collapsed}`
  }

  const truncated = collapsed.slice(0, MAX_TITLE_SUMMARY_LENGTH - 1).trimEnd()
  return `${topic.titlePrefix} ${truncated}…`
}

export function buildFeedbackUrl(topic: FeedbackTopic, message: string): string {
  const isIssue = topic.destination === "issues"
  const url = new URL(
    isIssue ? `${SITE_GITHUB_ISSUES_URL}/new` : `${SITE_GITHUB_DISCUSSIONS_URL}/new`,
  )
  const trimmed = message.trim()
  const footer = `Submitted via Pipiu website feedback (${topic.label}).`
  const body = trimmed ? `${trimmed}\n\n---\n${footer}` : footer

  if (isIssue && topic.githubLabel) {
    url.searchParams.set("labels", topic.githubLabel)
  } else if (!isIssue && topic.discussionCategory) {
    url.searchParams.set("category", topic.discussionCategory)
  }

  url.searchParams.set("title", buildFeedbackTitle(topic, message))
  url.searchParams.set("body", body)

  return url.toString()
}
