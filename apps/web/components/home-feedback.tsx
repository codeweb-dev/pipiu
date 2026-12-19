"use client"

import { useRef, useState, type ChangeEvent, type KeyboardEvent, type MouseEvent } from "react"
import {
  Button,
  Chip,
  LinkArrow,
  PageSection,
  SectionHeader,
  Surface,
  Textarea,
  cn,
} from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import {
  FEEDBACK_MAX_LENGTH,
  buildFeedbackUrl,
  feedbackTopics,
  type FeedbackTopicId,
} from "../lib/feedback"
import { SITE_X_HANDLE, SITE_X_URL } from "../lib/site"
import { SoundIcon } from "./sound-icons"
import { ExternalLink } from "./sound-link"

export function HomeFeedback() {
  const [topicId, setTopicId] = useState<FeedbackTopicId>("sound-idea")
  const [message, setMessage] = useState("")
  const [topicPulses, setTopicPulses] = useState<Partial<Record<FeedbackTopicId, number>>>({})
  const [validationError, setValidationError] = useState(false)
  const [statusMessage, setStatusMessage] = useState("")

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const { playUi, onIconHover } = useUiSound()

  const activeTopic = feedbackTopics.find((topic) => topic.id === topicId) ?? feedbackTopics[0]!
  const feedbackUrl = buildFeedbackUrl(activeTopic, message)

  function handleSelectTopic(nextTopicId: FeedbackTopicId, event: MouseEvent<HTMLButtonElement>) {
    setTopicId(nextTopicId)
    setTopicPulses((prev) => ({ ...prev, [nextTopicId]: (prev[nextTopicId] ?? 0) + 1 }))
    setValidationError(false)
    setStatusMessage("")
    playUi("select", event)
  }

  function handleMessageChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setMessage(event.target.value)
    setValidationError(false)
    setStatusMessage("")
  }

  function handleMessageKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (!(event.metaKey || event.ctrlKey) || event.key !== "Enter") return
    event.preventDefault()

    if (!message.trim()) {
      setValidationError(true)
      setStatusMessage("Write a short note first.")
      playUi("warning", textareaRef.current)
      return
    }

    window.open(feedbackUrl, "_blank", "noopener,noreferrer")
    setValidationError(false)
    setStatusMessage(activeTopic.openedStatus)
    playUi("send", textareaRef.current)
  }

  function handleOpenGithub(event: MouseEvent<HTMLAnchorElement>) {
    if (!message.trim()) {
      event.preventDefault()
      setValidationError(true)
      setStatusMessage("Write a short note first.")
      textareaRef.current?.focus()
      playUi("warning", event)
      return
    }

    setValidationError(false)
    setStatusMessage(activeTopic.openedStatus)
    playUi("send", event)
  }

  return (
    <PageSection id="feedback" aria-labelledby="home-feedback-heading">
      <SectionHeader
        headingId="home-feedback-heading"
        title="Feedback."
        description="Share sound ideas, questions, and feedback in GitHub Discussions, or report reproducible bugs in Issues."
      />

      <Surface variant="muted" padding="md" className="mt-7">
        <Surface variant="default" padding="md" radius="xl">
          <div role="group" aria-label="Feedback topic" className="flex flex-wrap gap-2">
            {feedbackTopics.map((topic) => (
              <Chip
                key={topic.id}
                variant="subtle"
                size="lg"
                active={topic.id === topicId}
                onPointerEnter={onIconHover}
                onClick={(event) => handleSelectTopic(topic.id, event)}
              >
                <SoundIcon
                  id={topic.soundId}
                  playId={topicPulses[topic.id] ?? 0}
                  className="size-4 shrink-0"
                />
                <span>{topic.label}</span>
              </Chip>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between gap-2">
            <label htmlFor="home-feedback-message" className="font-semibold text-foreground">
              Your note
            </label>
            {message.length > 0 && (
              <span className="text-muted-foreground tabular-nums" aria-hidden="true">
                {message.length} / {FEEDBACK_MAX_LENGTH}
              </span>
            )}
          </div>

          <Textarea
            id="home-feedback-message"
            ref={textareaRef}
            size="md"
            rows={4}
            maxLength={FEEDBACK_MAX_LENGTH}
            value={message}
            onChange={handleMessageChange}
            onKeyDown={handleMessageKeyDown}
            placeholder={activeTopic.placeholder}
            invalid={validationError}
            aria-describedby={statusMessage ? "home-feedback-status" : undefined}
            className="mt-2"
          />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Button asChild variant="default" size="md" className="group">
              <a
                href={feedbackUrl}
                target="_blank"
                rel="noopener noreferrer"
                onPointerEnter={onIconHover}
                onClick={handleOpenGithub}
              >
                {activeTopic.actionLabel}
                <LinkArrow direction="up-right" tone="on-primary" />
              </a>
            </Button>

            <ExternalLink href={SITE_X_URL} variant="muted" size="md" hoverSound>
              Message {SITE_X_HANDLE} on X
            </ExternalLink>
          </div>

          {statusMessage && (
            <p
              id="home-feedback-status"
              role="status"
              aria-live="polite"
              className={cn("mt-3", validationError ? "text-foreground" : "text-muted-foreground")}
            >
              {statusMessage}
            </p>
          )}
        </Surface>
      </Surface>
    </PageSection>
  )
}
