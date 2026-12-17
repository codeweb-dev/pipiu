"use client"

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react"
import { usePipiu } from "@pipiu/react"
import {
  Button,
  Checkbox,
  Chip,
  InfoTooltip,
  Pause,
  Play,
  RotateCcw,
  SegmentedControl,
  SegmentedControlItem,
  SliderField,
  Surface,
  Switch,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  Volume2,
  VolumeX,
  cn,
} from "@pipiu/ui"
import type { Preset, SoundId, SoundOptions } from "@pipiu/core"
import { useUiSound } from "../../hooks/use-ui-sound"
import { playCode } from "../../lib/sounds"
import { formatHorizontal, formatPercent, spatialFromEvent } from "../../lib/spatial"
import { SiteCopy } from "../site-copy"
import { SoundIcon, Waveform } from "../sound"
import { HighlightedCodeBlock } from "./code-card"

function DemoShell({
  title,
  meta,
  children,
}: {
  title: string
  meta?: string
  children: React.ReactNode
}) {
  return (
    <Surface variant="subtle" padding="md">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold text-foreground">{title}</span>
        {meta && <span className="text-muted-foreground">{meta}</span>}
      </div>
      {children}
    </Surface>
  )
}

export function IntroQuickDemo({ sounds }: { sounds: readonly Preset[] }) {
  const featuredIds: readonly SoundId[] = ["click", "bubble", "success", "sparkle"]
  const featured = featuredIds
    .map((id) => sounds.find((item) => item.id === id))
    .filter((item): item is Preset => item !== undefined)
  const { play, preview } = usePipiu()
  const { onIconHover } = useUiSound()
  const [counts, setCounts] = useState<Partial<Record<SoundId, number>>>({})
  const [lastInfo, setLastInfo] = useState("Click any pad to hear live synthesis")

  function trigger(sound: Preset, event: MouseEvent<HTMLButtonElement>) {
    const coords = spatialFromEvent(event)
    setCounts((prev) => ({ ...prev, [sound.id]: (prev[sound.id] ?? 0) + 1 }))
    setLastInfo(
      `${sound.name} · ${sound.defaults.duration} ms · ${formatHorizontal(coords.x ?? 0)}`,
    )
    void play(sound.id, { spatial: coords }).catch(() => {})
  }

  return (
    <DemoShell title="Live preview" meta="24 cues · native spatial">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {featured.map((sound) => {
          const isPlaying = preview?.id === sound.id && preview.state === "playing"
          return (
            <Button
              key={sound.id}
              variant="outline"
              size="lg"
              shape="rounded"
              onPointerEnter={onIconHover}
              onClick={(event) => trigger(sound, event)}
              className={cn(
                "justify-start px-3 py-2.5 text-left shadow-none hover:bg-background",
                isPlaying && "border-black/[0.28] shadow-[0_1px_3px_rgba(0,0,0,0.06)]",
              )}
            >
              <SoundIcon
                id={sound.id}
                playId={counts[sound.id] ?? 0}
                duration={sound.defaults.duration}
                className="size-5 shrink-0 text-foreground"
              />
              <span className="truncate font-medium text-foreground">{sound.name}</span>
            </Button>
          )
        })}
      </div>
      <div className="mt-3 text-muted-foreground tabular-nums" role="status" aria-live="polite">
        {lastInfo}
      </div>
    </DemoShell>
  )
}

export function QuickStartDemo() {
  const quickSounds: readonly SoundId[] = ["bubble", "click", "success", "pop"]
  const pitches = [0.85, 1, 1.25] as const
  const [soundId, setSoundId] = useState<SoundId>("bubble")
  const [pitch, setPitch] = useState<(typeof pitches)[number]>(1)
  const [playId, setPlayId] = useState(0)
  const { play } = usePipiu()

  const snippet = `import { pipiu } from "@pipiu/core"\n\n${playCode(soundId, pitch)}`

  function audition(
    nextId: SoundId,
    nextPitch: (typeof pitches)[number],
    event: MouseEvent<HTMLElement>,
  ) {
    setSoundId(nextId)
    setPitch(nextPitch)
    setPlayId((c) => c + 1)
    const coords = spatialFromEvent(event)
    void play(
      nextId,
      nextPitch === 1 ? { spatial: coords } : { pitch: nextPitch, spatial: coords },
    ).catch(() => {})
  }

  return (
    <DemoShell title="Interactive quick test" meta="Click to play & update code">
      <div className="flex flex-wrap items-center gap-2">
        {quickSounds.map((id) => {
          const active = soundId === id
          return (
            <Chip
              key={id}
              variant="surface"
              size="lg"
              active={active}
              onClick={(event) => audition(id, pitch, event)}
            >
              <SoundIcon
                id={id}
                playId={active ? playId : 0}
                className="size-4 shrink-0 text-foreground"
              />
              <span className="font-code text-code">{id}</span>
            </Chip>
          )
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl variant="surface" size="sm" aria-label="Quick start pitch">
          {pitches.map((value) => (
            <SegmentedControlItem
              key={value}
              variant="soft"
              size="sm"
              active={pitch === value}
              className="tabular-nums"
              onClick={(event) => audition(soundId, value, event)}
            >
              {value}×
            </SegmentedControlItem>
          ))}
        </SegmentedControl>

        <Button variant="default" size="md" onClick={(event) => audition(soundId, pitch, event)}>
          <Play className="size-3.5 fill-current" aria-hidden="true" />
          Replay
        </Button>
      </div>

      <Surface
        variant="default"
        padding="xs"
        radius="xl"
        className="mt-3 flex flex-wrap items-center justify-between gap-2"
      >
        <code className="min-w-0 flex-1 overflow-x-auto border-0 bg-transparent p-0 font-code text-code text-foreground">
          {playCode(soundId, pitch)}
        </code>
        <div className="docs-copy">
          <SiteCopy key={snippet} text={snippet} label="Copy" />
        </div>
      </Surface>
    </DemoShell>
  )
}

export function ReactInteractiveDemo() {
  const { play, configuration } = usePipiu()
  const { toggleSound } = useUiSound()
  const [liked, setLiked] = useState(false)
  const [heartPulse, setHeartPulse] = useState(0)
  const [sendPulse, setSendPulse] = useState(0)
  const [status, setStatus] = useState("Ready")

  return (
    <DemoShell title="React hook & component demo" meta={configuration.muted ? "Muted" : "Active"}>
      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          variant="outline"
          size="md"
          onClick={(event) => {
            const next = !liked
            setLiked(next)
            setHeartPulse((c) => c + 1)
            const coords = spatialFromEvent(event)
            setStatus(next ? "useSound('heart') → liked" : "useSound('deselect') → unliked")
            void play(next ? "heart" : "deselect", { spatial: coords }).catch(() => {})
          }}
        >
          <SoundIcon id={liked ? "heart" : "deselect"} playId={heartPulse} className="size-4" />
          <span>{liked ? "Liked" : "Like"}</span>
        </Button>

        <Button
          variant="outline"
          size="md"
          onClick={(event) => {
            setSendPulse((c) => c + 1)
            const coords = spatialFromEvent(event)
            setStatus("SoundButton('send') → dispatched")
            void play("send", { spatial: coords }).catch(() => {})
          }}
        >
          <SoundIcon id="send" playId={sendPulse} className="size-4" />
          <span>Send</span>
        </Button>

        <Button
          variant="secondary"
          size="md"
          onClick={(event) => {
            const nextOn = configuration.muted
            toggleSound(nextOn, event)
            setStatus(nextOn ? "usePipiuControls → unmuted" : "usePipiuControls → muted")
          }}
        >
          {configuration.muted ? (
            <VolumeX className="size-4" aria-hidden="true" />
          ) : (
            <Volume2 className="size-4" aria-hidden="true" />
          )}
          <span>{configuration.muted ? "Unmute" : "Mute"}</span>
        </Button>
      </div>
      <div
        className="mt-3 font-code text-code text-muted-foreground"
        role="status"
        aria-live="polite"
      >
        {status}
      </div>
    </DemoShell>
  )
}

export function NextjsInteractiveDemo() {
  const routes = [
    { path: "/overview", label: "Overview" },
    { path: "/inbox", label: "Inbox" },
    { path: "/settings", label: "Settings" },
  ] as const
  const [route, setRoute] = useState<(typeof routes)[number]["path"]>("/overview")
  const [pulse, setPulse] = useState(0)
  const { play, stop, preview } = usePipiu()
  const { playUi } = useUiSound()
  const isLongPlaying = preview?.id === "achievement" && preview.state === "playing"

  return (
    <DemoShell title="App Router route-safe demo" meta={`pathname: ${route}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl variant="surface" size="md" aria-label="Simulated routes">
          {routes.map((item) => {
            const active = route === item.path
            return (
              <SegmentedControlItem
                key={item.path}
                variant="soft"
                size="sm"
                active={active}
                aria-current={active ? "page" : undefined}
                onClick={(event) => {
                  setRoute(item.path)
                  stop()
                  playUi("tap", event)
                }}
              >
                {item.label}
              </SegmentedControlItem>
            )
          })}
        </SegmentedControl>

        <Button
          variant="outline"
          size="md"
          onClick={(event) => {
            setPulse((c) => c + 1)
            void play("achievement", { spatial: spatialFromEvent(event) }).catch(() => {})
          }}
        >
          <SoundIcon id="achievement" playId={pulse} className="size-4" />
          <span>
            {isLongPlaying ? "Playing (switch tab to stop)" : "Play Achievement (470 ms)"}
          </span>
        </Button>
      </div>
      <p className="mt-3 text-muted-foreground">
        Switching simulated routes calls <code className="font-code text-code">stop()</code>{" "}
        automatically so previews never leak across pages.
      </p>
    </DemoShell>
  )
}

export function VueInteractiveDemo() {
  const { play, configuration } = usePipiu()
  const [pulse, setPulse] = useState<{ id: SoundId; count: number }>({ id: "click", count: 0 })
  const [lastCue, setLastCue] = useState("idle")

  function trigger(id: SoundId, label: string, event: MouseEvent<HTMLButtonElement>) {
    setPulse((prev) => ({ id, count: prev.count + 1 }))
    setLastCue(label)
    void play(id, { spatial: spatialFromEvent(event) }).catch(() => {})
  }

  return (
    <DemoShell title="Vue composable & v-sound demo" meta={`state: ${lastCue}`}>
      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          variant="outline"
          size="md"
          onClick={(event) => trigger("click", "v-sound=\"'click'\"", event)}
        >
          <SoundIcon
            id="click"
            playId={pulse.id === "click" ? pulse.count : 0}
            className="size-4"
          />
          <span>v-sound=&quot;click&quot;</span>
        </Button>

        <Button
          variant="outline"
          size="md"
          onClick={(event) => trigger("pop", "SoundButton('pop')", event)}
        >
          <SoundIcon id="pop" playId={pulse.id === "pop" ? pulse.count : 0} className="size-4" />
          <span>SoundButton</span>
        </Button>

        <Button
          variant="outline"
          size="md"
          onClick={(event) => trigger("success", "useSound('success')", event)}
        >
          <SoundIcon
            id="success"
            playId={pulse.id === "success" ? pulse.count : 0}
            className="size-4"
          />
          <span>useSound()</span>
        </Button>
      </div>
      <div className="mt-3 font-code text-code text-muted-foreground">
        volume: {Math.round(configuration.volume * 100)}% · muted: {String(configuration.muted)} ·
        spatial: {String(configuration.spatial)}
      </div>
    </DemoShell>
  )
}

export function NuxtInteractiveDemo() {
  const [mode, setMode] = useState<"server" | "client">("client")
  const [pulse, setPulse] = useState(0)
  const [status, setStatus] = useState("Client hydrated · Web Audio ready on gesture")
  const { play } = usePipiu()
  const { playUi } = useUiSound()

  return (
    <DemoShell
      title="SSR vs Client behavior demo"
      meta={mode === "server" ? "Server SSR" : "Client"}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl variant="surface" size="sm" aria-label="Execution environment">
          {(["server", "client"] as const).map((next) => (
            <SegmentedControlItem
              key={next}
              variant="soft"
              size="sm"
              active={mode === next}
              onClick={(event) => {
                setMode(next)
                playUi("select", event)
                setStatus(
                  next === "server"
                    ? "SSR pass: isServer() === true, play() returns { status: 'unavailable' }"
                    : "Client mounted: storage synced, Web Audio unlocks on gesture",
                )
              }}
            >
              {next === "server" ? "Server (SSR)" : "Client"}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>

        <Button
          variant="outline"
          size="md"
          onClick={(event) => {
            if (mode === "server") {
              setStatus("Simulated SSR: skipped AudioContext → { status: 'unavailable' }")
              return
            }
            setPulse((c) => c + 1)
            setStatus("Client play('notification') → { status: 'started' }")
            void play("notification", { spatial: spatialFromEvent(event) }).catch(() => {})
          }}
        >
          <SoundIcon id="notification" playId={pulse} className="size-4" />
          <span>Trigger Notification</span>
        </Button>
      </div>
      <div
        className="mt-3 font-code text-code text-muted-foreground"
        role="status"
        aria-live="polite"
      >
        {status}
      </div>
    </DemoShell>
  )
}

export function JavaScriptInteractiveDemo() {
  const { play } = usePipiu()
  const [pulse, setPulse] = useState(0)
  const [coords, setCoords] = useState({ x: 0, y: 0, distance: 0.35 })

  return (
    <DemoShell title="Direct spatial event demo" meta="Click anywhere inside the surface">
      <Surface
        asChild
        variant="dashed"
        padding="none"
        radius="xl"
        className="flex min-h-[112px] w-full cursor-crosshair flex-col items-center justify-center gap-2 bg-background p-4 text-center transition-colors hover:border-black/[0.28]"
      >
        <button
          type="button"
          onClick={(event) => {
            const spatial = spatialFromEvent(event)
            const next = {
              x: spatial.x ?? 0,
              y: spatial.y ?? 0,
              distance: spatial.distance ?? 0.35,
            }
            setCoords(next)
            setPulse((c) => c + 1)
            void play("tap", { spatial }).catch(() => {})
          }}
        >
          <SoundIcon id="tap" playId={pulse} className="size-6 text-foreground" />
          <span className="text-foreground">
            Click left, center, or right to pan &ldquo;tap&rdquo;
          </span>
          <span className="font-code text-code text-muted-foreground tabular-nums">
            {`{ x: ${coords.x}, y: ${coords.y}, distance: ${coords.distance} }`}
          </span>
        </button>
      </Surface>
    </DemoShell>
  )
}

export function NoBuildInteractiveDemo() {
  const items = [
    { id: "pop" as const, pitch: 1, attr: 'data-pipiu-sound="pop"' },
    {
      id: "toggle-on" as const,
      pitch: 1.1,
      attr: 'data-pipiu-sound="toggle-on" data-pipiu-pitch="1.1"',
    },
    { id: "sparkle" as const, pitch: 1, attr: 'data-pipiu-sound="sparkle"' },
  ]
  const { play } = usePipiu()
  const [counts, setCounts] = useState<Partial<Record<SoundId, number>>>({})

  return (
    <DemoShell title="Declarative attribute demo" meta="bindSounds(document)">
      <div className="grid gap-2 sm:grid-cols-3">
        {items.map((item) => (
          <Button
            key={item.id}
            variant="outline"
            size="lg"
            shape="rounded"
            onClick={(event) => {
              setCounts((prev) => ({ ...prev, [item.id]: (prev[item.id] ?? 0) + 1 }))
              const coords = spatialFromEvent(event)
              void play(
                item.id,
                item.pitch === 1 ? { spatial: coords } : { pitch: item.pitch, spatial: coords },
              ).catch(() => {})
            }}
            className="justify-start px-3 py-2.5 text-left shadow-none hover:bg-background"
          >
            <SoundIcon
              id={item.id}
              playId={counts[item.id] ?? 0}
              className="size-5 shrink-0 text-foreground"
            />
            <span className="min-w-0 truncate font-code text-code text-foreground">{item.id}</span>
          </Button>
        ))}
      </div>
      <p className="mt-3 text-muted-foreground">
        In plain HTML, <code className="font-code text-code">bindSounds(document)</code> wires up
        every element carrying <code className="font-code text-code">data-pipiu-sound</code>.
      </p>
    </DemoShell>
  )
}

export function SoundLibraryDemo({ sounds }: { sounds: readonly Preset[] }) {
  const { play, preview } = usePipiu()
  const { onIconHover } = useUiSound()
  const [selected, setSelected] = useState<Preset>(
    sounds.find((s) => s.id === "bubble") ?? sounds[0]!,
  )
  const [counts, setCounts] = useState<Partial<Record<SoundId, number>>>({})

  const camelName = selected.id.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase())
  const importLine = `import { ${camelName} } from "@pipiu/core/sounds/${selected.id}"\nawait ${camelName}.play()`

  return (
    <DemoShell title="All 24 procedural cues" meta={`${sounds.length} sounds`}>
      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6 sm:gap-2">
        {sounds.map((sound) => {
          const isSelected = selected.id === sound.id
          const isPlaying = preview?.id === sound.id && preview.state === "playing"
          return (
            <Button
              key={sound.id}
              variant="outline"
              size="md"
              shape="rounded"
              aria-pressed={isSelected}
              onPointerEnter={onIconHover}
              onClick={(event) => {
                setSelected(sound)
                setCounts((prev) => ({ ...prev, [sound.id]: (prev[sound.id] ?? 0) + 1 }))
                void play(sound.id, { spatial: spatialFromEvent(event) }).catch(() => {})
              }}
              className={cn(
                "min-h-[44px] flex-col gap-1 px-2 py-2.5 shadow-none hover:bg-background",
                isSelected || isPlaying
                  ? "border-black/[0.28] shadow-[0_1px_3px_rgba(0,0,0,0.06)]"
                  : "border-black/[0.06]",
              )}
            >
              <SoundIcon
                id={sound.id}
                playId={counts[sound.id] ?? 0}
                duration={sound.defaults.duration}
                className="size-5 text-foreground"
              />
              <span className="max-w-full truncate text-foreground">{sound.name}</span>
            </Button>
          )
        })}
      </div>

      <Surface
        variant="default"
        padding="xs"
        radius="xl"
        className="mt-4 flex flex-wrap items-center gap-3 px-3.5 py-2.5"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-semibold text-foreground">{selected.name}</span>
            <code className="font-code text-code text-muted-foreground">{selected.id}</code>
            <span className="text-muted-foreground">
              · {selected.category} · {selected.defaults.duration} ms · {selected.spatial.label}
            </span>
          </div>
          <p className="mt-0.5 text-muted-foreground">{selected.description}</p>
        </div>
        <div className="flex w-full items-center gap-3 sm:w-44">
          <Waveform
            id={selected.id}
            preview={preview?.id === selected.id ? preview : undefined}
            duration={selected.defaults.duration}
          />
        </div>
      </Surface>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-muted-foreground">Tree-shakeable import</span>
        <div className="docs-copy">
          <SiteCopy key={importLine} text={importLine} label="Copy import" />
        </div>
      </div>
      <div className="mt-1.5">
        <HighlightedCodeBlock
          code={importLine}
          language="ts"
          label={`Import example for ${selected.id}`}
          className="bg-background"
        />
      </div>
    </DemoShell>
  )
}

export function SpatialAudioDemo() {
  const { play } = usePipiu()
  const stageRef = useRef<HTMLDivElement>(null)
  const [coords, setCoords] = useState({ x: 0, y: 0, distance: 0.35, intensity: 0.9 })
  const [pulse, setPulse] = useState(0)

  function audition(next: typeof coords) {
    setCoords(next)
    setPulse((c) => c + 1)
    void play("pop", { spatial: next }).catch(() => {})
  }

  function fromPointer(clientX: number, clientY: number) {
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect || rect.width <= 0 || rect.height <= 0) return coords
    const x =
      Math.round(Math.min(1, Math.max(-1, ((clientX - rect.left) / rect.width) * 2 - 1)) * 20) / 20
    const y =
      Math.round(Math.min(1, Math.max(-1, 1 - ((clientY - rect.top) / rect.height) * 2)) * 20) / 20
    return { ...coords, x, y }
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return
    audition(fromPointer(event.clientX, event.clientY))
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.shiftKey ? 0.2 : 0.1
    if (event.key === "ArrowLeft") {
      event.preventDefault()
      audition({ ...coords, x: Math.max(-1, Math.round((coords.x - step) * 20) / 20) })
    } else if (event.key === "ArrowRight") {
      event.preventDefault()
      audition({ ...coords, x: Math.min(1, Math.round((coords.x + step) * 20) / 20) })
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      audition({ ...coords, y: Math.min(1, Math.round((coords.y + step) * 20) / 20) })
    } else if (event.key === "ArrowDown") {
      event.preventDefault()
      audition({ ...coords, y: Math.max(-1, Math.round((coords.y - step) * 20) / 20) })
    } else if (event.key === " " || event.key === "Enter") {
      event.preventDefault()
      audition(coords)
    }
  }

  const presets = [
    { label: "Left", next: { x: -0.85, y: 0, distance: 0.25, intensity: 1 } },
    { label: "Center", next: { x: 0, y: 0, distance: 0.35, intensity: 0.85 } },
    { label: "Right", next: { x: 0.85, y: 0, distance: 0.25, intensity: 1 } },
    { label: "Far", next: { x: 0.2, y: 0.3, distance: 0.9, intensity: 1 } },
  ] as const

  const snippet = `await pipiu.play("pop", {\n  spatial: { x: ${coords.x}, y: ${coords.y}, distance: ${coords.distance}, intensity: ${coords.intensity} },\n})`

  return (
    <DemoShell title="2D spatial audition pad" meta={`sound: pop · ${formatHorizontal(coords.x)}`}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-muted-foreground">
        <span className="font-code text-code tabular-nums">
          {`{ x: ${coords.x}, y: ${coords.y}, distance: ${coords.distance}, intensity: ${coords.intensity} }`}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span>Click or use arrow keys</span>
          <InfoTooltip
            label="About spatial pad"
            content="Positions the pop sound in 2D space relative to the listener. Click anywhere or press arrow keys to hear direction and elevation."
            align="end"
          />
        </span>
      </div>
      <div
        ref={stageRef}
        role="application"
        tabIndex={0}
        aria-label="Interactive spatial audio pad. Click or use arrow keys to position sound."
        onPointerDown={handlePointerDown}
        onKeyDown={handleKeyDown}
        className="relative h-44 w-full cursor-crosshair overflow-hidden rounded-xl border border-black/[0.08] bg-background select-none"
      >
        <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/[0.05]" />
        <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-black/[0.05]" />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 font-code text-[11px] text-[#666666]"
        >
          Up (+y)
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 font-code text-[11px] text-[#666666]"
        >
          Down (-y)
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-code text-[11px] text-[#666666]"
        >
          Left (-x)
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 font-code text-[11px] text-[#666666]"
        >
          Right (+x)
        </span>
        <span
          style={{
            left: `${((coords.x + 1) / 2) * 100}%`,
            top: `${((1 - coords.y) / 2) * 100}%`,
          }}
          className="pointer-events-none absolute flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-black/[0.16] bg-[#FAFAFA] shadow-xs transition-[left,top] duration-150"
        >
          <SoundIcon id="pop" playId={pulse} className="size-4 text-foreground" />
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {presets.map((preset) => {
            const active =
              coords.x === preset.next.x &&
              coords.y === preset.next.y &&
              coords.distance === preset.next.distance &&
              coords.intensity === preset.next.intensity
            return (
              <Chip
                key={preset.label}
                variant="surface"
                size="sm"
                active={active}
                onClick={() => audition(preset.next)}
              >
                {preset.label}
              </Chip>
            )
          })}
        </div>
        <div className="docs-copy">
          <SiteCopy key={snippet} text={snippet} label="Copy spatial" />
        </div>
      </div>
    </DemoShell>
  )
}

export function CustomizationDemo() {
  const { play, preview } = usePipiu()
  const [pitch, setPitch] = useState(1.1)
  const [duration, setDuration] = useState(180)
  const [delay, setDelay] = useState(0)
  const [waveform, setWaveform] = useState<"sine" | "triangle">("sine")
  const [pulse, setPulse] = useState(0)

  const options: SoundOptions = {
    pitch,
    duration,
    waveform,
    ...(delay > 0 ? { delay } : {}),
  }

  const snippet = `await pipiu.play("bubble", ${JSON.stringify(options, null, 2)})`

  return (
    <DemoShell title="Live Bubble customizer" meta={`sound: bubble · ${duration} ms · ${pitch}×`}>
      <Surface
        variant="default"
        padding="xs"
        radius="xl"
        className="mb-4 flex items-center gap-3 px-3.5 py-2"
      >
        <span className="font-code text-code text-muted-foreground">bubble</span>
        <div className="min-w-0 flex-1">
          <Waveform
            id="bubble"
            preview={preview?.id === "bubble" ? preview : undefined}
            duration={duration}
          />
        </div>
        <span className="font-code text-code text-muted-foreground tabular-nums">
          {duration} ms
        </span>
      </Surface>
      <div className="grid gap-4 sm:grid-cols-2">
        <SliderField
          id="docs-cust-pitch"
          label="Pitch"
          valueDisplay={`${pitch}×`}
          tooltip={{
            label: "About pitch",
            content: "Changes how high or low the sound feels.",
          }}
          min={0.5}
          max={2}
          step={0.05}
          value={pitch}
          onChange={(event) => setPitch(event.currentTarget.valueAsNumber)}
        />

        <SliderField
          id="docs-cust-dur"
          label="Duration"
          valueDisplay={`${duration} ms`}
          tooltip={{
            label: "About duration",
            content: "Controls the total length of the sound in milliseconds.",
          }}
          min={60}
          max={450}
          step={10}
          value={duration}
          onChange={(event) => setDuration(event.currentTarget.valueAsNumber)}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(["sine", "triangle"] as const).map((wave) => (
            <Chip
              key={wave}
              variant="surface"
              size="sm"
              active={waveform === wave}
              onClick={() => setWaveform(wave)}
            >
              {wave}
            </Chip>
          ))}
          <Tooltip>
            <TooltipTrigger asChild>
              <Chip
                variant="surface"
                size="sm"
                active={delay > 0}
                className="tabular-nums"
                onClick={() => setDelay((prev) => (prev === 0 ? 150 : 0))}
              >
                Delay: {delay} ms
              </Chip>
            </TooltipTrigger>
            <TooltipContent>Waits this many milliseconds before starting playback</TooltipContent>
          </Tooltip>
        </div>

        <Button
          variant="default"
          size="md"
          onClick={(event) => {
            setPulse((c) => c + 1)
            void play("bubble", { ...options, spatial: spatialFromEvent(event) }).catch(() => {})
          }}
        >
          <SoundIcon id="bubble" playId={pulse} duration={duration} className="size-4" />
          <span>Audition</span>
        </Button>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-muted-foreground">Generated options</span>
        <div className="docs-copy">
          <SiteCopy key={snippet} text={snippet} label="Copy options" />
        </div>
      </div>
      <div className="mt-1.5">
        <HighlightedCodeBlock
          code={snippet}
          language="ts"
          label="Generated bubble sound options"
          className="bg-background"
        />
      </div>
    </DemoShell>
  )
}

export function PlaybackControlsDemo() {
  const { configuration, preview, configure, play, pause, resume, stop } = usePipiu()
  const { toggleSound } = useUiSound()
  const [pulse, setPulse] = useState(0)

  const state = preview?.id === "achievement" ? preview.state : "idle"

  return (
    <DemoShell title="Transport & global controls" meta={`state: ${state}`}>
      <div className="grid gap-4 sm:grid-cols-2">
        <SliderField
          id="docs-master-vol"
          label="Master volume"
          valueDisplay={formatPercent(configuration.volume)}
          tooltip={{
            label: "About master volume",
            content: "Scales playback volume globally without changing exported WAV files.",
          }}
          min={0}
          max={1}
          step={0.05}
          value={configuration.volume}
          onChange={(event) =>
            configure({ volume: event.currentTarget.valueAsNumber, muted: false })
          }
        />

        <Surface
          variant="default"
          padding="xs"
          radius="xl"
          className="flex flex-wrap items-center justify-between gap-3 py-2"
        >
          <span className="inline-flex items-center gap-1.5 text-foreground">
            <span>Global mute</span>
            <InfoTooltip
              label="About global mute"
              content="Silences all playback and skips creating an AudioContext while muted."
              align="start"
            />
          </span>
          <Switch
            aria-label="Global mute"
            checked={configuration.muted}
            onCheckedChange={(checked) => toggleSound(!checked)}
          />
        </Surface>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button
          variant="default"
          size="md"
          onClick={(event) => {
            setPulse((c) => c + 1)
            void play("achievement", { duration: 900, spatial: spatialFromEvent(event) }).catch(
              () => {},
            )
          }}
        >
          <SoundIcon id="achievement" playId={pulse} duration={900} className="size-4" />
          <span>Play achievement (900 ms)</span>
        </Button>

        <Button variant="outline" size="md" disabled={state !== "playing"} onClick={pause}>
          <Pause className="size-4" aria-hidden="true" />
          <span>Pause</span>
        </Button>

        <Button
          variant="outline"
          size="md"
          disabled={state !== "paused"}
          onClick={() => void resume()}
        >
          <Play className="size-4" aria-hidden="true" />
          <span>Resume</span>
        </Button>

        <Button variant="ghost" size="md" onClick={stop}>
          <RotateCcw className="size-4" aria-hidden="true" />
          <span>Stop</span>
        </Button>
      </div>
    </DemoShell>
  )
}

export function RealWorldPatternsDemo() {
  const { play, stop, configuration } = usePipiu()
  const [notificationsOn, setNotificationsOn] = useState(true)
  const [termsChecked, setTermsChecked] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [sendFeedback, setSendFeedback] = useState<{
    outcome: "success" | "error"
    phase: "sending" | "done"
  } | null>(null)
  const [chainPulses, setChainPulses] = useState({ success: 0, error: 0 })
  const [lastPlayed, setLastPlayed] = useState<{
    id: SoundId
    chainFrom?: SoundId
    context: string
    x: number
  } | null>(null)
  const [pulses, setPulses] = useState<Partial<Record<SoundId, number>>>({})
  const chainSeqRef = useRef(0)
  const chainOutcomeTimerRef = useRef<number | undefined>(undefined)
  const chainResetTimerRef = useRef<number | undefined>(undefined)

  function clearChainTimers() {
    if (chainOutcomeTimerRef.current !== undefined) {
      window.clearTimeout(chainOutcomeTimerRef.current)
      chainOutcomeTimerRef.current = undefined
    }
    if (chainResetTimerRef.current !== undefined) {
      window.clearTimeout(chainResetTimerRef.current)
      chainResetTimerRef.current = undefined
    }
  }

  useEffect(() => {
    return () => {
      chainSeqRef.current += 1
      clearChainTimers()
    }
  }, [])

  function fire(
    id: SoundId,
    context: string,
    event?: MouseEvent<HTMLElement> | HTMLElement | null,
  ) {
    chainSeqRef.current += 1
    clearChainTimers()
    setSendFeedback(null)
    stop()
    const spatial = spatialFromEvent(event)
    setPulses((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }))
    setLastPlayed({ id, context, x: spatial.x ?? 0 })
    void play(id, { spatial }).catch(() => {})
  }

  function fireSendChain(outcome: "success" | "error", event: MouseEvent<HTMLButtonElement>) {
    const seq = ++chainSeqRef.current
    clearChainTimers()
    const spatial = spatialFromEvent(event)

    setChainPulses((prev) => ({ ...prev, [outcome]: prev[outcome] + 1 }))
    setSendFeedback({ outcome, phase: "sending" })
    setLastPlayed({ id: "send", context: "Sending request", x: spatial.x ?? 0 })
    stop()
    void play("send", { spatial }).catch(() => {})

    chainOutcomeTimerRef.current = window.setTimeout(() => {
      chainOutcomeTimerRef.current = undefined
      if (chainSeqRef.current !== seq) return
      setChainPulses((prev) => ({ ...prev, [outcome]: prev[outcome] + 1 }))
      setSendFeedback({ outcome, phase: "done" })
      setLastPlayed({
        id: outcome,
        chainFrom: "send",
        context: outcome === "success" ? "Sent and saved" : "Sent then failed",
        x: spatial.x ?? 0,
      })
      stop()
      void play(outcome, { spatial }).catch(() => {})
    }, 280)

    chainResetTimerRef.current = window.setTimeout(() => {
      chainResetTimerRef.current = undefined
      if (chainSeqRef.current !== seq) return
      setSendFeedback(null)
    }, 1800)
  }

  const isSuccessActive = sendFeedback?.outcome === "success"
  const isErrorActive = sendFeedback?.outcome === "error"
  const isSuccessDone = isSuccessActive && sendFeedback.phase === "done"
  const isErrorDone = isErrorActive && sendFeedback.phase === "done"
  const playedLabel = lastPlayed
    ? lastPlayed.chainFrom
      ? `${lastPlayed.chainFrom} → ${lastPlayed.id}`
      : lastPlayed.id
    : null

  return (
    <DemoShell
      title="Interactive UI patterns"
      meta={
        configuration.muted ? "Muted" : playedLabel ? `sound: ${playedLabel}` : "Click any control"
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Surface variant="default" padding="sm" radius="xl" className="grid gap-2.5">
          <span className="font-semibold text-foreground">Form &amp; chained outcome</span>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="default"
              size="sm"
              onClick={(event) => fireSendChain("success", event)}
            >
              <SoundIcon
                id={isSuccessDone ? "success" : "send"}
                playId={isSuccessActive ? chainPulses.success : 0}
                className="size-4"
              />
              <span>Send success</span>
            </Button>
            <Button variant="outline" size="sm" onClick={(event) => fireSendChain("error", event)}>
              <SoundIcon
                id={isErrorDone ? "error" : "send"}
                playId={isErrorActive ? chainPulses.error : 0}
                className="size-4"
              />
              <span>Send error</span>
            </Button>
          </div>
        </Surface>

        <Surface variant="default" padding="sm" radius="xl" className="grid gap-2.5">
          <span className="font-semibold text-foreground">Switch &amp; checkbox</span>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label
              htmlFor="docs-rw-switch"
              className="inline-flex cursor-pointer items-center gap-2 text-secondary-text"
            >
              <Switch
                id="docs-rw-switch"
                checked={notificationsOn}
                onCheckedChange={(checked) => {
                  setNotificationsOn(checked)
                  fire(
                    checked ? "toggle-on" : "toggle-off",
                    checked ? "Alerts enabled" : "Alerts paused",
                  )
                }}
              />
              <span>Alerts</span>
            </label>
            <label
              htmlFor="docs-rw-check"
              className="inline-flex cursor-pointer items-center gap-2 text-secondary-text"
            >
              <Checkbox
                id="docs-rw-check"
                checked={termsChecked}
                onCheckedChange={(checked) => {
                  const next = checked === true
                  setTermsChecked(next)
                  fire(next ? "select" : "deselect", next ? "Selected option" : "Deselected option")
                }}
              />
              <span>Confirm</span>
            </label>
          </div>
        </Surface>

        <Surface variant="default" padding="sm" radius="xl" className="grid gap-2.5">
          <span className="font-semibold text-foreground">Dialog &amp; toast</span>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={(event) => {
                const next = !menuOpen
                setMenuOpen(next)
                fire(next ? "open" : "close", next ? "Opened panel" : "Closed panel", event)
              }}
            >
              <SoundIcon
                id={menuOpen ? "close" : "open"}
                playId={pulses[menuOpen ? "close" : "open"] ?? 0}
                className="size-4"
              />
              <span>{menuOpen ? "Close panel" : "Open panel"}</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={(event) => fire("notification", "Incoming toast alert", event)}
            >
              <SoundIcon id="notification" playId={pulses.notification ?? 0} className="size-4" />
              <span>Toast</span>
            </Button>
          </div>
        </Surface>

        <Surface variant="default" padding="sm" radius="xl" className="grid gap-2.5">
          <span className="font-semibold text-foreground">Messaging &amp; AI reply</span>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={(event) => fire("send", "Prompt or message sent", event)}
            >
              <SoundIcon id="send" playId={pulses.send ?? 0} className="size-4" />
              <span>Send</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={(event) => fire("receive", "Response arrived", event)}
            >
              <SoundIcon id="receive" playId={pulses.receive ?? 0} className="size-4" />
              <span>Receive</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={(event) => fire("heart", "Favorited item", event)}
            >
              <SoundIcon id="heart" playId={pulses.heart ?? 0} className="size-4" />
              <span>Like</span>
            </Button>
          </div>
        </Surface>
      </div>

      <div
        className="mt-3 font-code text-code text-muted-foreground tabular-nums"
        role="status"
        aria-live="polite"
      >
        {configuration.muted
          ? "Sound is off. Unmute using the header toggle to hear live cues."
          : lastPlayed && playedLabel
            ? `Played "${playedLabel}" (${lastPlayed.context}) · ${formatHorizontal(lastPlayed.x)}`
            : "Interact with any control above to hear its spatial cue."}
      </div>
    </DemoShell>
  )
}
