"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { usePipiu } from "@pipiu/react"
import { Button, Checkbox, Input, Switch, X, cn } from "@pipiu/ui"
import type { SoundId } from "pipiu"
import { useUiSound } from "../hooks/use-ui-sound"
import { formatHorizontal, spatialFromEvent, type SpatialSource } from "../lib/spatial"
import { SoundIcon } from "./sound-icons"

type ChecklistItem = {
  id: string
  label: string
  checked: boolean
}

const initialChecklist: readonly ChecklistItem[] = [
  { id: "release-notes", label: "Ship release notes", checked: true },
  { id: "spatial-audio", label: "Preview spatial audio", checked: false },
  { id: "export-wav", label: "Export WAV assets", checked: false },
]

export function HomeExperience() {
  const [focusMode, setFocusMode] = useState(false)
  const [autoSave, setAutoSave] = useState(true)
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

  const switchFocusRef = useRef<HTMLButtonElement>(null)
  const switchSaveRef = useRef<HTMLButtonElement>(null)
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

  function handleChecklistChange(id: string, nextChecked: boolean) {
    setChecklist((items) =>
      items.map((item) => (item.id === id ? { ...item, checked: nextChecked } : item)),
    )
    triggerCue(nextChecked ? "select" : "deselect", checkboxRefs.current[id])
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

  const isSent = sentNote !== undefined
  const panPercent = lastSound ? 50 + Math.max(-1, Math.min(1, lastSound.x)) * 44 : 50

  return (
    <section
      aria-labelledby="home-experience-heading"
      className="mt-16 border-t border-black/[0.06] pt-14 sm:mt-20 sm:pt-16"
    >
      <h2 id="home-experience-heading" className="text-foreground">
        Hear it in context.
      </h2>
      <p className="mt-1.5 text-secondary-text">
        Try real interface controls wired to Pipiu’s spatial audio engine. Every cue plays from
        where you act.
      </p>

      <div className="mt-7 divide-y divide-black/[0.06] overflow-hidden rounded-2xl border border-black/[0.07] bg-[#FAFAFA]">
        <div className="grid grid-cols-1 gap-3 px-4 py-3.5 sm:grid-cols-2 sm:gap-6 sm:px-5">
          <div className="flex min-h-[34px] items-center justify-between gap-3">
            <label htmlFor="demo-focus-mode" className="cursor-pointer text-foreground select-none">
              Focus mode
            </label>
            <Switch
              ref={switchFocusRef}
              id="demo-focus-mode"
              checked={focusMode}
              onPointerEnter={onIconHover}
              onCheckedChange={(checked) => {
                setFocusMode(checked)
                triggerCue(checked ? "toggle-on" : "toggle-off", switchFocusRef.current)
              }}
            />
          </div>

          <div className="flex min-h-[34px] items-center justify-between gap-3">
            <label htmlFor="demo-auto-save" className="cursor-pointer text-foreground select-none">
              Auto-save
            </label>
            <Switch
              ref={switchSaveRef}
              id="demo-auto-save"
              checked={autoSave}
              onPointerEnter={onIconHover}
              onCheckedChange={(checked) => {
                setAutoSave(checked)
                triggerCue(checked ? "toggle-on" : "toggle-off", switchSaveRef.current)
              }}
            />
          </div>
        </div>

        <div className="px-4 py-3.5 sm:px-5">
          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-4">
            {checklist.map((item) => {
              const inputId = `demo-check-${item.id}`
              return (
                <li key={item.id} className="flex min-w-0 items-center gap-2.5">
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
                      "cursor-pointer truncate transition-colors duration-150 select-none motion-reduce:transition-none",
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

        <div className="px-4 py-3.5 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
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
                className={cn("tabular-nums", liked ? "text-foreground" : "text-muted-foreground")}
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
              <span>Send notification</span>
            </Button>
          </div>

          {notificationOpen && (
            <div
              key={notificationCount}
              className="home-banner-in mt-3 flex items-center justify-between gap-3 rounded-xl border border-black/[0.07] bg-background px-3.5 py-2.5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#F3F3F3] text-foreground">
                  <SoundIcon id="notification" playId={notificationCount} className="size-[18px]" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 font-semibold text-foreground">
                    <span>{notificationCount > 1 ? "Notification" : "New notification"}</span>
                    {notificationCount > 1 && (
                      <span className="rounded-full bg-[#F3F3F3] px-2 text-muted-foreground tabular-nums">
                        {notificationCount}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-muted-foreground">
                    Spatial cue triggered just now
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onPointerEnter={onIconHover}
                onClick={(event) => {
                  setNotificationOpen(false)
                  triggerCue("close", event)
                }}
                className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-[#F3F3F3] hover:text-foreground active:scale-[0.94] motion-reduce:transition-none motion-reduce:active:scale-100"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <div className="px-4 py-3.5 sm:px-5">
          <form onSubmit={handleSend} className="flex items-center gap-2">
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
              className="rounded-full border-black/[0.08] bg-background px-4 shadow-none placeholder:text-muted-foreground/80"
            />
            <Button
              ref={sendBtnRef}
              type="submit"
              variant="default"
              onPointerEnter={onIconHover}
              className="shrink-0 rounded-full px-4"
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
            </div>
          </>
        ) : (
          <span>Interact with any control above to hear its spatial cue.</span>
        )}
      </div>
    </section>
  )
}
