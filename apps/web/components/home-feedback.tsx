"use client"

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react"
import { ArrowUpRight, Button, Check, Copy, cn } from "@pipiu/ui"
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
    <section id="feedback" aria-labelledby="home-feedback-heading" className="mt-20 sm:mt-24">
      <h2 id="home-feedback-heading" className="text-foreground">
        Feedback.
      </h2>
      <p className="mt-1.5 text-secondary-text">
        Have a sound idea, found a bug, or want to share a quick thought? Draft a note to open on
        GitHub or reach out directly on X.
      </p>

      <div className="mt-7 grid gap-3 rounded-2xl border border-black/[0.06] bg-[#F7F7F7] p-4 sm:p-5">
        <div className="rounded-xl border border-black/[0.06] bg-background p-4 sm:p-5">
          <div role="group" aria-label="Feedback topic" className="flex flex-wrap gap-2">
            {feedbackTopics.map((topic) => {
              const isSelected = topic.id === topicId
              return (
                <button
                  key={topic.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={(event) => handleSelectTopic(topic.id, event)}
                  className={cn(
                    "inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
                    isSelected
                      ? "border-foreground bg-foreground text-primary-foreground"
                      : "border-black/[0.08] bg-[#FAFAFA] text-foreground hover:border-black/[0.16] hover:bg-[#F3F3F3]",
                  )}
                >
                  <SoundIcon
                    id={topic.soundId}
                    playId={topicPulses[topic.id] ?? 0}
                    className="size-4 shrink-0"
                  />
                  <span>{topic.label}</span>
                </button>
              )
            })}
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

          <textarea
            id="home-feedback-message"
            ref={textareaRef}
            rows={4}
            maxLength={FEEDBACK_MAX_LENGTH}
            value={message}
            onChange={handleMessageChange}
            onKeyDown={handleMessageKeyDown}
            placeholder={activeTopic.placeholder}
            aria-invalid={validationError || undefined}
            aria-describedby="home-feedback-status"
            className={cn(
              "mt-2 block min-h-[112px] w-full resize-y rounded-xl border bg-[#FAFAFA] px-3.5 py-3 text-base leading-6 font-medium text-foreground placeholder:text-muted-foreground transition-[border-color,background-color] duration-150 hover:border-black/[0.18] focus:border-foreground focus:bg-background motion-reduce:transition-none",
              validationError ? "border-foreground" : "border-black/[0.1]",
            )}
          />

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <Button
              asChild
              variant="default"
              className="min-h-10 rounded-full px-4 shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
            >
              <a
                href={issueUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleOpenGithub}
                className="group"
              >
                Open on GitHub
                <ArrowUpRight
                  className="size-3.5 text-primary-foreground/80 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary-foreground motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                  aria-hidden="true"
                />
              </a>
            </Button>

            <Button
              type="button"
              variant="secondary"
              onClick={handleCopy}
              className="min-h-10 rounded-full border border-black/[0.06] bg-[#F3F3F3] px-4 text-foreground shadow-none hover:border-black/[0.1] hover:bg-[#EAEAEA]"
            >
              {copied ? (
                <Check className="size-3.5 text-foreground" aria-hidden="true" />
              ) : (
                <Copy className="size-3.5 text-muted-foreground" aria-hidden="true" />
              )}
              <span>{copied ? "Copied" : "Copy note"}</span>
            </Button>

            {message.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                onClick={handleClear}
                className="min-h-10 rounded-full px-3 text-muted-foreground hover:text-foreground"
              >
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
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-black/[0.06] bg-background px-4 py-3">
          <a
            href={SITE_GITHUB_ISSUES_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => playUi("click", event)}
            className="group inline-flex min-h-9 w-fit items-center gap-1 text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            GitHub Issues
            <ArrowUpRight
              className="size-3.5 opacity-70 transition-[transform,opacity] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
              aria-hidden="true"
            />
          </a>

          <a
            href={SITE_X_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => playUi("click", event)}
            className="group inline-flex min-h-9 w-fit items-center gap-1 text-muted-foreground underline decoration-black/15 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
          >
            Message {SITE_X_HANDLE} on X
            <ArrowUpRight
              className="size-3.5 opacity-70 transition-[transform,opacity] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </section>
  )
}
