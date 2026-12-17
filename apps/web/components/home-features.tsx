"use client"

import Link from "next/link"
import { useState, type MouseEvent } from "react"
import { usePipiu } from "@pipiu/react"
import {
  ArrowRight,
  Code2,
  Download,
  InfoTooltip,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  cn,
} from "@pipiu/ui"
import type { SoundId } from "pipiu"
import { useUiSound } from "../hooks/use-ui-sound"
import { spatialFromEvent } from "../lib/spatial"

const spatialPoints = [
  { id: "left", name: "Left channel", label: "L 85%", x: -0.85 },
  { id: "center", name: "Center channel", label: "Center", x: 0 },
  { id: "right", name: "Right channel", label: "R 85%", x: 0.85 },
] as const

const mixerPresets = [
  { name: "Warm", pitch: 0.78, duration: 240, label: "0.78× · 240ms", levels: [0.28, 0.78, 0.42] },
  {
    name: "Balanced",
    pitch: 1.0,
    duration: 190,
    label: "1.00× · 190ms",
    levels: [0.52, 0.56, 0.58],
  },
  {
    name: "Bright",
    pitch: 1.28,
    duration: 145,
    label: "1.28× · 145ms",
    levels: [0.82, 0.34, 0.86],
  },
] as const

const wavPreviewHeights = [8, 16, 22, 18, 12, 9, 5] as const

const supportedFrameworks: readonly {
  id: string
  name: string
  pkg: string
  snippet: string
  cue: SoundId
  pitch: number
  href: string
}[] = [
  {
    id: "react",
    name: "React",
    pkg: "@pipiu/react",
    snippet: 'usePipiu().play("click")',
    cue: "click",
    pitch: 1,
    href: "/docs/#react",
  },
  {
    id: "nextjs",
    name: "Next.js",
    pkg: "@pipiu/next",
    snippet: "<PipiuProvider>{children}</PipiuProvider>",
    cue: "tap",
    pitch: 1.04,
    href: "/docs/#nextjs",
  },
  {
    id: "vue",
    name: "Vue",
    pkg: "@pipiu/vue",
    snippet: 'usePipiu().play("pop")',
    cue: "pop",
    pitch: 1,
    href: "/docs/#vue",
  },
  {
    id: "nuxt",
    name: "Nuxt",
    pkg: "@pipiu/nuxt",
    snippet: 'usePipiu().play("bubble")',
    cue: "bubble",
    pitch: 1.02,
    href: "/docs/#nuxt",
  },
  {
    id: "javascript",
    name: "JS / TS",
    pkg: "pipiu",
    snippet: 'await pipiu.play("sparkle")',
    cue: "sparkle",
    pitch: 1,
    href: "/docs/#javascript",
  },
  {
    id: "html",
    name: "HTML / CDN",
    pkg: "pipiu/browser",
    snippet: '<button data-pipiu-sound="click">',
    cue: "select",
    pitch: 1.06,
    href: "/docs/#no-build-step",
  },
]

export function HomeFeatures() {
  const { playCue, stop } = usePipiu()
  const { playUi, onIconHover } = useUiSound()

  const [waveform, setWaveform] = useState<"sine" | "triangle">("sine")
  const [wavePulse, setWavePulse] = useState(0)

  const [panIndex, setPanIndex] = useState<0 | 1 | 2>(1)
  const [panPulse, setPanPulse] = useState(0)

  const [presetIndex, setPresetIndex] = useState<0 | 1 | 2>(1)
  const [outputMode, setOutputMode] = useState<"code" | "wav">("code")
  const [outputPulse, setOutputPulse] = useState(0)

  const [frameworkIndex, setFrameworkIndex] = useState(0)
  const [frameworkPulse, setFrameworkPulse] = useState(0)

  function toggleWaveform(event: MouseEvent<HTMLButtonElement>) {
    const next = waveform === "sine" ? "triangle" : "sine"
    setWaveform(next)
    setWavePulse((count) => count + 1)
    stop()
    void playCue("bubble", {
      waveform: next,
      spatial: spatialFromEvent(event, { distance: 0.28, intensity: 0.85 }),
    }).catch(() => {})
  }

  function selectSpatial(index: 0 | 1 | 2) {
    const point = spatialPoints[index]
    setPanIndex(index)
    setPanPulse((count) => count + 1)
    stop()
    void playCue("pop", {
      spatial: { x: point.x, y: 0, distance: 0.22, intensity: 1 },
    }).catch(() => {})
  }

  function selectMixerPreset(index: 0 | 1 | 2, event: MouseEvent<HTMLButtonElement>) {
    const preset = mixerPresets[index]
    setPresetIndex(index)
    stop()
    void playCue("sparkle", {
      pitch: preset.pitch,
      duration: preset.duration,
      spatial: spatialFromEvent(event, { distance: 0.28, intensity: 0.85 }),
    }).catch(() => {})
  }

  function selectOutput(mode: "code" | "wav", event: MouseEvent<HTMLButtonElement>) {
    setOutputMode(mode)
    setOutputPulse((count) => count + 1)
    stop()
    void playCue(mode === "code" ? "click" : "complete", {
      spatial: spatialFromEvent(event, { distance: 0.28, intensity: 0.85 }),
    }).catch(() => {})
  }

  function selectFramework(index: number, event: MouseEvent<HTMLButtonElement>) {
    const item = supportedFrameworks[index]
    if (!item) return
    setFrameworkIndex(index)
    setFrameworkPulse((count) => count + 1)
    stop()
    void playCue(item.cue, {
      pitch: item.pitch,
      spatial: spatialFromEvent(event, { distance: 0.28, intensity: 0.85 }),
    }).catch(() => {})
  }

  const activePoint = spatialPoints[panIndex]
  const activePreset = mixerPresets[presetIndex]
  const activeFramework = supportedFrameworks[frameworkIndex] ?? supportedFrameworks[0]!

  return (
    <section aria-labelledby="home-features-heading" className="mt-20 sm:mt-24">
      <h2 id="home-features-heading" className="text-foreground">
        Designed for living interfaces.
      </h2>
      <p className="mt-1.5 text-secondary-text">
        Everything runs natively in the browser with no external audio files to manage.
      </p>

      <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <article className="flex flex-col justify-between rounded-2xl border border-black/[0.06] bg-[#F7F7F7] p-5 sm:p-6">
          <div className="flex h-[136px] flex-col items-center justify-center">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onPointerEnter={onIconHover}
                  onClick={toggleWaveform}
                  aria-label={`Switch oscillator waveform, currently ${waveform}`}
                  className="flex w-full max-w-[216px] cursor-pointer flex-col items-center gap-3 rounded-xl py-2 text-foreground transition-transform duration-150 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
                >
                  <svg
                    viewBox="0 0 180 64"
                    className="h-[64px] w-[180px] overflow-visible"
                    aria-hidden="true"
                  >
                    <line
                      x1="12"
                      y1="32"
                      x2="168"
                      y2="32"
                      stroke="rgba(15,15,15,0.12)"
                      strokeWidth="1.5"
                      strokeDasharray="3 4"
                    />
                    <g key={wavePulse} className={wavePulse > 0 ? "feature-wave-pulse" : undefined}>
                      <path
                        d={
                          waveform === "sine"
                            ? "M12 32 C24 10 39 10 51 32 C63 54 78 54 90 32 C102 10 117 10 129 32 C141 54 156 54 168 32"
                            : "M12 32 L31.5 10 L70.5 54 L109.5 10 L148.5 54 L168 32"
                        }
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  </svg>

                  <span className="inline-flex items-center rounded-full border border-black/[0.06] bg-black/[0.03] p-0.5 font-code text-code">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 transition-colors duration-150",
                        waveform === "sine"
                          ? "bg-background font-medium text-foreground shadow-xs"
                          : "text-muted-foreground",
                      )}
                    >
                      sine
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 transition-colors duration-150",
                        waveform === "triangle"
                          ? "bg-background font-medium text-foreground shadow-xs"
                          : "text-muted-foreground",
                      )}
                    >
                      triangle
                    </span>
                  </span>
                </button>
              </TooltipTrigger>
              <TooltipContent>
                Switch between sine (smooth) and triangle (brighter) oscillator waveforms
              </TooltipContent>
            </Tooltip>
          </div>

          <div className="mt-4">
            <div className="inline-flex items-center gap-1.5">
              <h3 className="font-semibold text-foreground">Procedural synthesis</h3>
              <InfoTooltip
                label="About procedural synthesis"
                content="Sounds are generated mathematically in your browser with the Web Audio API instead of loading external audio files."
              />
            </div>
            <p className="mt-1.5 text-muted-foreground">
              All 24 cues are generated in real time with Web Audio. Zero files to bundle or fetch.
            </p>
          </div>
        </article>

        <article className="flex flex-col justify-between rounded-2xl border border-black/[0.06] bg-[#F7F7F7] p-5 sm:p-6">
          <div className="flex h-[136px] flex-col items-center justify-center">
            <div
              className="relative flex w-full max-w-[208px] items-center justify-between"
              role="group"
              aria-label="Stereo position demo"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-5 left-5 h-[2px] -translate-y-1/2 rounded-full bg-black/[0.1]"
              />
              {spatialPoints.map((point, index) => {
                const idx = index as 0 | 1 | 2
                const active = panIndex === idx
                return (
                  <Tooltip key={point.id}>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        aria-label={`Play ${point.name} (${point.label})`}
                        aria-pressed={active}
                        onPointerEnter={onIconHover}
                        onClick={() => selectSpatial(idx)}
                        className="group relative inline-flex size-11 cursor-pointer items-center justify-center rounded-full"
                      >
                        {active && panPulse > 0 && (
                          <>
                            <span
                              key={`r1-${panPulse}`}
                              aria-hidden="true"
                              className="feature-spatial-ring pointer-events-none absolute size-6 rounded-full border-[1.5px] border-foreground"
                            />
                            <span
                              key={`r2-${panPulse}`}
                              aria-hidden="true"
                              className="feature-spatial-ring feature-spatial-ring-delay pointer-events-none absolute size-6 rounded-full border-[1.5px] border-foreground"
                            />
                          </>
                        )}
                        <span
                          aria-hidden="true"
                          className={cn(
                            "relative rounded-full transition-transform duration-150 group-active:scale-90 motion-reduce:transition-none",
                            active
                              ? "size-4 bg-foreground shadow-[0_1px_3px_rgba(0,0,0,0.2)]"
                              : "size-3 border-2 border-black/25 bg-background group-hover:border-black/50",
                          )}
                        />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>
                      Play {point.name.toLowerCase()} ({point.label})
                    </TooltipContent>
                  </Tooltip>
                )
              })}
            </div>

            <div className="mt-2 inline-flex items-center gap-1.5">
              <span className="font-code text-code text-muted-foreground tabular-nums">
                {activePoint.label}
              </span>
              <InfoTooltip
                label="About spatial positioning percentage"
                content="Shows how far left, right, or center the sound is panned relative to the listener."
              />
            </div>
          </div>

          <div className="mt-4">
            <div className="inline-flex items-center gap-1.5">
              <h3 className="font-semibold text-foreground">Native spatial audio</h3>
              <InfoTooltip
                label="About native spatial audio"
                content="Positions each sound around the listener using Web Audio HRTF 3D panning, enabled by default."
              />
            </div>
            <p className="mt-1.5 text-muted-foreground">
              HRTF panning and subtle depth place each cue right where interactions happen.
            </p>
          </div>
        </article>

        <article className="flex flex-col justify-between rounded-2xl border border-black/[0.06] bg-[#F7F7F7] p-5 sm:p-6">
          <div className="flex h-[136px] flex-col items-center justify-center">
            <div
              className="flex items-center justify-center gap-6"
              role="group"
              aria-label="Sound shaping presets"
            >
              {activePreset.levels.map((level, index) => {
                const idx = index as 0 | 1 | 2
                const preset = mixerPresets[idx]
                const isSelected = presetIndex === idx
                const offsetY = (0.5 - level) * 52
                return (
                  <Tooltip key={preset.name}>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        aria-label={`Select ${preset.name} preset (${preset.label})`}
                        aria-pressed={isSelected}
                        onPointerEnter={onIconHover}
                        onClick={(event) => selectMixerPreset(idx, event)}
                        className="group flex h-[72px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg"
                      >
                        <span
                          aria-hidden="true"
                          className="relative h-16 w-[3px] rounded-full bg-black/[0.12]"
                        >
                          <span
                            className="absolute inset-x-0 bottom-0 h-full origin-bottom rounded-full bg-foreground transition-transform duration-200 ease-[var(--motion-spring-ease)] motion-reduce:transition-none"
                            style={{ transform: `scaleY(${level})` }}
                          />
                          <span
                            className={cn(
                              "absolute top-1/2 left-1/2 size-4 rounded-full border-2 border-foreground bg-background shadow-xs transition-transform duration-200 ease-[var(--motion-spring-ease)] motion-reduce:transition-none",
                              isSelected && "scale-110",
                            )}
                            style={{
                              transform: `translate(-50%, calc(-50% + ${offsetY}px))`,
                            }}
                          />
                        </span>
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>
                      {preset.name}: {preset.label}
                    </TooltipContent>
                  </Tooltip>
                )
              })}
            </div>

            <span className="mt-2 font-code text-code text-muted-foreground tabular-nums">
              {activePreset.label}
            </span>
          </div>

          <div className="mt-4">
            <h3 className="font-semibold text-foreground">Real-time customization</h3>
            <p className="mt-1.5 text-muted-foreground">
              Shape pitch, duration, envelope, and 2D placement interactively in the Playground.
            </p>
          </div>
        </article>

        <article className="flex flex-col justify-between rounded-2xl border border-black/[0.06] bg-[#F7F7F7] p-5 sm:p-6">
          <div className="flex h-[136px] flex-col items-center justify-center">
            <div
              className="inline-flex items-center rounded-full border border-black/[0.08] bg-background p-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
              role="group"
              aria-label="Output format"
            >
              <button
                type="button"
                aria-pressed={outputMode === "code"}
                onClick={(event) => selectOutput("code", event)}
                className={cn(
                  "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 transition-[color,background-color,transform] duration-150 active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100",
                  outputMode === "code"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Code2 className="size-3.5" aria-hidden="true" />
                <span>Code</span>
              </button>
              <button
                type="button"
                aria-pressed={outputMode === "wav"}
                onClick={(event) => selectOutput("wav", event)}
                className={cn(
                  "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 transition-[color,background-color,transform] duration-150 active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100",
                  outputMode === "wav"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Download className="size-3.5" aria-hidden="true" />
                <span>WAV</span>
              </button>
            </div>

            <div
              key={`${outputMode}-${outputPulse}`}
              className={cn(
                "mt-3.5 flex min-h-6 items-center gap-2 font-code text-code text-foreground",
                outputPulse > 0 && "feature-output-pop",
              )}
            >
              {outputMode === "code" ? (
                <span>pipiu.play(&quot;click&quot;)</span>
              ) : (
                <>
                  <span aria-hidden="true" className="inline-flex items-center gap-0.5">
                    {wavPreviewHeights.map((height, idx) => (
                      <span
                        key={idx}
                        className="w-[2px] rounded-full bg-foreground/80"
                        style={{ height: `${height}px` }}
                      />
                    ))}
                  </span>
                  <span>44.1 kHz · WAV</span>
                </>
              )}
            </div>
          </div>

          <div className="mt-4">
            <div className="inline-flex items-center gap-1.5">
              <h3 className="font-semibold text-foreground">Code &amp; WAV output</h3>
              <InfoTooltip
                label="About WAV output"
                content="Download the sound as an uncompressed 16-bit, 44.1 kHz WAV audio file rendered locally in your browser."
              />
            </div>
            <p className="mt-1.5 text-muted-foreground">
              Trigger cues in any web framework or plain HTML, or export 16-bit, 44.1 kHz WAV files
              locally.
            </p>
          </div>
        </article>

        <article className="flex flex-col justify-between rounded-2xl border border-black/[0.06] bg-[#F7F7F7] p-5 sm:col-span-2 sm:p-6">
          <div className="flex flex-col gap-3.5">
            <div
              className="flex flex-wrap items-center justify-center gap-1.5"
              role="group"
              aria-label="Supported frameworks"
            >
              {supportedFrameworks.map((item, index) => {
                const active = frameworkIndex === index
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={(event) => selectFramework(index, event)}
                    className={cn(
                      "inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3.5 py-1 transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100",
                      active
                        ? "border-foreground bg-foreground text-background shadow-[0_1px_2px_rgba(0,0,0,0.12)]"
                        : "border-black/[0.07] bg-background text-secondary-text hover:border-black/[0.15] hover:text-foreground",
                    )}
                  >
                    {item.name}
                  </button>
                )
              })}
            </div>

            <div
              key={`${activeFramework.id}-${frameworkPulse}`}
              className={cn(
                "flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl border border-black/[0.06] bg-background px-4 py-2.5",
                frameworkPulse > 0 && "feature-output-pop",
              )}
            >
              <span className="font-code text-code text-muted-foreground">
                {activeFramework.pkg}
              </span>
              <code className="overflow-x-auto border-0 bg-transparent p-0 font-code text-code text-foreground">
                {activeFramework.snippet}
              </code>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="font-semibold text-foreground">Works with every framework</h3>
              <p className="mt-1.5 text-muted-foreground">
                Zero-dependency core with SSR-safe adapters for React, Next.js, Vue, Nuxt,
                TypeScript, and plain HTML.
              </p>
            </div>
            <Link
              href={activeFramework.href}
              onNavigate={stop}
              onClick={(event) => playUi("tap", event)}
              className="group inline-flex shrink-0 items-center gap-1.5 text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
            >
              {activeFramework.name} docs
              <ArrowRight
                className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                aria-hidden="true"
              />
            </Link>
          </div>
        </article>
      </div>
    </section>
  )
}
