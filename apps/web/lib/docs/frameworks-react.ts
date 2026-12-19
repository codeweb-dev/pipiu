import type { DocPageDefinition } from "./types.ts"
import { code, strong, term } from "./types.ts"

export const reactFrameworkPages: Record<"react" | "nextjs", DocPageDefinition> = {
  react: {
    id: "react",
    title: "React",
    keywords: [
      "react",
      "hooks",
      "PipiuProvider",
      "useSound",
      "usePipiuControls",
      "usePipiu",
      "SoundButton",
      "SoundTrigger",
      "vite",
    ],
    description: [
      code("@pipiu/react"),
      " gives React 18 and 19 apps reactive hooks backed by ",
      term(
        "useSyncExternalStore",
        "Subscribes React components to external audio state cleanly without extra re-renders.",
        true,
      ),
      ", a shared provider, and accessible trigger components.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Installation",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Requires ",
              code("react ^18 || ^19"),
              " and ",
              code("@pipiu/core ^0.1.1"),
              ". Works in Vite, Remix, TanStack Start, or any React app.",
            ],
          },
          {
            type: "install",
            packages: ["@pipiu/core", "@pipiu/react"],
            label: "Install Pipiu for React",
          },
          {
            type: "links",
            items: [
              {
                label: "@pipiu/react on npm",
                href: "https://www.npmjs.com/package/@pipiu/react",
                external: true,
                arrow: "up-right",
              },
              {
                label: "@pipiu/core on npm",
                href: "https://www.npmjs.com/package/@pipiu/core",
                external: true,
                arrow: "up-right",
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Setup",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Wrap your app root in ",
              code("PipiuProvider"),
              " once so hooks share a single engine and clean up on unmount:",
            ],
          },
          {
            type: "code",
            title: "src/App.tsx",
            language: "tsx",
            highlightLines: [1, 6, 8],
            code: `import { PipiuProvider } from "@pipiu/react"
import { Dashboard } from "./Dashboard"

export function App() {
  return (
    <PipiuProvider defaults={{ volume: 0.45, muted: false, spatial: true }}>
      <Dashboard />
    </PipiuProvider>
  )
}`,
          },
        ],
      },
      { type: "demo", id: "react" },
      {
        type: "section",
        heading: "Basic usage",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Use ",
              code("useSound"),
              " for custom handlers, ",
              code("SoundButton"),
              " for buttons, ",
              code("SoundTrigger"),
              " for hover/focus wrappers, or single-sound imports for tree-shaking:",
            ],
          },
          {
            type: "code-tabs",
            ariaLabel: "Basic React usage patterns",
            tabs: [
              {
                id: "hook",
                label: "useSound",
                language: "tsx",
                filename: "src/components/LikeButton.tsx",
                highlightLines: [4, 12],
                code: `import { useState } from "react"
import { useSound } from "@pipiu/react"

export function LikeButton() {
  const [liked, setLiked] = useState(false)
  const { play: playHeart, isPlaying } = useSound("heart", { pitch: 1.05 })
  const { play: playDeselect } = useSound("deselect")

  return (
    <button
      type="button"
      aria-pressed={liked}
      onClick={(event) => {
        const next = !liked
        setLiked(next)
        // Pass event.nativeEvent so spatial audio comes from the click position
        void (next ? playHeart : playDeselect)(undefined, event.nativeEvent)
      }}
    >
      {liked ? "Liked" : "Like"} {isPlaying ? "·" : ""}
    </button>
  )
}`,
              },
              {
                id: "components",
                label: "Components",
                language: "tsx",
                filename: "src/components/ActionBar.tsx",
                highlightLines: [6, 10],
                code: `import { SoundButton, SoundTrigger } from "@pipiu/react"

export function ActionBar({ onSend }: { onSend: () => void }) {
  return (
    <div className="flex items-center gap-2">
      <SoundButton sound="send" soundOptions={{ pitch: 1.04 }} onClick={onSend}>
        Send message
      </SoundButton>

      <SoundTrigger sound="hover" trigger="pointerEnter">
        <span>Hoverable tag</span>
      </SoundTrigger>
    </div>
  )
}`,
              },
              {
                id: "treeshake",
                label: "Single sound",
                language: "tsx",
                filename: "src/components/BubbleButton.tsx",
                highlightLines: [1, 5],
                code: `import { bubble } from "@pipiu/core/sounds/bubble"
import { useSound } from "@pipiu/react"

export function BubbleButton() {
  const { play } = useSound(bubble, { pitch: 1.1 })

  return (
    <button type="button" onClick={(event) => void play(undefined, event.nativeEvent)}>
      Pop bubble
    </button>
  )
}`,
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Global controls & persistence",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Use ",
              code("usePipiuControls()"),
              " for mute, volume, and spatial toggles. Read ",
              code("localStorage"),
              " inside ",
              code("useEffect"),
              " to stay SSR-safe:",
            ],
          },
          {
            type: "code",
            title: "src/components/SoundSettings.tsx",
            language: "tsx",
            highlightLines: [7, 13, 27],
            code: `import { useEffect } from "react"
import { usePipiuControls } from "@pipiu/react"

const STORAGE_KEY = "my-app-sound-prefs"

export function SoundSettings() {
  const { muted, volume, spatial, configure, toggleMute, setVolume, setSpatial } =
    usePipiuControls()

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null")
      if (saved && typeof saved.muted === "boolean") {
        configure({ muted: saved.muted, volume: saved.volume ?? 0.45 })
      }
    } catch {
      /* Ignore storage restrictions */
    }
  }, [configure])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ muted, volume, spatial }))
    } catch {
      /* Ignore storage restrictions */
    }
  }, [muted, volume, spatial])

  return (
    <div className="flex items-center gap-3">
      <button type="button" aria-pressed={!muted} onClick={toggleMute}>
        {muted ? "Sound off" : "Sound on"}
      </button>
      <input
        type="range"
        aria-label="Master volume"
        min={0}
        max={1}
        step={0.05}
        value={volume}
        onChange={(event) => setVolume(event.currentTarget.valueAsNumber)}
      />
      <label>
        <input
          type="checkbox"
          checked={spatial}
          onChange={(event) => setSpatial(event.currentTarget.checked)}
        />
        Spatial audio
      </label>
    </div>
  )
}`,
          },
        ],
      },
      {
        type: "section",
        heading: "Async success & error feedback",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Play ",
              code("tap"),
              " right inside the submit handler (this also unlocks audio), then play ",
              code("success"),
              " or ",
              code("error"),
              " when the request finishes:",
            ],
          },
          {
            type: "code",
            title: "src/components/ProfileForm.tsx",
            language: "tsx",
            highlightLines: [12, 16, 19],
            code: `import { useState, type FormEvent } from "react"
import { useSound } from "@pipiu/react"

export function ProfileForm({ onSave }: { onSave: () => Promise<void> }) {
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle")
  const { play: playTap } = useSound("tap")
  const { play: playSuccess } = useSound("success")
  const { play: playError } = useSound("error")

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus("saving")
    void playTap(undefined, event.currentTarget)

    try {
      await onSave()
      setStatus("saved")
      void playSuccess(undefined, event.currentTarget)
    } catch {
      setStatus("error")
      void playError(undefined, event.currentTarget)
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)}>
      <button type="submit" disabled={status === "saving"}>
        {status === "saving" ? "Saving..." : "Save profile"}
      </button>
      <span role="status">{status === "saved" ? "Saved" : status === "error" ? "Failed" : ""}</span>
    </form>
  )
}`,
          },
        ],
      },
      {
        type: "section",
        heading: "Spatial audio, options & cleanup",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Spatial placement:"),
                " ",
                code("SoundButton"),
                " and ",
                code("SoundTrigger"),
                " track pointer coordinates automatically. With ",
                code("useSound"),
                ", pass ",
                code("event.nativeEvent"),
                " or ",
                code("event.currentTarget"),
                " as the second argument to ",
                code("play()"),
                ".",
              ],
              [
                strong("Per-call overrides:"),
                " Set defaults in ",
                code('useSound("bubble", { pitch: 1.05 })'),
                " and override per call via ",
                code("play({ pitch: 1.25 })"),
                ".",
              ],
              [
                strong("Cleanup:"),
                " ",
                code("PipiuProvider"),
                " disposes its audio store on unmount. Call ",
                code("stop()"),
                " in ",
                code("useEffect"),
                " cleanup if you want to cancel an active cue on unmount.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Common mistakes",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Passing React SyntheticEvent:"),
                " Pass ",
                code("event.nativeEvent"),
                " or ",
                code("event.currentTarget"),
                " to ",
                code("play(overrides, source)"),
                ".",
              ],
              [
                strong("Calling usePipiu() outside PipiuProvider:"),
                " Mount ",
                code("PipiuProvider"),
                " at your root, or use ",
                code("useSound()"),
                " and ",
                code("usePipiuControls()"),
                " standalone.",
              ],
              [
                strong("Playing inside useEffect:"),
                " Browsers block audio outside user gestures. Trigger cues inside ",
                code("onClick"),
                ", ",
                code("onKeyDown"),
                ", or ",
                code("onChange"),
                ".",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Quick reference",
        blocks: [
          {
            type: "table",
            caption: "Key @pipiu/react exports",
            columns: ["Export", "Purpose"],
            codeColumns: [0],
            rows: [
              ["PipiuProvider", "Shared store provider with optional defaults"],
              ["useSound(sound, options?)", "Play, stop, pause, resume, and read playback state"],
              [
                "usePipiuControls()",
                "Reactive muted, volume, spatial, toggleMute, setVolume, stopAll",
              ],
              ["usePipiu()", "Full provider store access (requires PipiuProvider)"],
              ["SoundButton", "Native <button> trigger with automatic spatial placement"],
              ["SoundTrigger", "<span> or <div> wrapper for click, pointerEnter, or focus"],
            ],
          },
          {
            type: "links",
            topPadding: true,
            items: [
              {
                label: "Next.js guide",
                href: "/docs/#nextjs",
                docId: "nextjs",
                emphasized: true,
                arrow: "right",
              },
              { label: "API Reference", href: "/docs/#api-reference", docId: "api-reference" },
              { label: "Real-World Examples", href: "/docs/#examples", docId: "examples" },
            ],
          },
        ],
      },
    ],
  },

  nextjs: {
    id: "nextjs",
    title: "Next.js",
    keywords: [
      "nextjs",
      "next",
      "app router",
      "pages router",
      "ssr",
      "hydration",
      "PipiuAppProvider",
      "PipiuNextProvider",
      "use client",
    ],
    description: [
      code("@pipiu/next"),
      " adds ",
      term(
        "SSR",
        "Server-Side Rendering. Pages render on the server where window, localStorage, and AudioContext do not exist.",
      ),
      "-safe providers, hydration-safe ",
      code("localStorage"),
      " sync, and automatic route-change cleanup for App Router and Pages Router.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Installation",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Requires Next.js ",
              code("14+"),
              ", React ",
              code("18 or 19"),
              ", and ",
              code("@pipiu/core ^0.1.1"),
              " (",
              code("@pipiu/react"),
              " is installed automatically). Works with Server Components and static export.",
            ],
          },
          {
            type: "install",
            packages: ["@pipiu/core", "@pipiu/next"],
            label: "Install Pipiu for Next.js",
          },
          {
            type: "links",
            items: [
              {
                label: "@pipiu/next on npm",
                href: "https://www.npmjs.com/package/@pipiu/next",
                external: true,
                arrow: "up-right",
              },
              {
                label: "@pipiu/core on npm",
                href: "https://www.npmjs.com/package/@pipiu/core",
                external: true,
                arrow: "up-right",
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Setup (App Router & Pages Router)",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Mount ",
              code("PipiuAppProvider"),
              " in ",
              code("app/layout.tsx"),
              ". Your root layout stays a Server Component, and ",
              code("storageKey"),
              " restores saved preferences after hydration:",
            ],
          },
          {
            type: "code-tabs",
            ariaLabel: "Next.js provider setup",
            tabs: [
              {
                id: "app-router",
                label: "App Router",
                language: "tsx",
                filename: "app/layout.tsx",
                highlightLines: [2, 9, 10, 11, 12],
                code: `import type { ReactNode } from "react"
import { PipiuAppProvider } from "@pipiu/next/navigation"

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <PipiuAppProvider
          defaults={{ volume: 0.4, spatial: true }}
          storageKey="pipiu-preferences"
          stopOnRouteChange
        >
          {children}
        </PipiuAppProvider>
      </body>
    </html>
  )
}`,
              },
              {
                id: "pages-router",
                label: "Pages Router",
                language: "tsx",
                filename: "pages/_app.tsx",
                highlightLines: [3, 8, 9, 10],
                code: `import type { AppProps } from "next/app"
import { useRouter } from "next/router"
import { PipiuNextProvider } from "@pipiu/next"

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter()

  return (
    <PipiuNextProvider
      pathname={router.asPath}
      defaults={{ volume: 0.4, spatial: true }}
      storageKey="pipiu-preferences"
      stopOnRouteChange
    >
      <Component {...pageProps} />
    </PipiuNextProvider>
  )
}`,
              },
            ],
          },
          {
            type: "callout",
            tone: "tip",
            title: "Import path for App Router",
            content: [
              "Import ",
              code("PipiuAppProvider"),
              " from ",
              code("@pipiu/next/navigation"),
              ". Import hooks, ",
              code("SoundButton"),
              ", and ",
              code("PipiuNextProvider"),
              " from ",
              code("@pipiu/next"),
              ".",
            ],
          },
        ],
      },
      { type: "demo", id: "nextjs" },
      {
        type: "section",
        heading: "Client & Server Components",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Add ",
              code('"use client"'),
              " to files that call hooks or play audio. Server Components can still import static metadata like ",
              code("catalog"),
              " or ",
              code("getSound"),
              " from ",
              code("@pipiu/core"),
              ":",
            ],
          },
          {
            type: "code-tabs",
            ariaLabel: "Next.js client and server component examples",
            tabs: [
              {
                id: "client",
                label: "Client toolbar",
                language: "tsx",
                filename: "app/components/save-toolbar.tsx",
                highlightLines: [1, 3, 6, 7],
                code: `"use client"

import { SoundButton, usePipiuControls, useSound } from "@pipiu/next"

export function SaveToolbar() {
  const { play: playSuccess } = useSound("success")
  const { muted, volume, toggleMute, setVolume } = usePipiuControls()

  return (
    <div className="flex items-center gap-3">
      <SoundButton sound="click">Preview</SoundButton>
      <button
        type="button"
        onClick={(event) => void playSuccess(undefined, event.nativeEvent)}
      >
        Save changes
      </button>
      <button type="button" aria-pressed={!muted} onClick={toggleMute}>
        {muted ? "Sound off" : "Sound on"}
      </button>
      <input
        type="range"
        aria-label="Volume"
        min={0}
        max={1}
        step={0.05}
        value={volume}
        onChange={(event) => setVolume(event.currentTarget.valueAsNumber)}
      />
    </div>
  )
}`,
              },
              {
                id: "handler",
                label: "createNextSoundHandler",
                language: "tsx",
                filename: "app/components/nav-link.tsx",
                highlightLines: [4, 7],
                code: `"use client"

import Link from "next/link"
import { createNextSoundHandler } from "@pipiu/next"

export function NavLink({ href, label }: { href: string; label: string }) {
  const handleClick = createNextSoundHandler("tap", { pitch: 1.02 })

  return (
    <Link href={href} onClick={handleClick}>
      {label}
    </Link>
  )
}`,
              },
              {
                id: "server-action",
                label: "Async feedback",
                language: "tsx",
                filename: "app/components/publish-button.tsx",
                highlightLines: [9, 13, 17],
                code: `"use client"

import { useTransition } from "react"
import { useSound } from "@pipiu/next"

export function PublishButton({ publishAction }: { publishAction: () => Promise<{ ok: boolean }> }) {
  const [pending, startTransition] = useTransition()
  const { play: playTap } = useSound("tap")
  const { play: playSuccess } = useSound("success")
  const { play: playError } = useSound("error")

  return (
    <button
      type="button"
      disabled={pending}
      onClick={(event) => {
        const target = event.currentTarget
        void playTap(undefined, target)
        startTransition(async () => {
          const result = await publishAction()
          void (result.ok ? playSuccess : playError)(undefined, target)
        })
      }}
    >
      {pending ? "Publishing..." : "Publish"}
    </button>
  )
}`,
              },
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "SSR, hydration & route cleanup",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Hydration-safe defaults:"),
                " Initial renders use ",
                code("defaults"),
                ". Saved ",
                code("storageKey"),
                " preferences load inside a post-hydration ",
                code("useEffect"),
                ".",
              ],
              [
                strong("Route cleanup:"),
                " With ",
                code("stopOnRouteChange"),
                " (default ",
                code("true"),
                "), active sounds stop on navigation while keeping ",
                code("AudioContext"),
                " ready.",
              ],
              [
                strong("Environment helpers:"),
                " Use ",
                code("isServer()"),
                " and ",
                code("isBrowser()"),
                " from ",
                code("@pipiu/next"),
                " for custom browser-only code.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Common mistakes",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Wrong import for PipiuAppProvider:"),
                " Import it from ",
                code("@pipiu/next/navigation"),
                ", not ",
                code("@pipiu/next"),
                ".",
              ],
              [
                strong('Missing "use client":'),
                " Add ",
                code('"use client"'),
                " to any App Router component calling hooks or ",
                code("createNextSoundHandler"),
                ".",
              ],
              [
                strong("Reading localStorage in render:"),
                " Pass ",
                code('storageKey="pipiu-preferences"'),
                " to the provider instead.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Related",
        blocks: [
          {
            type: "links",
            items: [
              {
                label: "Global Preferences",
                href: "/docs/#global-preferences",
                docId: "global-preferences",
                emphasized: true,
                arrow: "right",
              },
              { label: "React guide", href: "/docs/#react", docId: "react" },
              {
                label: "Troubleshooting",
                href: "/docs/#troubleshooting",
                docId: "troubleshooting",
              },
            ],
          },
        ],
      },
    ],
  },
}
