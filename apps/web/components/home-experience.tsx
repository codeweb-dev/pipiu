"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { usePipiuControls } from "@pipiu/react"
import {
  Badge,
  Button,
  Checkbox,
  IconButton,
  Input,
  PageSection,
  SectionHeader,
  Surface,
  Switch,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  X,
  cn,
} from "@pipiu/ui"
import type { SoundId } from "@pipiu/core"
import { useUiSound } from "../hooks/use-ui-sound"
import { formatHorizontal, spatialFromEvent, type SpatialSource } from "../lib/spatial"
import { useWebAudioActions } from "./providers"
import { SoundIcon } from "./sound-icons"

type SettingItem = {
  id: string
  label: string
  enabled: boolean
}

type ChecklistItem = {
  id: string
  label: string
  checked: boolean
}

type SendOutcome = "success" | "error"

type LastSoundState = {
  id: SoundId
  chainFrom?: SoundId
  x: number
  seq: number
}

const initialSettings: readonly SettingItem[] = [
  { id: "focus-mode", label: "Focus mode", enabled: false },
  { id: "auto-save", label: "Auto-save", enabled: true },
  { id: "weekly-digest", label: "Weekly digest", enabled: false },
]

const initialChecklist: readonly ChecklistItem[] = [
  { id: "release-notes", label: "Ship release notes", checked: true },
  { id: "spatial-audio", label: "Preview spatial audio", checked: false },
  { id: "export-wav", label: "Export WAV assets", checked: false },
]

export function HomeExperience() {
  const [settings, setSettings] = useState<readonly SettingItem[]>(initialSettings)
  const [checklist, setChecklist] = useState<readonly ChecklistItem[]>(initialChecklist)
  const [liked, setLiked] = useState(false)
  const [likePulse, setLikePulse] = useState(0)
  const [notificationCount, setNotificationCount] = useState(0)
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [bellPulse, setBellPulse] = useState(0)
  const [draft, setDraft] = useState("Sounds great!")
  const [sendFeedback, setSendFeedback] = useState<{
    outcome: SendOutcome
    phase: "sending" | "done"
    note: string
  }>()
  const [sendSuccessPulse, setSendSuccessPulse] = useState(0)
  const [sendErrorPulse, setSendErrorPulse] = useState(0)
  const [lastSound, setLastSound] = useState<LastSoundState>()

  const switchRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const checkboxRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const sendSuccessBtnRef = useRef<HTMLButtonElement>(null)
  const sendErrorBtnRef = useRef<HTMLButtonElement>(null)
  const sendSeqRef = useRef(0)
  const sendOutcomeTimerRef = useRef<number | undefined>(undefined)
  const sendResetTimerRef = useRef<number | undefined>(undefined)

  const { playCue, stop } = useWebAudioActions()
  const { muted, volume } = usePipiuControls()
  const { onIconHover, toggleSound } = useUiSound()
  const isMuted = muted || volume === 0

  function clearSendTimers() {
    if (sendOutcomeTimerRef.current !== undefined) {
      window.clearTimeout(sendOutcomeTimerRef.current)
      sendOutcomeTimerRef.current = undefined
    }
    if (sendResetTimerRef.current !== undefined) {
      window.clearTimeout(sendResetTimerRef.current)
      sendResetTimerRef.current = undefined
    }
  }

  useEffect(() => {
    return () => {
      sendSeqRef.current += 1
      clearSendTimers()
    }
  }, [])

  function triggerCue(id: SoundId, source?: SpatialSource, options?: { chainFrom?: SoundId }) {
    if (!options?.chainFrom) {
      sendSeqRef.current += 1
      clearSendTimers()
      setSendFeedback(undefined)
    }
    const spatial = spatialFromEvent(source, { distance: 0.28, intensity: 0.85 })
    setLastSound((prev) => ({
      id,
      chainFrom: options?.chainFrom,
      x: spatial.x ?? 0,
      seq: (prev?.seq ?? 0) + 1,
    }))
    stop()
    void playCue(id, { spatial }).catch(() => {})
  }

  function handleSettingChange(id: string, nextEnabled: boolean) {
    setSettings((items) =>
      items.map((item) => (item.id === id ? { ...item, enabled: nextEnabled } : item)),
    )
    triggerCue(nextEnabled ? "toggle-on" : "toggle-off", switchRefs.current[id])
  }

  function handleChecklistChange(id: string, nextChecked: boolean) {
    const nextChecklist = checklist.map((item) =>
      item.id === id ? { ...item, checked: nextChecked } : item,
    )
    setChecklist(nextChecklist)
    const allCompleted = nextChecked && nextChecklist.every((item) => item.checked)
    triggerCue(
      allCompleted ? "complete" : nextChecked ? "select" : "deselect",
      checkboxRefs.current[id],
    )
  }

  function triggerSendSequence(outcome: SendOutcome, source?: SpatialSource) {
    const message = draft.trim() || "Quick ping"
    const seq = ++sendSeqRef.current
    clearSendTimers()

    if (outcome === "success") {
      setSendSuccessPulse((count) => count + 1)
    } else {
      setSendErrorPulse((count) => count + 1)
    }
    setSendFeedback({ outcome, phase: "sending", note: message })

    const spatial = spatialFromEvent(source, { distance: 0.28, intensity: 0.85 })
    setLastSound((prev) => ({
      id: "send",
      x: spatial.x ?? 0,
      seq: (prev?.seq ?? 0) + 1,
    }))
    stop()
    void playCue("send", { spatial }).catch(() => {})

    sendOutcomeTimerRef.current = window.setTimeout(() => {
      sendOutcomeTimerRef.current = undefined
      if (sendSeqRef.current !== seq) return
      if (outcome === "success") {
        setSendSuccessPulse((count) => count + 1)
      } else {
        setSendErrorPulse((count) => count + 1)
      }
      setSendFeedback({ outcome, phase: "done", note: message })
      triggerCue(outcome, source, { chainFrom: "send" })
    }, 280)

    sendResetTimerRef.current = window.setTimeout(() => {
      sendResetTimerRef.current = undefined
      if (sendSeqRef.current !== seq) return
      setSendFeedback(undefined)
    }, 1800)
  }

  function handleSendSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    triggerSendSequence("success", sendSuccessBtnRef.current)
  }

  const enabledCount = settings.filter((item) => item.enabled).length
  const completedCount = checklist.filter((item) => item.checked).length
  const isSuccessActive = sendFeedback?.outcome === "success"
  const isErrorActive = sendFeedback?.outcome === "error"
  const isSuccessDone = isSuccessActive && sendFeedback.phase === "done"
  const isErrorDone = isErrorActive && sendFeedback.phase === "done"
  const hoverHandler = sendFeedback?.phase === "sending" ? undefined : onIconHover
  const panPercent = lastSound ? 50 + Math.max(-1, Math.min(1, lastSound.x)) * 44 : 50

  return (
    <PageSection aria-labelledby="home-experience-heading">
      <SectionHeader
        headingId="home-experience-heading"
        title="Hear it in context."
        description="Real UI controls wired to Pipiu’s spatial audio engine."
      />

      <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <Surface variant="muted" padding="md">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-foreground">Settings</h3>
            <span className="text-muted-foreground tabular-nums">{enabledCount} / 3 on</span>
          </div>

          <Surface asChild variant="default" padding="none" radius="xl" className="mt-3">
            <ul>
              {settings.map((item) => {
                const inputId = `demo-switch-${item.id}`
                return (
                  <li
                    key={item.id}
                    className="flex min-h-11 items-center justify-between gap-3 px-3.5 py-2"
                  >
                    <label htmlFor={inputId} className="cursor-pointer text-foreground select-none">
                      {item.label}
                    </label>
                    <Switch
                      ref={(node) => {
                        switchRefs.current[item.id] = node
                      }}
                      id={inputId}
                      checked={item.enabled}
                      onPointerEnter={hoverHandler}
                      onCheckedChange={(checked) => handleSettingChange(item.id, checked)}
                    />
                  </li>
                )
              })}
            </ul>
          </Surface>
        </Surface>

        <Surface variant="muted" padding="md">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-foreground">Checklist</h3>
            <span className="text-muted-foreground tabular-nums">
              {completedCount} / {checklist.length}
            </span>
          </div>

          <Surface asChild variant="default" padding="none" radius="xl" className="mt-3">
            <ul>
              {checklist.map((item) => {
                const inputId = `demo-check-${item.id}`
                return (
                  <li key={item.id} className="flex min-h-11 items-center gap-3 px-3.5 py-2">
                    <Checkbox
                      ref={(node) => {
                        checkboxRefs.current[item.id] = node
                      }}
                      id={inputId}
                      checked={item.checked}
                      onPointerEnter={hoverHandler}
                      onCheckedChange={(value) => handleChecklistChange(item.id, value === true)}
                    />
                    <label
                      htmlFor={inputId}
                      className={cn(
                        "cursor-pointer transition-colors duration-150 select-none motion-reduce:transition-none",
                        item.checked
                          ? "text-muted-foreground line-through decoration-black/25"
                          : "text-foreground",
                      )}
                    >
                      {item.label}
                    </label>
                  </li>
                )
              })}
            </ul>
          </Surface>
        </Surface>

        <Surface variant="muted" padding="md" className="sm:col-span-2">
          <Surface variant="default" padding="none" radius="xl" className="p-4">
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-semibold text-foreground">Studio update</span>
              <span className="text-muted-foreground">Just now</span>
            </div>
            <p className="mt-1 text-secondary-text">
              Spatial cues follow where you click, toggle, or reply.
            </p>

            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="md"
                aria-pressed={liked}
                onPointerEnter={hoverHandler}
                onClick={(event) => {
                  const nextLiked = !liked
                  setLiked(nextLiked)
                  setLikePulse((count) => count + 1)
                  triggerCue(nextLiked ? "heart" : "deselect", event)
                }}
                className={cn(
                  liked &&
                    "border-black/[0.22] bg-[#F5F5F5] hover:border-black/[0.26] hover:bg-[#EFEFEF]",
                )}
              >
                <span className="inline-flex items-center justify-center">
                  <SoundIcon id="heart" playId={likePulse} className="size-[18px]" />
                </span>
                <span>{liked ? "Liked" : "Like"}</span>
                <span
                  className={cn(
                    "tabular-nums",
                    liked ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {liked ? 25 : 24}
                </span>
              </Button>

              <Button
                variant="outline"
                size="md"
                onPointerEnter={hoverHandler}
                onClick={(event) => {
                  setBellPulse((count) => count + 1)
                  setNotificationCount((count) => count + 1)
                  setNotificationOpen(true)
                  triggerCue("notification", event)
                }}
              >
                <span className="inline-flex items-center justify-center">
                  <SoundIcon id="notification" playId={bellPulse} className="size-[18px]" />
                </span>
                <span>Notify</span>
              </Button>
            </div>

            {notificationOpen && (
              <Surface
                key={notificationCount}
                variant="subtle"
                padding="xs"
                radius="xl"
                role="status"
                aria-live="polite"
                className="home-banner-in mt-3.5 flex items-center justify-between gap-3 border-black/[0.07]"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-background text-foreground shadow-[0_1px_1px_rgba(0,0,0,0.03)]">
                    <SoundIcon
                      id="notification"
                      playId={notificationCount}
                      className="size-[18px]"
                    />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 font-semibold text-foreground">
                      <span>{notificationCount > 1 ? "Notification" : "New notification"}</span>
                      {notificationCount > 1 && (
                        <Badge variant="secondary" size="sm">
                          {notificationCount}
                        </Badge>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-muted-foreground">
                      Spatial cue triggered just now
                    </p>
                  </div>
                </div>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <IconButton
                      size="sm"
                      variant="ghost"
                      aria-label="Dismiss notification"
                      onPointerEnter={hoverHandler}
                      onClick={(event) => {
                        setNotificationOpen(false)
                        triggerCue("close", event)
                      }}
                    >
                      <X className="size-3.5" aria-hidden="true" />
                    </IconButton>
                  </TooltipTrigger>
                  <TooltipContent>Dismiss notification</TooltipContent>
                </Tooltip>
              </Surface>
            )}
          </Surface>

          <form
            onSubmit={handleSendSubmit}
            className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center"
          >
            <label htmlFor="home-demo-message" className="sr-only">
              Quick message
            </label>
            <Input
              id="home-demo-message"
              size="md"
              shape="pill"
              value={draft}
              onChange={(event) => {
                setDraft(event.currentTarget.value)
                if (sendFeedback !== undefined) {
                  sendSeqRef.current += 1
                  clearSendTimers()
                  setSendFeedback(undefined)
                }
              }}
              placeholder="Write a quick note…"
              className="min-w-0 sm:flex-1"
            />
            <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    ref={sendSuccessBtnRef}
                    type="submit"
                    variant="default"
                    size="md"
                    onPointerEnter={hoverHandler}
                    className="px-3.5"
                  >
                    <span className="inline-flex items-center justify-center">
                      <SoundIcon
                        id={isSuccessDone ? "success" : "send"}
                        playId={isSuccessActive ? sendSuccessPulse : 0}
                        className="size-[18px]"
                      />
                    </span>
                    <span>Send success</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent sideOffset={6}>Plays send, then success</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    ref={sendErrorBtnRef}
                    type="button"
                    variant="outline"
                    size="md"
                    onPointerEnter={hoverHandler}
                    onClick={() => triggerSendSequence("error", sendErrorBtnRef.current)}
                    className={cn(
                      "px-3.5",
                      isErrorDone &&
                        "border-black/[0.22] bg-[#F5F5F5] hover:border-black/[0.26] hover:bg-[#EFEFEF]",
                    )}
                  >
                    <span className="inline-flex items-center justify-center">
                      <SoundIcon
                        id={isErrorDone ? "error" : "send"}
                        playId={isErrorActive ? sendErrorPulse : 0}
                        className="size-[18px]"
                      />
                    </span>
                    <span>Send error</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent sideOffset={6}>Plays send, then error</TooltipContent>
              </Tooltip>
            </div>
          </form>
        </Surface>
      </div>

      <div
        className="mt-3 flex min-h-6 flex-wrap items-center justify-between gap-3 text-muted-foreground"
        role="status"
        aria-live="polite"
      >
        {isMuted ? (
          <>
            <span>Sound is off.</span>
            <Button
              variant="link"
              size="xs"
              onClick={(event) => toggleSound(true, event)}
              className="min-h-0 px-0 py-0"
            >
              Turn sound on
            </Button>
          </>
        ) : lastSound ? (
          <>
            <span key={lastSound.seq} className="selection-reveal">
              Played{" "}
              {lastSound.chainFrom && (
                <>
                  <span className="font-code text-code text-foreground">{lastSound.chainFrom}</span>{" "}
                  →{" "}
                </>
              )}
              <span className="font-code text-code text-foreground">{lastSound.id}</span> ·{" "}
              {formatHorizontal(lastSound.x)}
            </span>
            <div className="flex items-center gap-3">
              {sendFeedback?.phase === "done" && (
                <span className="selection-reveal max-w-[180px] truncate text-muted-foreground">
                  {sendFeedback.outcome === "success"
                    ? `Sent "${sendFeedback.note}"`
                    : `Failed "${sendFeedback.note}"`}
                </span>
              )}
              <span
                aria-hidden="true"
                className="relative inline-flex h-3 w-20 items-center justify-center"
              >
                <span className="h-[2px] w-full rounded-full bg-black/[0.1]" />
                <span className="absolute top-0.5 bottom-0.5 left-1/2 w-px -translate-x-1/2 bg-black/[0.15]" />
                <span
                  className="pointer-events-none absolute inset-0 transition-transform duration-150 ease-[var(--motion-ease-out)] motion-reduce:transition-none"
                  style={{ transform: `translate3d(${panPercent}%, 0, 0)` }}
                >
                  <span className="absolute top-1/2 left-0 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground" />
                </span>
              </span>
            </div>
          </>
        ) : (
          <span>Try any control above.</span>
        )}
      </div>
    </PageSection>
  )
}
