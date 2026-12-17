import type { DocPageDefinition } from "./types.ts"
import { code, docLink, strong } from "./types.ts"

export const guidePages: Record<"examples", DocPageDefinition> = {
  examples: {
    id: "examples",
    title: "Real-World Examples",
    keywords: [
      "examples",
      "patterns",
      "recipes",
      "buttons",
      "forms",
      "validation",
      "checkbox",
      "switch",
      "dialog",
      "dropdown",
      "toast",
      "notification",
      "chat",
      "messaging",
      "dashboard",
      "ecommerce",
      "cart",
      "ai",
      "async",
      "chain",
      "combine",
      "sequence",
      "delay",
    ],
    description: [
      "Practical patterns for buttons, forms, switches, dialogs, toasts, chat, dashboards, commerce, and AI apps.",
    ],
    blocks: [
      { type: "demo", id: "real-world-examples" },
      {
        type: "section",
        heading: "Principles of calm UI audio",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Reward clear intent:"),
                " Play sounds on deliberate actions (clicks, toggles, submits) and real outcomes (saved, failed, received).",
              ],
              [
                strong("Keep ambient motion silent:"),
                " Never play sounds on scrolling, table row hover, page mounts, polling, or per-token AI streaming.",
              ],
              [
                strong("Use matched pairs:"),
                " Pair ",
                code("toggle-on"),
                " / ",
                code("toggle-off"),
                ", ",
                code("select"),
                " / ",
                code("deselect"),
                ", ",
                code("open"),
                " / ",
                code("close"),
                ", and ",
                code("send"),
                " / ",
                code("receive"),
                ".",
              ],
              [
                strong("Always pair with visuals:"),
                " Show visible state changes and offer a global mute toggle.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Buttons & navigation",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Use ",
              code("click"),
              " for primary buttons, ",
              code("tap"),
              " for softer touch targets, ",
              code("back"),
              " for undo or back navigation, and ",
              code("swipe"),
              " for tabs or carousels:",
            ],
          },
          {
            type: "code",
            title: "src/components/NavigationBar.tsx",
            language: "tsx",
            highlightLines: [6, 12, 16],
            code: `"use client"

import { SoundButton, useSound } from "@pipiu/react"

export function NavigationBar({ onBack, onSelectTab }: { onBack: () => void; onSelectTab: (tab: string) => void }) {
  const swipe = useSound("swipe")

  return (
    <nav className="flex items-center gap-2">
      <SoundButton sound="back" onClick={onBack}>
        Back
      </SoundButton>

      {["Overview", "Activity", "Settings"].map((tab) => (
        <button
          key={tab}
          type="button"
          onClick={(event) => {
            void swipe.play(undefined, event.nativeEvent)
            onSelectTab(tab)
          }}
        >
          {tab}
        </button>
      ))}
    </nav>
  )
}`,
          },
        ],
      },
      {
        type: "section",
        heading: "Forms & validation",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Keep typing silent. Play ",
              code("error"),
              " when validation fails, ",
              code("warning"),
              " for caution notices, and ",
              code("success"),
              " on save:",
            ],
          },
          {
            type: "code",
            title: "src/components/ProfileForm.tsx",
            language: "tsx",
            highlightLines: [9, 13, 19],
            code: `"use client"

import { useState, type FormEvent } from "react"
import { pipiu, spatialFromInteraction } from "@pipiu/core"

export function ProfileForm() {
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const spatial = spatialFromInteraction(event.nativeEvent)

    if (!email.includes("@")) {
      setStatus("Enter a valid email address.")
      await pipiu.play("error", { spatial })
      return
    }

    setStatus("Saved.")
    await pipiu.play("success", { spatial })
  }

  return (
    <form onSubmit={handleSubmit}>
      <input value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email" />
      <button type="submit">Save</button>
      {status && <p role="status">{status}</p>}
    </form>
  )
}`,
          },
        ],
      },
      {
        type: "section",
        heading: "Checkboxes & switches",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Pair ",
              code("toggle-on"),
              " / ",
              code("toggle-off"),
              " for switches and ",
              code("select"),
              " / ",
              code("deselect"),
              " for checkboxes:",
            ],
          },
          {
            type: "code",
            title: "src/components/PreferenceControls.tsx",
            language: "tsx",
            highlightLines: [6, 7, 13, 21],
            code: `"use client"

import { useSound } from "@pipiu/react"

export function PreferenceControls({
  enabled,
  onToggle,
  checked,
  onCheck,
}: {
  enabled: boolean
  onToggle: (next: boolean) => void
  checked: boolean
  onCheck: (next: boolean) => void
}) {
  const toggleOn = useSound("toggle-on")
  const toggleOff = useSound("toggle-off")
  const select = useSound("select")
  const deselect = useSound("deselect")

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={(e) => {
          const next = !enabled
          void (next ? toggleOn : toggleOff).play(undefined, e.nativeEvent)
          onToggle(next)
        }}
      >
        Notifications: {enabled ? "On" : "Off"}
      </button>

      <label>
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => {
            const next = e.target.checked
            void (next ? select : deselect).play(undefined, e.target)
            onCheck(next)
          }}
        />
        Weekly digest
      </label>
    </div>
  )
}`,
          },
        ],
      },
      {
        type: "section",
        heading: "Dropdowns & dialogs",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Play ",
              code("open"),
              " when opening a menu or modal, ",
              code("select"),
              " when picking an option, and ",
              code("close"),
              " when dismissing:",
            ],
          },
          {
            type: "code",
            title: "src/components/ActionMenu.tsx",
            language: "tsx",
            highlightLines: [9, 10, 14, 21],
            code: `"use client"

import { useState } from "react"
import { useSound } from "@pipiu/react"

export function ActionMenu({ onAction }: { onAction: (action: string) => void }) {
  const [isOpen, setIsOpen] = useState(false)
  const openSound = useSound("open")
  const closeSound = useSound("close")
  const selectSound = useSound("select")

  return (
    <div>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={(e) => {
          const next = !isOpen
          void (next ? openSound : closeSound).play(undefined, e.nativeEvent)
          setIsOpen(next)
        }}
      >
        Actions
      </button>

      {isOpen && (
        <ul role="menu">
          {["Duplicate", "Export WAV", "Archive"].map((item) => (
            <li key={item}>
              <button
                type="button"
                role="menuitem"
                onClick={(e) => {
                  void selectSound.play(undefined, e.nativeEvent)
                  setIsOpen(false)
                  onAction(item)
                }}
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}`,
          },
        ],
      },
      {
        type: "section",
        heading: "Notifications & toasts",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Map toast severity to ",
              code("notification"),
              ", ",
              code("success"),
              ", ",
              code("warning"),
              ", or ",
              code("error"),
              ", and pan toward the corner where toasts appear:",
            ],
          },
          {
            type: "code",
            title: "src/lib/notify.ts",
            language: "ts",
            highlightLines: [3, 12],
            code: `import { pipiu, type SoundId } from "@pipiu/core"

const TOAST_SOUNDS: Record<"info" | "success" | "warning" | "error", SoundId> = {
  info: "notification",
  success: "success",
  warning: "warning",
  error: "error",
}

export function playToastSound(kind: keyof typeof TOAST_SOUNDS) {
  // Position gently in the bottom-right corner
  void pipiu.play(TOAST_SOUNDS[kind], {
    spatial: { x: 0.7, y: -0.6, distance: 0.35, intensity: 0.75 },
  })
}`,
          },
        ],
      },
      {
        type: "section",
        heading: "Messaging",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Separate outgoing and incoming messages spatially: ",
              code("send"),
              " on the right, ",
              code("receive"),
              " on the left, ",
              code("message"),
              " for new threads, and ",
              code("heart"),
              " for reactions:",
            ],
          },
          {
            type: "code",
            title: "src/lib/chat-audio.ts",
            language: "ts",
            highlightLines: [4, 9, 14],
            code: `import { pipiu } from "@pipiu/core"

export function onSendMessage() {
  void pipiu.play("send", { spatial: { x: 0.45, y: -0.25, distance: 0.25, intensity: 0.8 } })
}

export function onReceiveMessage() {
  // Incoming socket messages play once the user has interacted with the page
  void pipiu.play("receive", { spatial: { x: -0.45, y: 0.1, distance: 0.35, intensity: 0.8 } })
}

export function onReactHeart() {
  void pipiu.play("heart", { spatial: { x: 0.1, y: 0, distance: 0.2, intensity: 0.7 } })
}`,
          },
        ],
      },
      {
        type: "section",
        heading: "Dashboards",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Keep dashboard audio subtle and crisp: ",
              code("select"),
              " for date filters, ",
              code("toggle-on"),
              " / ",
              code("toggle-off"),
              " for panels, and ",
              code("complete"),
              " when exports finish:",
            ],
          },
          {
            type: "code",
            title: "src/components/DashboardFilters.tsx",
            language: "tsx",
            highlightLines: [7, 15],
            code: `"use client"

import { select } from "@pipiu/core/sounds/select"
import { spatialFromInteraction } from "@pipiu/core"

export function DateRangeTabs({ range, onChange }: { range: string; onChange: (r: string) => void }) {
  const ranges = ["24h", "7d", "30d", "90d"]

  return (
    <div role="tablist" aria-label="Date range">
      {ranges.map((item, index) => (
        <button
          key={item}
          role="tab"
          aria-selected={range === item}
          onClick={(e) => {
            void select.play({
              pitch: 0.96 + index * 0.04,
              volume: 0.65,
              spatial: spatialFromInteraction(e.nativeEvent),
            })
            onChange(item)
          }}
        >
          {item}
        </button>
      ))}
    </div>
  )
}`,
          },
        ],
      },
      {
        type: "section",
        heading: "E-commerce",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Use ",
              code("pop"),
              " for Add to Cart, ",
              code("tap"),
              " for quantity steppers, ",
              code("heart"),
              " / ",
              code("deselect"),
              " for wishlist toggles, and ",
              code("complete"),
              " on checkout:",
            ],
          },
          {
            type: "code",
            title: "src/components/ProductCard.tsx",
            language: "tsx",
            highlightLines: [6, 7, 15, 24],
            code: `"use client"

import { useSound } from "@pipiu/react"

export function ProductActions({
  inWishlist,
  onAddToCart,
  onToggleWishlist,
}: {
  inWishlist: boolean
  onAddToCart: () => void
  onToggleWishlist: () => void
}) {
  const pop = useSound("pop")
  const heart = useSound("heart")
  const deselect = useSound("deselect")

  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={(e) => {
          void pop.play(undefined, e.nativeEvent)
          onAddToCart()
        }}
      >
        Add to cart
      </button>

      <button
        type="button"
        aria-pressed={inWishlist}
        onClick={(e) => {
          void (inWishlist ? deselect : heart).play(undefined, e.nativeEvent)
          onToggleWishlist()
        }}
      >
        {inWishlist ? "Saved" : "Save"}
      </button>
    </div>
  )
}`,
          },
        ],
      },
      {
        type: "section",
        heading: "AI applications",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Play ",
              code("send"),
              " on prompt submit, ",
              code("sparkle"),
              " when starting a generative tool, ",
              code("complete"),
              " when a response finishes, and ",
              code("error"),
              " on failure:",
            ],
          },
          {
            type: "callout",
            tone: "warning",
            title: "Never play audio per streamed token",
            content: [
              "Trigger cues only at lifecycle boundaries (submit, start, finish, copy, or error), never inside a streaming chunk callback.",
            ],
          },
          {
            type: "code",
            title: "src/lib/ai-prompt.ts",
            language: "ts",
            highlightLines: [5, 11, 14],
            code: `import { pipiu } from "@pipiu/core"

export async function runPrompt(prompt: string, streamAnswer: (p: string) => Promise<void>) {
  // Runs inside the submit click and unlocks AudioContext
  await pipiu.play("send")

  try {
    await streamAnswer(prompt)
    await pipiu.play("complete", { volume: 0.75 })
  } catch (err) {
    await pipiu.play("error")
    throw err
  }
}`,
          },
        ],
      },
      {
        type: "section",
        heading: "Async operations",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Call ",
              code("pipiu.play(...)"),
              " or ",
              code("pipiu.initialize()"),
              " inside the button click that starts the request. Once unlocked, the follow-up ",
              code("complete"),
              ", ",
              code("warning"),
              ", or ",
              code("error"),
              " cue plays cleanly when the promise settles:",
            ],
          },
          {
            type: "code",
            title: "src/lib/async-action.ts",
            language: "ts",
            highlightLines: [5, 10, 14, 17],
            code: `import { pipiu, spatialFromInteraction } from "@pipiu/core"

export async function deployProject(event: MouseEvent) {
  const spatial = spatialFromInteraction(event)

  // Immediate feedback + unlocks AudioContext on the gesture
  await pipiu.play("click", { spatial })

  try {
    const res = await fetch("/api/deploy", { method: "POST" })
    if (!res.ok) {
      await pipiu.play("warning", { spatial })
      return { ok: false as const }
    }
    await pipiu.play("complete", { spatial })
    return { ok: true as const }
  } catch {
    await pipiu.play("error", { spatial })
    return { ok: false as const }
  }
}`,
          },
        ],
      },
      {
        type: "section",
        heading: "Chaining two sounds",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Combine an immediate action cue with an outcome cue (for example, ",
              code("send"),
              " followed by ",
              code("success"),
              " or ",
              code("error"),
              ") so a single click gives instant confirmation and a clear finish. Capture ",
              code("spatialFromInteraction(...)"),
              " on the click so both sounds pan from the same button.",
            ],
          },
          {
            type: "code-tabs",
            ariaLabel: "Chaining send with success or error",
            tabs: [
              {
                id: "react",
                label: "React",
                filename: "src/components/SendActions.tsx",
                language: "tsx",
                highlightLines: [18, 21, 25],
                code: `"use client"

import type { MouseEvent } from "react"
import { spatialFromInteraction } from "@pipiu/core"
import { useSound } from "@pipiu/react"

export function SendActions({
  onSubmit,
}: {
  onSubmit: (simulateError: boolean) => Promise<boolean>
}) {
  const send = useSound("send")
  const success = useSound("success")
  const error = useSound("error")

  async function handleSend(event: MouseEvent<HTMLButtonElement>, simulateError: boolean) {
    const spatial = spatialFromInteraction(event.nativeEvent)
    const first = await send.play({ spatial })
    const [ok, completion] = await Promise.all([
      onSubmit(simulateError),
      first.status === "started" ? first.playback.finished : Promise.resolve(first.status),
    ])

    if (completion === "ended") {
      await (ok ? success : error).play({ spatial })
    }
  }

  return (
    <div className="flex gap-2">
      <button type="button" onClick={(e) => void handleSend(e, false)}>
        Send success
      </button>
      <button type="button" onClick={(e) => void handleSend(e, true)}>
        Send error
      </button>
    </div>
  )
}`,
              },
              {
                id: "core",
                label: "TypeScript (delay)",
                filename: "src/lib/send-pair.ts",
                language: "ts",
                highlightLines: [4, 9, 10],
                code: `import { createPipiu, spatialFromInteraction } from "@pipiu/core"

// Dedicated engine with overlap enabled for fixed-timing two-sound cues
const pairAudio = createPipiu({ overlap: true })

export function triggerSendFeedback(event: MouseEvent, ok: boolean) {
  const spatial = spatialFromInteraction(event)

  void pairAudio.play("send", { spatial })
  void pairAudio.play(ok ? "success" : "error", { delay: 280, spatial })
}`,
              },
            ],
          },
          {
            type: "callout",
            tone: "tip",
            title: "Back-to-back vs. fixed delay",
            content: [
              "Await ",
              code('playback.finished === "ended"'),
              " to chain cues cleanly under default ",
              code("overlap: false"),
              ", or use ",
              code("delay"),
              " on an ",
              code("overlap: true"),
              " engine for fixed timing. See ",
              docLink("Chaining & combining sounds", "playback", "chaining-and-combining-sounds"),
              " for full lifecycle details.",
            ],
          },
          {
            type: "links",
            topPadding: true,
            items: [
              {
                label: "All 24 Sounds",
                href: "/docs/#sound-library",
                docId: "sound-library",
                arrow: "right",
              },
              {
                label: "API Reference",
                href: "/docs/#api-reference",
                docId: "api-reference",
                arrow: "right",
              },
            ],
          },
        ],
      },
    ],
  },
}
