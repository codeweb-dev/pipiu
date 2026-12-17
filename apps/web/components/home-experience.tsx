"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { usePipiu } from "@pipiu/react"
import {
  Button,
  Checkbox,
  InfoTooltip,
  Input,
  Switch,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  X,
  cn,
} from "@pipiu/ui"
import type { SoundId } from "pipiu"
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
    <section aria-labelledby="home-experience-heading" className="mt-20 sm:mt-24">
      <h2 id="home-experience-heading" className="text-foreground">
        Hear it in context.
      </h2>
      <p className="mt-1.5 text-secondary-text">
        Try real interface controls wired to Pipiu’s spatial audio engine. Every cue plays from
        where you act.
      </p>

      <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div className="rounded-2xl border border-black/[0.06] bg-[#F7F7F7] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-foreground">Settings</h3>
            <span className="text-muted-foreground tabular-nums">{enabledCount} / 3 on</span>
          </div>

          <ul className="mt-3 rounded-xl border border-black/[0.06] bg-background">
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
        </div>

        <div className="rounded-2xl border border-black/[0.06] bg-[#F7F7F7] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-foreground">Checklist</h3>
            <span className="text-muted-foreground tabular-nums">
              {completedCount} / {checklist.length}
            </span>
          </div>

          <ul className="mt-3 rounded-xl border border-black/[0.06] bg-background">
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
        </div>

        <div className="rounded-2xl border border-black/[0.06] bg-[#F7F7F7] p-4 sm:col-span-2 sm:p-5">
          <div className="rounded-xl border border-black/[0.06] bg-background p-4">
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-semibold text-foreground">Studio update</span>
              <span className="text-muted-foreground">Just now</span>
            </div>
            <p className="mt-1 text-secondary-text">
              Spatial cues follow where you click, toggle, or reply.
            </p>

            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                aria-pressed={liked}
                onPointerEnter={onIconHover}
                onClick={(event) => {
                  const nextLiked = !liked
                  setLiked(nextLiked)
                  setLikePulse((count) => count + 1)
                  triggerCue(nextLiked ? "heart" : "deselect", event)
                }}
                className={cn(
                  "min-h-10 rounded-full border-black/[0.09] bg-background px-4 text-foreground shadow-[0_1px_1px_rgba(0,0,0,0.02)] hover:border-black/[0.16] hover:bg-[#F3F3F3]",
                  liked &&
                    "border-black/[0.22] bg-[#F5F5F5] text-foreground hover:border-black/[0.26] hover:bg-[#EFEFEF]",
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
                type="button"
                variant="outline"
                onPointerEnter={onIconHover}
                onClick={(event) => {
                  setBellPulse((count) => count + 1)
                  setNotificationCount((count) => count + 1)
                  setNotificationOpen(true)
                  triggerCue("notification", event)
                }}
                className="min-h-10 rounded-full border-black/[0.09] bg-background px-4 text-foreground shadow-[0_1px_1px_rgba(0,0,0,0.02)] hover:border-black/[0.16] hover:bg-[#F3F3F3]"
              >
                <span className="inline-flex items-center justify-center">
                  <SoundIcon id="notification" playId={bellPulse} className="size-[18px]" />
                </span>
                <span>Notify</span>
              </Button>
            </div>

            {notificationOpen && (
              <div
                key={notificationCount}
                role="status"
                aria-live="polite"
                className="home-banner-in mt-3.5 flex items-center justify-between gap-3 rounded-xl border border-black/[0.07] bg-[#FAFAFA] px-3.5 py-2.5"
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
                        <span className="rounded-full bg-[#EFEFEF] px-2 text-muted-foreground tabular-nums">
                          {notificationCount}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-muted-foreground">
                      Spatial cue triggered just now
                    </p>
                  </div>
                </div>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      aria-label="Dismiss notification"
                      onClick={(event) => {
                        setNotificationOpen(false)
                        triggerCue("close", event)
                      }}
                      className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-[#EFEFEF] hover:text-foreground active:scale-[0.94] motion-reduce:transition-none motion-reduce:active:scale-100"
                    >
                      <X className="size-3.5" aria-hidden="true" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>Dismiss notification</TooltipContent>
                </Tooltip>
              </div>
            )}
          </div>

          <form onSubmit={handleSend} className="mt-3 flex items-center gap-2">
            <label htmlFor="home-demo-message" className="sr-only">
              Quick message
            </label>
            <Input
              id="home-demo-message"
              value={draft}
              onChange={(event) => {
                setDraft(event.currentTarget.value)
                if (sentNote !== undefined) setSentNote(undefined)
                if (sendPhase !== "idle") setSendPhase("idle")
              }}
              placeholder="Write a quick note…"
              className="min-h-10 rounded-full border-black/[0.08] bg-background px-4 shadow-none placeholder:text-muted-foreground"
            />
            <Button
              ref={sendBtnRef}
              type="submit"
              variant="default"
              className="min-h-10 shrink-0 rounded-full px-4"
            >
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
        </div>
      </div>

      <div
        className="mt-3 flex min-h-6 flex-wrap items-center justify-between gap-3 text-muted-foreground"
        role="status"
        aria-live="polite"
      >
        {isMuted ? (
          <>
            <span>Sound is off.</span>
            <button
              type="button"
              onClick={(event) => toggleSound(true, event)}
              className="cursor-pointer font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
            >
              Turn sound on
            </button>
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
    </section>
  )
}
