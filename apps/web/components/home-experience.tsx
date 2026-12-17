"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { usePipiu } from "@pipiu/react"
import {
  Badge,
  Button,
  Checkbox,
  IconButton,
  InfoTooltip,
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
  const [sentNote, setSentNote] = useState<string>()
  const [sendPhase, setSendPhase] = useState<"idle" | "sending" | "sent">("idle")
  const [sendPulse, setSendPulse] = useState(0)
  const [lastSound, setLastSound] = useState<{ id: SoundId; x: number; seq: number }>()

  const switchRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const checkboxRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const sendBtnRef = useRef<HTMLButtonElement>(null)
  const sendPhaseTimerRef = useRef<number | undefined>(undefined)
  const sentTimerRef = useRef<number | undefined>(undefined)

  const { playCue, stop, configuration } = usePipiu()
  const { onIconHover, toggleSound } = useUiSound()
  const isMuted = configuration.muted || configuration.volume === 0

  useEffect(() => {
    return () => {
      if (sendPhaseTimerRef.current !== undefined) window.clearTimeout(sendPhaseTimerRef.current)
      if (sentTimerRef.current !== undefined) window.clearTimeout(sentTimerRef.current)
    }
  }, [])

  function triggerCue(id: SoundId, source?: SpatialSource) {
    const spatial = spatialFromEvent(source, { distance: 0.28, intensity: 0.85 })
    setLastSound((prev) => ({ id, x: spatial.x ?? 0, seq: (prev?.seq ?? 0) + 1 }))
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

  function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const message = draft.trim() || "Quick ping"
    setSendPulse((count) => count + 1)
    setSentNote(message)
    setSendPhase("sending")
    triggerCue("send", sendBtnRef.current)
    if (sendPhaseTimerRef.current !== undefined) window.clearTimeout(sendPhaseTimerRef.current)
    if (sentTimerRef.current !== undefined) window.clearTimeout(sentTimerRef.current)
    sendPhaseTimerRef.current = window.setTimeout(() => {
      setSendPhase("sent")
      sendPhaseTimerRef.current = undefined
    }, 280)
    sentTimerRef.current = window.setTimeout(() => {
      setSentNote(undefined)
      setSendPhase("idle")
      sentTimerRef.current = undefined
    }, 1500)
  }

  const enabledCount = settings.filter((item) => item.enabled).length
  const completedCount = checklist.filter((item) => item.checked).length
  const isSent = sentNote !== undefined
  const panPercent = lastSound ? 50 + Math.max(-1, Math.min(1, lastSound.x)) * 44 : 50

  return (
    <PageSection aria-labelledby="home-experience-heading">
      <SectionHeader
        headingId="home-experience-heading"
        title="Hear it in context."
        description="Try real interface controls wired to Pipiu’s spatial audio engine. Every cue plays from where you act."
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
                      onPointerEnter={onIconHover}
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
                      onPointerEnter={onIconHover}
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
                onPointerEnter={onIconHover}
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
                onPointerEnter={onIconHover}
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

          <form onSubmit={handleSend} className="mt-3 flex items-center gap-2">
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
                if (sentNote !== undefined) setSentNote(undefined)
                if (sendPhase !== "idle") setSendPhase("idle")
              }}
              placeholder="Write a quick note…"
            />
            <Button ref={sendBtnRef} type="submit" variant="default" size="md">
              {sendPhase === "sent" && isSent ? (
                <>
                  <SoundIcon id="success" playId={sendPulse} className="size-[18px]" />
                  <span>Sent</span>
                </>
              ) : (
                <>
                  <span className="inline-flex items-center justify-center">
                    <SoundIcon id="send" playId={sendPulse} className="size-[18px]" />
                  </span>
                  <span>Send</span>
                </>
              )}
            </Button>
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
              Played <span className="font-code text-code text-foreground">{lastSound.id}</span> ·{" "}
              {formatHorizontal(lastSound.x)}
            </span>
            <div className="flex items-center gap-3">
              {sentNote && (
                <span className="selection-reveal max-w-[180px] truncate text-muted-foreground">
                  Sent &ldquo;{sentNote}&rdquo;
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="relative inline-flex h-3 w-20 items-center justify-center"
                >
                  <span className="h-[2px] w-full rounded-full bg-black/[0.1]" />
                  <span className="absolute top-0.5 bottom-0.5 left-1/2 w-px -translate-x-1/2 bg-black/[0.15]" />
                  <span
                    className="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground transition-[left] duration-150 ease-[var(--motion-ease-out)] motion-reduce:transition-none"
                    style={{ left: `${panPercent}%` }}
                  />
                </span>
                <InfoTooltip
                  label="About spatial position indicator"
                  content="Shows where the sound is positioned left, right, or center relative to the listener based on where you clicked."
                  align="end"
                />
              </span>
            </div>
          </>
        ) : (
          <span>Interact with any control above to hear its spatial cue.</span>
        )}
      </div>
    </PageSection>
  )
}
