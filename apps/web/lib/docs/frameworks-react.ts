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
      " provides React 18 and 19 hooks, a context provider backed by ",
      term(
        "useSyncExternalStore",
        "A React hook that subscribes components to external audio state safely without tearing or redundant re-renders.",
        true,
      ),
      ", and accessible UI trigger components.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Overview & requirements",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Use ",
              code("@pipiu/react"),
              " in Vite, Create React App, Remix, TanStack Start, or any React 18/19 app. Wrap your root component in ",
              code("PipiuProvider"),
              " so hooks share one audio runtime and clean up cleanly on unmount. (",
              code("useSound"),
              ", ",
              code("usePipiuControls"),
              ", ",
              code("SoundButton"),
              ", and ",
              code("SoundTrigger"),
              " also fall back to the shared core runtime if used standalone.)",
            ],
          },
          {
            type: "list",
            items: [
              [strong("React:"), " ", code("^18.0.0 || ^19.0.0")],
              [strong("Core peer dependency:"), " ", code("@pipiu/core ^0.1.0")],
              [strong("Package on npm:"), " ", code("@pipiu/react@0.1.0")],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Installation",
        blocks: [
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
        heading: "Project setup",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Mount ",
              code("PipiuProvider"),
              " once near the top of your React tree (typically in ",
              code("src/App.tsx"),
              " or ",
              code("src/main.tsx"),
              "). Mounting it once avoids recreating ",
              code("AudioContext"),
              " when child routes remount, and disposes the engine automatically if your app unmounts:",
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
              "Choose ",
              code("SoundButton"),
              " for drop-in button triggers, ",
              code("SoundTrigger"),
              " to wrap hoverable or focusable elements, or ",
              code("useSound"),
              " when you need full control over playback state and spatial event coordinates:",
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
        // Pass event.nativeEvent so spatial audio originates from the click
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
        heading: "Global sound preferences & persistence",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Use ",
              code("usePipiuControls()"),
              " to build a global mute toggle, master volume slider, or spatial audio switch. Restore saved preferences inside ",
              code("useEffect"),
              " so initial rendering remains deterministic and SSR-safe:",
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
              "Inside a form submit or async save handler, trigger ",
              code("tap"),
              " immediately inside the click/submit gesture (which also unlocks Web Audio cleanly), then play ",
              code("success"),
              " or ",
              code("error"),
              " when the request resolves:",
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
        heading: "Spatial audio, customization & cleanup",
        blocks: [
          {
            type: "list",
            items: [
              [
                strong("Spatial positioning:"),
                " ",
                code("SoundButton"),
                " and ",
                code("SoundTrigger"),
                " pass pointer/element coordinates automatically when ",
                code("spatialFromPointer"),
                " is ",
                code("true"),
                " (the default). With ",
                code("useSound"),
                ", pass ",
                code("event.nativeEvent"),
                " or a DOM ",
                code("HTMLElement"),
                " as the second argument to ",
                code("play(overrides, source)"),
                ".",
              ],
              [
                strong("Per-call customization:"),
                " Set baseline options in ",
                code('useSound("bubble", { pitch: 1.05 })'),
                " and override any field per call via ",
                code("play({ pitch: 1.25, duration: 160 })"),
                ".",
              ],
              [
                strong("Lifecycle & cleanup:"),
                " ",
                code("PipiuProvider"),
                " calls ",
                code("store.dispose()"),
                " on unmount, disconnecting Web Audio nodes and closing the context cleanly. Call ",
                code("stop()"),
                " inside ",
                code("useEffect"),
                " cleanup when cancelling a long audition on component unmount.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Common React mistakes",
        blocks: [
          {
            type: "list",
            gap: "relaxed",
            items: [
              [
                strong("Passing React SyntheticEvent instead of nativeEvent:"),
                " ",
                code("useSound().play(overrides, source)"),
                " expects a DOM ",
                code("Event"),
                " or ",
                code("Element"),
                ". Pass ",
                code("event.nativeEvent"),
                " or ",
                code("event.currentTarget"),
                ".",
              ],
              [
                strong("Calling usePipiu() without PipiuProvider:"),
                " ",
                code("usePipiu()"),
                " throws if no ",
                code("PipiuProvider"),
                " wraps the component. Mount ",
                code("PipiuProvider"),
                " at your app root, or use ",
                code("useSound()"),
                " / ",
                code("usePipiuControls()"),
                " which work both inside and outside a provider.",
              ],
              [
                strong("Calling play() inside useEffect on mount:"),
                " Effects run outside user gestures, so browsers block audio. Trigger sounds from ",
                code("onClick"),
                ", ",
                code("onKeyDown"),
                ", or ",
                code("onChange"),
                " handlers.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "API quick reference & next steps",
        blocks: [
          {
            type: "table",
            caption: "Key @pipiu/react exports",
            columns: ["Export", "Purpose"],
            codeColumns: [0],
            rows: [
              [
                "PipiuProvider",
                "Context provider with optional defaults ({ volume, muted, spatial })",
              ],
              [
                "useSound(sound, defaultOptions?)",
                "Play, stop, pause, resume, and observe isPlaying / state / lastResult",
              ],
              [
                "usePipiuControls()",
                "Reactive muted, volume, spatial, toggleMute, setVolume, setSpatial, stopAll",
              ],
              [
                "usePipiu()",
                "Full provider store access (play, playCue, setMutedWithCue, preview, configure)",
              ],
              [
                "SoundButton",
                "Accessible <button> trigger (default trigger='click', spatialFromPointer=true)",
              ],
              [
                "SoundTrigger",
                "Wrapper (<span> or <div>) supporting click, pointerEnter, or focus triggers",
              ],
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
              {
                label: "Full API Reference",
                href: "/docs/#api-reference",
                docId: "api-reference",
              },
              {
                label: "Real-World Examples",
                href: "/docs/#examples",
                docId: "examples",
              },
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
      " provides ",
      term(
        "SSR",
        "Server-Side Rendering — HTML renders on the server where browser APIs like window, localStorage, and AudioContext do not exist.",
      ),
      "-safe providers for Next.js App Router and Pages Router, hydration-safe ",
      code("localStorage"),
      " preference persistence, and automatic sound cleanup on route changes.",
    ],
    blocks: [
      {
        type: "section",
        heading: "Overview & requirements",
        blocks: [
          {
            type: "paragraph",
            content: [
              code("@pipiu/next"),
              " wraps ",
              code("@pipiu/react"),
              " with Next.js lifecycle bridges so you never hit ",
              code("window is not defined"),
              " errors or hydration mismatches. It works with Server Components, Client Components, ",
              code("next dev"),
              ", and static export (",
              code('output: "export"'),
              ").",
            ],
          },
          {
            type: "list",
            items: [
              [strong("Next.js:"), " ", code(">=14.0.0"), " (App Router or Pages Router)"],
              [strong("React:"), " ", code("^18.0.0 || ^19.0.0")],
              [
                strong("Packages:"),
                " ",
                code("@pipiu/core ^0.1.0"),
                " and ",
                code("@pipiu/next@0.1.0"),
                " (",
                code("@pipiu/react"),
                " is included automatically)",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Installation",
        blocks: [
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
        heading: "Project setup (App Router & Pages Router)",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Mount ",
              code("PipiuAppProvider"),
              " (imported from ",
              code("@pipiu/next/navigation"),
              ") directly inside your root ",
              code("app/layout.tsx"),
              ". Because it carries ",
              code('"use client"'),
              ", your root layout stays a Server Component while every descendant Client Component shares one audio store. Pass ",
              code("storageKey"),
              " to persist mute, volume, and spatial settings safely after hydration:",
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
            title: "Notice the subpath import for App Router",
            content: [
              "Import ",
              code("PipiuAppProvider"),
              " from ",
              code("@pipiu/next/navigation"),
              " (which uses Next's ",
              code("usePathname()"),
              "). Import hooks, ",
              code("SoundButton"),
              ", ",
              code("PipiuNextProvider"),
              ", and helpers from ",
              code("@pipiu/next"),
              ".",
            ],
          },
        ],
      },
      { type: "demo", id: "nextjs" },
      {
        type: "section",
        heading: "Client Components & Server Components",
        blocks: [
          {
            type: "paragraph",
            content: [
              "Add ",
              code('"use client"'),
              " to interactive components that call hooks or attach click handlers. Server Components can still safely import static metadata such as ",
              code("catalog"),
              " or ",
              code("getSound"),
              " from ",
              code("@pipiu/core"),
              " and pass serialized data down to Client Components:",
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
                strong("Zero hydration mismatches:"),
                " On the server and during the initial client hydration pass, ",
                code("PipiuNextProvider"),
                " renders with your ",
                code("defaults"),
                ". Saved ",
                code("localStorage"),
                " preferences from ",
                code("storageKey"),
                " are restored inside a post-hydration ",
                code("useEffect"),
                ".",
              ],
              [
                strong("Route transition cleanup:"),
                " With ",
                code("stopOnRouteChange"),
                " (default ",
                code("true"),
                "), whenever ",
                code("pathname"),
                " changes, active previews stop cleanly while keeping your ",
                code("AudioContext"),
                " ready for the next page.",
              ],
              [
                strong("Environment guards:"),
                " Use ",
                code("isServer()"),
                " and ",
                code("isBrowser()"),
                " from ",
                code("@pipiu/next"),
                " whenever writing custom browser-only helpers.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Common Next.js mistakes",
        blocks: [
          {
            type: "list",
            gap: "relaxed",
            items: [
              [
                strong("Importing PipiuAppProvider from @pipiu/next:"),
                " ",
                code("PipiuAppProvider"),
                " lives at ",
                code("@pipiu/next/navigation"),
                " so Pages Router apps don't pull in ",
                code("next/navigation"),
                ".",
              ],
              [
                strong('Forgetting "use client":'),
                " Any App Router file calling ",
                code("useSound"),
                ", ",
                code("usePipiuControls"),
                ", or ",
                code("createNextSoundHandler"),
                " must start with ",
                code('"use client"'),
                ".",
              ],
              [
                strong("Reading localStorage during render:"),
                " Pass ",
                code('storageKey="pipiu-preferences"'),
                " to ",
                code("PipiuAppProvider"),
                " instead of reading ",
                code("window.localStorage"),
                " directly in component render logic.",
              ],
            ],
          },
        ],
      },
      {
        type: "section",
        heading: "Related documentation",
        blocks: [
          {
            type: "links",
            items: [
              {
                label: "Global Preferences guide",
                href: "/docs/#global-preferences",
                docId: "global-preferences",
                emphasized: true,
                arrow: "right",
              },
              {
                label: "React guide",
                href: "/docs/#react",
                docId: "react",
              },
              {
                label: "Troubleshooting SSR & hydration",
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
