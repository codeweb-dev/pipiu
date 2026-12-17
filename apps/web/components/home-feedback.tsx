"use client"

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react"
import {
  Button,
  Check,
  Chip,
  Copy,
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
  buildFeedbackIssueUrl,
  feedbackTopics,
  formatFeedbackNote,
  type FeedbackTopicId,
} from "../lib/feedback"
import { SITE_GITHUB_ISSUES_URL, SITE_X_HANDLE, SITE_X_URL } from "../lib/site"
import { SoundIcon } from "./sound-icons"
import { ExternalLink } from "./sound-link"

const DEFAULT_STATUS_TEXT =
  "Nothing is sent from this page — drafts open on GitHub or copy locally."

export function HomeFeedback() {
  const [topicId, setTopicId] = useState<FeedbackTopicId>("sound-idea")
  const [message, setMessage] = useState("")
  const [topicPulses, setTopicPulses] = useState<Partial<Record<FeedbackTopicId, number>>>({})
  const [copied, setCopied] = useState(false)
  const [validationError, setValidationError] = useState(false)
  const [statusMessage, setStatusMessage] = useState("")

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const copyTimerRef = useRef<number | undefined>(undefined)

  const { playUi } = useUiSound()

  const activeTopic = feedbackTopics.find((topic) => topic.id === topicId) ?? feedbackTopics[0]!
  const issueUrl = buildFeedbackIssueUrl(activeTopic, message)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== undefined) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  function clearCopyTimer() {
    if (copyTimerRef.current !== undefined) {
      window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = undefined
    }
  }

  function handleSelectTopic(nextTopicId: FeedbackTopicId, event: MouseEvent<HTMLButtonElement>) {
    setTopicId(nextTopicId)
    setTopicPulses((prev) => ({ ...prev, [nextTopicId]: (prev[nextTopicId] ?? 0) + 1 }))
    setValidationError(false)
    clearCopyTimer()
    setCopied(false)
    setStatusMessage("")
    playUi("select", event)
  }

  function handleMessageChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setMessage(event.target.value)
    setValidationError(false)
    clearCopyTimer()
    setCopied(false)
    setStatusMessage("")
  }

  function handleMessageKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (!(event.metaKey || event.ctrlKey) || event.key !== "Enter") return
    event.preventDefault()

    if (!message.trim()) {
      setValidationError(true)
      setStatusMessage("Write a short note first, or open GitHub Issues directly.")
      playUi("error", textareaRef.current)
      return
    }

    window.open(issueUrl, "_blank", "noopener,noreferrer")
    setValidationError(false)
    setStatusMessage("Opened draft in a new GitHub tab.")
    playUi("send", textareaRef.current)
  }

  function handleOpenGithub(event: MouseEvent<HTMLAnchorElement>) {
    if (!message.trim()) {
      event.preventDefault()
      setValidationError(true)
      setStatusMessage("Write a short note first, or open GitHub Issues directly.")
      textareaRef.current?.focus()
      playUi("error", event)
      return
    }

    setValidationError(false)
    setStatusMessage("Opened draft in a new GitHub tab.")
    playUi("send", event)
  }

  async function handleCopy(event: MouseEvent<HTMLButtonElement>) {
    const target = event.currentTarget
    if (!message.trim()) {
      setValidationError(true)
      setStatusMessage("Write a short note before copying.")
      textareaRef.current?.focus()
      playUi("error", target)
      return
    }

    try {
      await navigator.clipboard.writeText(formatFeedbackNote(activeTopic, message))
      clearCopyTimer()
      setCopied(true)
      setValidationError(false)
      setStatusMessage("Copied feedback note to clipboard.")
      playUi("success", target)
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false)
        copyTimerRef.current = undefined
      }, 2000)
    } catch {
      clearCopyTimer()
      setCopied(false)
      setValidationError(true)
      setStatusMessage("Clipboard access was blocked. Copy your note from the field above.")
      playUi("error", target)
    }
  }

  function handleClear(event: MouseEvent<HTMLButtonElement>) {
    setMessage("")
    setValidationError(false)
    clearCopyTimer()
    setCopied(false)
    setStatusMessage("")
    textareaRef.current?.focus()
    playUi("deselect", event)
  }

  return (
    <PageSection id="feedback" aria-labelledby="home-feedback-heading">
      <SectionHeader
        headingId="home-feedback-heading"
        title="Feedback."
        description="Have a sound idea, found a bug, or want to share a quick thought? Draft a note to open on GitHub or reach out directly on X."
      />

      <Surface variant="muted" padding="md" className="mt-7 grid gap-3">
        <Surface variant="default" padding="md" radius="xl">
          <div role="group" aria-label="Feedback topic" className="flex flex-wrap gap-2">
            {feedbackTopics.map((topic) => (
              <Chip
                key={topic.id}
                variant="subtle"
                size="lg"
                active={topic.id === topicId}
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
            aria-describedby="home-feedback-status"
            className="mt-2"
          />

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <Button asChild variant="default" size="md" className="group">
              <a
                href={issueUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleOpenGithub}
              >
                Open on GitHub
                <LinkArrow direction="up-right" tone="on-primary" />
              </a>
            </Button>

            <Button variant="secondary" size="md" onClick={handleCopy}>
              {copied ? (
                <Check className="size-3.5 text-foreground" aria-hidden="true" />
              ) : (
                <Copy className="size-3.5 text-muted-foreground" aria-hidden="true" />
              )}
              <span>{copied ? "Copied" : "Copy note"}</span>
            </Button>

            {message.length > 0 && (
              <Button variant="ghost" size="md" onClick={handleClear} className="px-3">
                Clear
              </Button>
            )}
          </div>

          <p
            id="home-feedback-status"
            role="status"
            aria-live="polite"
            className={cn("mt-3", validationError ? "text-foreground" : "text-muted-foreground")}
          >
            {statusMessage || DEFAULT_STATUS_TEXT}
          </p>
        </Surface>

        <Surface
          variant="default"
          padding="bar"
          radius="xl"
          className="flex flex-wrap items-center gap-x-5 gap-y-2"
        >
          <ExternalLink href={SITE_GITHUB_ISSUES_URL} size="md">
            GitHub Issues
          </ExternalLink>

          <ExternalLink href={SITE_X_URL} variant="muted" size="md">
            Message {SITE_X_HANDLE} on X
          </ExternalLink>
        </Surface>
      </Surface>
    </PageSection>
  )
}
