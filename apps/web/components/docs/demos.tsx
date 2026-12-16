"use client"

import { useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react"
import { usePipiu } from "@pipiu/react"
import { Button, Pause, Play, RotateCcw, Slider, Switch, Volume2, VolumeX, cn } from "@pipiu/ui"
import type { Preset, SoundId, SoundOptions } from "pipiu"
import { useUiSound } from "../../hooks/use-ui-sound"
import { playCode } from "../../lib/sounds"
import { formatHorizontal, formatPercent, spatialFromEvent } from "../../lib/spatial"
import { SiteCopy } from "../site-copy"
import { SoundIcon } from "../sound"
import { getSoundIconDuration } from "../sound-icons/timing"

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
    <div className="rounded-2xl border border-black/[0.08] bg-[#FAFAFA] p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold text-foreground">{title}</span>
        {meta && <span className="text-muted-foreground">{meta}</span>}
      </div>
      {children}
    </div>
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
            <button
              key={sound.id}
              type="button"
              onPointerEnter={onIconHover}
              onClick={(event) => trigger(sound, event)}
              className={cn(
                "flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-black/[0.07] bg-background px-3 py-2.5 text-left transition-[border-color,box-shadow,transform] duration-150 hover:border-black/[0.16] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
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
            </button>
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
  const { onIconHover } = useUiSound()

  const snippet = `import { pipiu } from "pipiu"\n\n${playCode(soundId, pitch)}`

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
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onPointerEnter={onIconHover}
              onClick={(event) => audition(id, pitch, event)}
              className={cn(
                "inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 transition-[border-color,background-color,transform] duration-150 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
                active
                  ? "border-black/[0.25] bg-background font-semibold text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
                  : "border-black/[0.07] bg-background text-muted-foreground hover:border-black/[0.14] hover:text-foreground",
              )}
            >
              <SoundIcon
                id={id}
                playId={active ? playId : 0}
                className="size-4 shrink-0 text-foreground"
              />
              <span className="font-code text-code">{id}</span>
            </button>
          )
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center rounded-full border border-black/[0.07] bg-background p-0.5"
          role="group"
          aria-label="Quick start pitch"
        >
          {pitches.map((value) => {
            const active = pitch === value
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={(event) => audition(soundId, value, event)}
                className={cn(
                  "min-h-8 cursor-pointer rounded-full px-3 tabular-nums transition-colors",
                  active
                    ? "bg-[#F3F3F3] font-semibold text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {value}×
              </button>
            )
          })}
        </div>

        <Button
          type="button"
          variant="default"
          className="min-h-10 rounded-full px-4"
          onClick={(event) => audition(soundId, pitch, event)}
        >
          <Play className="size-3.5 fill-current" aria-hidden="true" />
          Replay
        </Button>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-black/[0.06] bg-background px-3.5 py-2.5">
        <code className="min-w-0 flex-1 overflow-x-auto border-0 bg-transparent p-0 font-code text-code text-foreground">
          {playCode(soundId, pitch)}
        </code>
        <div className="docs-copy">
          <SiteCopy text={snippet} label="Copy" />
        </div>
      </div>
    </DemoShell>
  )
}

export function ReactInteractiveDemo() {
  const { play, configuration } = usePipiu()
  const { toggleSound, onIconHover } = useUiSound()
  const [liked, setLiked] = useState(false)
  const [heartPulse, setHeartPulse] = useState(0)
  const [sendPulse, setSendPulse] = useState(0)
  const [status, setStatus] = useState("Ready")

  return (
    <DemoShell title="React hook & component demo" meta={configuration.muted ? "Muted" : "Active"}>
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onPointerEnter={onIconHover}
          onClick={(event) => {
            const next = !liked
            setLiked(next)
            setHeartPulse((c) => c + 1)
            const coords = spatialFromEvent(event)
            setStatus(next ? "useSound('heart') → liked" : "useSound('deselect') → unliked")
            void play(next ? "heart" : "deselect", { spatial: coords }).catch(() => {})
          }}
          className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-black/[0.08] bg-background px-4 py-1.5 text-foreground transition-[border-color,transform] duration-150 hover:border-black/[0.16] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          <SoundIcon id={liked ? "heart" : "deselect"} playId={heartPulse} className="size-4" />
          <span>{liked ? "Liked" : "Like"}</span>
        </button>

        <button
          type="button"
          onPointerEnter={onIconHover}
          onClick={(event) => {
            setSendPulse((c) => c + 1)
            const coords = spatialFromEvent(event)
            setStatus("SoundButton('send') → dispatched")
            void play("send", { spatial: coords }).catch(() => {})
          }}
          className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-black/[0.08] bg-background px-4 py-1.5 text-foreground transition-[border-color,transform] duration-150 hover:border-black/[0.16] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          <SoundIcon id="send" playId={sendPulse} className="size-4" />
          <span>Send</span>
        </button>

        <button
          type="button"
          onClick={(event) => {
            const nextOn = configuration.muted
            toggleSound(nextOn, event)
            setStatus(nextOn ? "usePipiuControls → unmuted" : "usePipiuControls → muted")
          }}
          className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-black/[0.08] bg-[#F3F3F3] px-4 py-1.5 text-foreground transition-[background-color,transform] duration-150 hover:bg-[#EAEAEA] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          {configuration.muted ? (
            <VolumeX className="size-4" aria-hidden="true" />
          ) : (
            <Volume2 className="size-4" aria-hidden="true" />
          )}
          <span>{configuration.muted ? "Unmute" : "Mute"}</span>
        </button>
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
  const { playUi, onIconHover } = useUiSound()
  const isLongPlaying = preview?.id === "achievement" && preview.state === "playing"

  return (
    <DemoShell title="App Router route-safe demo" meta={`pathname: ${route}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-black/[0.07] bg-background p-1">
          {routes.map((item) => {
            const active = route === item.path
            return (
              <button
                key={item.path}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={(event) => {
                  setRoute(item.path)
                  stop()
                  playUi("tap", event)
                }}
                className={cn(
                  "min-h-8 cursor-pointer rounded-full px-3 transition-colors",
                  active
                    ? "bg-[#F3F3F3] font-semibold text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onPointerEnter={onIconHover}
          onClick={(event) => {
            setPulse((c) => c + 1)
            void play("achievement", { spatial: spatialFromEvent(event) }).catch(() => {})
          }}
          className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-black/[0.08] bg-background px-4 py-1.5 text-foreground transition-[border-color,transform] duration-150 hover:border-black/[0.16] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          <SoundIcon id="achievement" playId={pulse} className="size-4" />
          <span>
            {isLongPlaying ? "Playing (switch tab to stop)" : "Play Achievement (460 ms)"}
          </span>
        </button>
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
  const { onIconHover } = useUiSound()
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
        <button
          type="button"
          onPointerEnter={onIconHover}
          onClick={(event) => trigger("click", "v-sound=\"'click'\"", event)}
          className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-black/[0.08] bg-background px-4 py-1.5 text-foreground transition-[border-color,transform] duration-150 hover:border-black/[0.16] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          <SoundIcon
            id="click"
            playId={pulse.id === "click" ? pulse.count : 0}
            className="size-4"
          />
          <span>v-sound=&quot;click&quot;</span>
        </button>

        <button
          type="button"
          onPointerEnter={onIconHover}
          onClick={(event) => trigger("pop", "SoundButton('pop')", event)}
          className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-black/[0.08] bg-background px-4 py-1.5 text-foreground transition-[border-color,transform] duration-150 hover:border-black/[0.16] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          <SoundIcon id="pop" playId={pulse.id === "pop" ? pulse.count : 0} className="size-4" />
          <span>SoundButton</span>
        </button>

        <button
          type="button"
          onPointerEnter={onIconHover}
          onClick={(event) => trigger("success", "useSound('success')", event)}
          className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-black/[0.08] bg-background px-4 py-1.5 text-foreground transition-[border-color,transform] duration-150 hover:border-black/[0.16] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          <SoundIcon
            id="success"
            playId={pulse.id === "success" ? pulse.count : 0}
            className="size-4"
          />
          <span>useSound()</span>
        </button>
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
  const { playUi, onIconHover } = useUiSound()

  return (
    <DemoShell
      title="SSR vs Client behavior demo"
      meta={mode === "server" ? "Server SSR" : "Client"}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center rounded-full border border-black/[0.07] bg-background p-0.5">
          {(["server", "client"] as const).map((next) => (
            <button
              key={next}
              type="button"
              aria-pressed={mode === next}
              onClick={(event) => {
                setMode(next)
                playUi("select", event)
                setStatus(
                  next === "server"
                    ? "SSR pass: isServer() === true, play() returns { status: 'unavailable' }"
                    : "Client mounted: storage synced, Web Audio unlocks on gesture",
                )
              }}
              className={cn(
                "min-h-8 cursor-pointer rounded-full px-3.5 transition-colors",
                mode === next
                  ? "bg-[#F3F3F3] font-semibold text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {next === "server" ? "Server (SSR)" : "Client"}
            </button>
          ))}
        </div>

        <button
          type="button"
          onPointerEnter={onIconHover}
          onClick={(event) => {
            if (mode === "server") {
              setStatus("Simulated SSR: skipped AudioContext → { status: 'unavailable' }")
              return
            }
            setPulse((c) => c + 1)
            setStatus("Client play('notification') → { status: 'started' }")
            void play("notification", { spatial: spatialFromEvent(event) }).catch(() => {})
          }}
          className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-black/[0.08] bg-background px-4 py-1.5 text-foreground transition-[border-color,transform] duration-150 hover:border-black/[0.16] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          <SoundIcon id="notification" playId={pulse} className="size-4" />
          <span>Trigger Notification</span>
        </button>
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
        className="flex min-h-[112px] w-full cursor-crosshair flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-black/[0.16] bg-background p-4 text-center transition-colors hover:border-black/[0.28]"
      >
        <SoundIcon id="tap" playId={pulse} className="size-6 text-foreground" />
        <span className="text-foreground">
          Click left, center, or right to pan &ldquo;tap&rdquo;
        </span>
        <span className="font-code text-code text-muted-foreground tabular-nums">
          {`{ x: ${coords.x}, y: ${coords.y}, distance: ${coords.distance} }`}
        </span>
      </button>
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
  const { onIconHover } = useUiSound()
  const [counts, setCounts] = useState<Partial<Record<SoundId, number>>>({})

  return (
    <DemoShell title="Declarative attribute demo" meta="bindSounds(document)">
      <div className="grid gap-2 sm:grid-cols-3">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onPointerEnter={onIconHover}
            onClick={(event) => {
              setCounts((prev) => ({ ...prev, [item.id]: (prev[item.id] ?? 0) + 1 }))
              const coords = spatialFromEvent(event)
              void play(
                item.id,
                item.pitch === 1 ? { spatial: coords } : { pitch: item.pitch, spatial: coords },
              ).catch(() => {})
            }}
            className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-black/[0.07] bg-background px-3 py-2.5 text-left transition-[border-color,transform] duration-150 hover:border-black/[0.16] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <SoundIcon
              id={item.id}
              playId={counts[item.id] ?? 0}
              className="size-5 shrink-0 text-foreground"
            />
            <span className="min-w-0 truncate font-code text-code text-foreground">{item.id}</span>
          </button>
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
  const importLine = `import { ${camelName} } from "pipiu/sounds/${selected.id}"\nawait ${camelName}.play()`

  return (
    <DemoShell title="All 24 procedural cues" meta={`${sounds.length} sounds`}>
      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6 sm:gap-2">
        {sounds.map((sound) => {
          const isSelected = selected.id === sound.id
          const isPlaying = preview?.id === sound.id && preview.state === "playing"
          return (
            <button
              key={sound.id}
              type="button"
              aria-pressed={isSelected}
              onPointerEnter={onIconHover}
              onClick={(event) => {
                setSelected(sound)
                setCounts((prev) => ({ ...prev, [sound.id]: (prev[sound.id] ?? 0) + 1 }))
                void play(sound.id, { spatial: spatialFromEvent(event) }).catch(() => {})
              }}
              className={cn(
                "flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border bg-background px-2 py-2.5 text-center transition-[border-color,box-shadow,transform] duration-150 hover:border-black/[0.16] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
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
            </button>
          )
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.06] pt-3">
        <div className="min-w-0">
          <span className="font-semibold text-foreground">{selected.name}</span>{" "}
          <span className="text-muted-foreground">
            · {selected.category} · {selected.defaults.duration} ms · {selected.spatial.label}
          </span>
        </div>
        <div className="docs-copy">
          <SiteCopy text={importLine} label="Copy import" />
        </div>
      </div>
      <pre className="mt-2 overflow-x-auto rounded-xl border border-black/[0.06] bg-background px-3.5 py-2.5 font-code text-code text-foreground">
        <code className="border-0 bg-transparent p-0">{importLine}</code>
      </pre>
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
    <DemoShell title="2D spatial audition pad" meta={formatHorizontal(coords.x)}>
      <div
        ref={stageRef}
        role="application"
        tabIndex={0}
        aria-label="Interactive spatial audio pad. Click or use arrow keys to position sound."
        onPointerDown={handlePointerDown}
        onKeyDown={handleKeyDown}
        className="relative h-40 w-full cursor-crosshair overflow-hidden rounded-xl border border-black/[0.08] bg-background select-none"
      >
        <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/[0.05]" />
        <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-black/[0.05]" />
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
          {presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => audition(preset.next)}
              className="min-h-8 cursor-pointer rounded-full border border-black/[0.08] bg-background px-3 text-foreground transition-colors hover:border-black/[0.16] hover:bg-[#F3F3F3]"
            >
              {preset.label}
            </button>
          ))}
        </div>
        <div className="docs-copy">
          <SiteCopy text={snippet} label="Copy spatial" />
        </div>
      </div>
    </DemoShell>
  )
}

export function CustomizationDemo() {
  const { play } = usePipiu()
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
    <DemoShell title="Live Bubble customizer" meta={`${duration} ms · ${pitch}×`}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <div className="flex justify-between">
            <label htmlFor="docs-cust-pitch" className="text-foreground">
              Pitch
            </label>
            <span className="text-muted-foreground tabular-nums">{pitch}×</span>
          </div>
          <Slider
            id="docs-cust-pitch"
            min={0.5}
            max={2}
            step={0.05}
            value={pitch}
            onChange={(event) => setPitch(event.currentTarget.valueAsNumber)}
          />
        </div>

        <div className="grid gap-1.5">
          <div className="flex justify-between">
            <label htmlFor="docs-cust-dur" className="text-foreground">
              Duration
            </label>
            <span className="text-muted-foreground tabular-nums">{duration} ms</span>
          </div>
          <Slider
            id="docs-cust-dur"
            min={60}
            max={450}
            step={10}
            value={duration}
            onChange={(event) => setDuration(event.currentTarget.valueAsNumber)}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(["sine", "triangle"] as const).map((wave) => (
            <button
              key={wave}
              type="button"
              aria-pressed={waveform === wave}
              onClick={() => setWaveform(wave)}
              className={cn(
                "min-h-8 cursor-pointer rounded-full border px-3 transition-colors",
                waveform === wave
                  ? "border-black/[0.25] bg-background font-semibold text-foreground"
                  : "border-black/[0.07] bg-background text-muted-foreground hover:text-foreground",
              )}
            >
              {wave}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={delay > 0}
            onClick={() => setDelay((prev) => (prev === 0 ? 150 : 0))}
            className={cn(
              "min-h-8 cursor-pointer rounded-full border px-3 tabular-nums transition-colors",
              delay > 0
                ? "border-black/[0.25] bg-background font-semibold text-foreground"
                : "border-black/[0.07] bg-background text-muted-foreground hover:text-foreground",
            )}
          >
            Delay: {delay} ms
          </button>
        </div>

        <Button
          type="button"
          className="min-h-10 rounded-full px-4"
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
          <SiteCopy text={snippet} label="Copy options" />
        </div>
      </div>
      <pre className="mt-1.5 overflow-x-auto rounded-xl border border-black/[0.06] bg-background px-3.5 py-2.5 font-code text-code text-foreground">
        <code className="border-0 bg-transparent p-0">{snippet}</code>
      </pre>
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
        <div className="grid gap-1.5">
          <div className="flex justify-between">
            <label htmlFor="docs-master-vol" className="text-foreground">
              Master volume
            </label>
            <span className="text-muted-foreground tabular-nums">
              {formatPercent(configuration.volume)}
            </span>
          </div>
          <Slider
            id="docs-master-vol"
            min={0}
            max={1}
            step={0.05}
            value={configuration.volume}
            onChange={(event) =>
              configure({ volume: event.currentTarget.valueAsNumber, muted: false })
            }
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/[0.06] bg-background px-3.5 py-2">
          <span className="text-foreground">Global mute</span>
          <Switch
            aria-label="Global mute"
            checked={configuration.muted}
            onCheckedChange={(checked) => toggleSound(!checked)}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button
          type="button"
          className="min-h-10 rounded-full px-4"
          onClick={(event) => {
            setPulse((c) => c + 1)
            void play("achievement", { duration: 900, spatial: spatialFromEvent(event) }).catch(
              () => {},
            )
          }}
        >
          <SoundIcon id="achievement" playId={pulse} duration={900} className="size-4" />
          <span>Play (900 ms)</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={state !== "playing"}
          className="min-h-10 rounded-full px-4"
          onClick={pause}
        >
          <Pause className="size-4" aria-hidden="true" />
          <span>Pause</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={state !== "paused"}
          className="min-h-10 rounded-full px-4"
          onClick={() => void resume()}
        >
          <Play className="size-4" aria-hidden="true" />
          <span>Resume</span>
        </Button>

        <Button type="button" variant="ghost" className="min-h-10 rounded-full px-4" onClick={stop}>
          <RotateCcw className="size-4" aria-hidden="true" />
          <span>Stop</span>
        </Button>
      </div>
    </DemoShell>
  )
}

export function IconsUsageDemo() {
  const icons: readonly SoundId[] = ["click", "heart", "notification", "send"]
  const { play } = usePipiu()
  const { onIconHover } = useUiSound()
  const [counts, setCounts] = useState<Partial<Record<SoundId, number>>>({})

  return (
    <DemoShell title="SoundIcon trigger demo" meta="Increment playId to replay">
      <div className="flex flex-wrap items-center gap-3">
        {icons.map((id) => {
          const playId = counts[id] ?? 0
          return (
            <button
              key={id}
              type="button"
              onPointerEnter={onIconHover}
              onClick={(event) => {
                setCounts((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }))
                void play(id, { spatial: spatialFromEvent(event) }).catch(() => {})
              }}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-black/[0.08] bg-background px-3.5 py-2 text-foreground transition-[border-color,transform] duration-150 hover:border-black/[0.16] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              <SoundIcon id={id} playId={playId} className="size-6 text-foreground" />
              <span className="font-code text-code">playId={playId}</span>
            </button>
          )
        })}
      </div>
    </DemoShell>
  )
}

export function IconsAnimationsDemo({ sounds }: { sounds: readonly Preset[] }) {
  const { play } = usePipiu()
  const { onIconHover } = useUiSound()
  const [counts, setCounts] = useState<Partial<Record<SoundId, number>>>({})
  const [active, setActive] = useState<Preset>(sounds[0]!)

  return (
    <DemoShell
      title="24 GPU-composited icon animations"
      meta={`${active.name} · --pi-dur: ${getSoundIconDuration(active.id, active.defaults.duration)}ms`}
    >
      <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 sm:gap-2">
        {sounds.map((sound) => (
          <button
            key={sound.id}
            type="button"
            aria-label={`Animate and play ${sound.name}`}
            onPointerEnter={onIconHover}
            onClick={(event) => {
              setActive(sound)
              setCounts((prev) => ({ ...prev, [sound.id]: (prev[sound.id] ?? 0) + 1 }))
              void play(sound.id, { spatial: spatialFromEvent(event) }).catch(() => {})
            }}
            className={cn(
              "flex min-h-12 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border bg-background p-2 transition-[border-color,transform] duration-150 hover:border-black/[0.16] active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100",
              active.id === sound.id ? "border-black/[0.28]" : "border-black/[0.06]",
            )}
          >
            <SoundIcon
              id={sound.id}
              playId={counts[sound.id] ?? 0}
              duration={sound.defaults.duration}
              className="size-6 text-foreground"
            />
            <span className="max-w-full truncate text-muted-foreground">{sound.name}</span>
          </button>
        ))}
      </div>
    </DemoShell>
  )
}

export function IconSyncDemo() {
  const choices: readonly SoundId[] = ["bubble", "success", "sparkle", "open"]
  const [soundId, setSoundId] = useState<SoundId>("bubble")
  const [audioDuration, setAudioDuration] = useState(150)
  const [playId, setPlayId] = useState(0)
  const { play } = usePipiu()
  const { playUi } = useUiSound()

  const visualDuration = getSoundIconDuration(soundId, audioDuration)

  return (
    <DemoShell
      title="Duration synchronization demo"
      meta={`audio: ${audioDuration}ms → --pi-dur: ${visualDuration}ms`}
    >
      <div className="flex flex-wrap items-center gap-2">
        {choices.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={soundId === id}
            onClick={(event) => {
              setSoundId(id)
              setPlayId(0)
              playUi("select", event)
            }}
            className={cn(
              "min-h-8 cursor-pointer rounded-full border px-3 font-code text-code transition-colors",
              soundId === id
                ? "border-black/[0.25] bg-background font-semibold text-foreground"
                : "border-black/[0.07] bg-background text-muted-foreground hover:text-foreground",
            )}
          >
            {id}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <div className="min-w-[200px] flex-1">
          <div className="mb-1.5 flex justify-between">
            <label htmlFor="docs-sync-dur" className="text-foreground">
              Audio duration
            </label>
            <span className="text-muted-foreground tabular-nums">{audioDuration} ms</span>
          </div>
          <Slider
            id="docs-sync-dur"
            min={80}
            max={600}
            step={10}
            value={audioDuration}
            onChange={(event) => setAudioDuration(event.currentTarget.valueAsNumber)}
          />
        </div>

        <Button
          type="button"
          className="min-h-11 rounded-full px-5"
          onClick={(event) => {
            setPlayId((c) => c + 1)
            void play(soundId, {
              duration: audioDuration,
              spatial: spatialFromEvent(event),
            }).catch(() => {})
          }}
        >
          <SoundIcon
            id={soundId}
            playId={playId}
            duration={audioDuration}
            className="size-5 text-primary-foreground"
          />
          <span>Play synced</span>
        </Button>
      </div>
    </DemoShell>
  )
}
