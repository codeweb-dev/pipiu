import type { DocPageDefinition } from "./types.ts"
import { code, strong } from "./types.ts"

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
    ],
    description: [
      "Practical patterns for adding Pipiu to everyday product interfaces—with recommended sound mappings, spatial positioning, and guidance on keeping audio calm and purposeful.",
    ],
    blocks: [
      { type: "demo", id: "real-world-examples" },
      {
        type: "section",
        heading: "Principles of thoughtful UI sound design",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Great interface audio feels tactile and reassuring—never noisy or gimmicky. Follow four simple guidelines before wiring sounds across an app:",
            ],
          },
          {
            type: "list",
            items: [
              [
                strong("Reward intent, not ambient motion:"),
                " attach cues to clear user actions (clicking a primary CTA, flipping a switch, submitting a form) and meaningful outcomes (saved, failed, message received).",
              ],
              [
                strong("Know when to stay silent:"),
                " keep continuous scrolling, mouseover on every table row, passive page mounts, background polling, and per-token AI streaming completely silent.",
              ],
              [
                strong("Pair complementary states:"),
                " use matched pairs like ",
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
                " so users build effortless muscle memory.",
              ],
              [
                strong("Never convey meaning by sound alone:"),
                " always pair audio with visible UI state, inline text, or an ARIA live region, and expose a global mute toggle.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Buttons and navigation",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Use ",
              code("click"),
              " for crisp desktop button presses, ",
              code("tap"),
              " for softer touch/card presses, ",
              code("back"),
              " for reverse navigation or undo, and ",
              code("swipe"),
              " when switching tabs or carousel slides.",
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
        heading: "Forms and validation",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Keep typing silent—never trigger audio on every keystroke. Play ",
              code("error"),
              " (soft muted wood knock) when client or server validation fails, ",
              code("warning"),
              " for cautionary states (like weak passwords or unsaved changes), and ",
              code("success"),
              " once the form saves cleanly.",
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
        heading: "Checkboxes and switches",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Switches feel mechanical and directional, so pair ",
              code("toggle-on"),
              " (rightward snap) with ",
              code("toggle-off"),
              " (leftward release). Checkboxes and multi-select filters feel lighter with ",
              code("select"),
              " and ",
              code("deselect"),
              ".",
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
        heading: "Dropdowns and dialogs",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Use ",
              code("open"),
              " when a menu, command palette, or modal reveals itself, ",
              code("select"),
              " when choosing an option inside it, and ",
              code("close"),
              " when dismissing without confirming. Passing ",
              code("spatialFromElement"),
              " anchors the cue right where the dialog appears.",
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
        heading: "Notifications and toast messages",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Map each toast severity to its matching cue—",
              code("notification"),
              " for general alerts, ",
              code("success"),
              " for completed saves, ",
              code("warning"),
              " for cautionary notices, and ",
              code("error"),
              " for failures—and pan the cue toward the corner where your toast stack appears (for example, ",
              code("{ x: 0.72, y: -0.65 }"),
              " for a bottom-right toaster).",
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
  // Position gently in the bottom-right corner where toasts appear
  void pipiu.play(TOAST_SOUNDS[kind], {
    spatial: { x: 0.7, y: -0.6, distance: 0.35, intensity: 0.75 },
  })
}`,
          },
        ],
      },
      {
        type: "section",
        heading: "Messaging interfaces",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Chat and comment UIs benefit from clear directional separation: ",
              code("send"),
              " rises softly on the right when you post, ",
              code("receive"),
              " lands softly on the left when a reply arrives, ",
              code("message"),
              " highlights a new conversation thread, and ",
              code("heart"),
              " rewards reactions.",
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
  // Note: incoming socket messages play only after the user has interacted with the page
  void pipiu.play("receive", { spatial: { x: -0.45, y: 0.1, distance: 0.35, intensity: 0.8 } })
}

export function onReactHeart(event: MouseEvent) {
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
              "Analytics and admin dashboards are high-frequency work surfaces—keep audio crisp and low-volume so power users are never distracted. Use ",
              code("select"),
              " for date-range or chart filter switches, ",
              code("toggle-on"),
              " / ",
              code("toggle-off"),
              " for visibility toggles, ",
              code("complete"),
              " when a CSV/report export finishes, and ",
              code("warning"),
              " for threshold alerts.",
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
        heading: "E-commerce interactions",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Give shopping actions tactile warmth: ",
              code("pop"),
              " for Add to Cart, ",
              code("tap"),
              " for quantity increment/decrement, ",
              code("heart"),
              " for saving to wishlist, ",
              code("deselect"),
              " for removing an item, and ",
              code("complete"),
              " (or ",
              code("achievement"),
              ") on order confirmation.",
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
        heading: "AI application interactions",
        blocks: [
          {
            type: "paragraph",
            content: [
              "AI interfaces involve async generation and streaming responses. Play ",
              code("send"),
              " when submitting a prompt, ",
              code("sparkle"),
              " when kicking off a generative action (such as drafting or enhancing), ",
              code("complete"),
              " when the full response finishes, and ",
              code("error"),
              " if generation fails.",
            ],
          },
          {
            type: "callout",
            tone: "warning",
            title: "Never play audio per streamed token",
            content: [
              "Streaming LLMs emit dozens of chunks per second. Trigger cues only at lifecycle boundaries (submit, generation start, stream finish, copy answer, or error)—never inside a token chunk callback.",
            ],
          },
          {
            type: "code",
            title: "src/lib/ai-prompt.ts",
            language: "ts",
            highlightLines: [5, 11, 14],
            code: `import { pipiu } from "@pipiu/core"

export async function runPrompt(prompt: string, streamAnswer: (p: string) => Promise<void>) {
  // Triggered inside the submit button click — also unlocks AudioContext
  await pipiu.play("send")

  try {
    await streamAnswer(prompt)
    // Play a clean resolving chime once the whole stream finishes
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
        heading: "Successful and failed asynchronous operations",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Because browsers require a user gesture to unlock Web Audio, always call ",
              code("pipiu.play(...)"),
              " or ",
              code("pipiu.initialize()"),
              " inside the button click that kicks off the async request. Once unlocked, the follow-up ",
              code("success"),
              ", ",
              code("complete"),
              ", or ",
              code("error"),
              " cue will play cleanly even seconds later when the promise settles.",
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

  // Immediate tactile confirmation + unlocks AudioContext on the gesture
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
          {
            type: "links",
            topPadding: true,
            items: [
              {
                label: "Explore all 24 Sounds",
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
