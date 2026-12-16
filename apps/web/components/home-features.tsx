"use client"

import { AudioLines, Code2, Download, Orbit, SlidersHorizontal, Zap } from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"

const features = [
  {
    title: "Native spatial audio",
    description:
      "Sounds follow where interactions happen using HRTF spatial panning and subtle depth.",
    icon: Orbit,
  },
  {
    title: "24 thoughtfully crafted UI sounds",
    description:
      "Covers clicks, toggles, feedback, navigation, delight, and messaging with cohesive character.",
    icon: AudioLines,
  },
  {
    title: "Customizable pitch, timing, and spatial position",
    description:
      "Tune pitch, duration, envelope, waveform, and 2D placement right in the Playground.",
    icon: SlidersHorizontal,
  },
  {
    title: "Lightweight native Web Audio engine",
    description:
      "Synthesized procedurally in the browser with zero external audio files to fetch or bundle.",
    icon: Zap,
  },
  {
    title: "Easy code integration",
    description:
      "Call one typed function from JavaScript, TypeScript, or React with built-in voice limits.",
    icon: Code2,
  },
  {
    title: "WAV downloads",
    description:
      "Export any preset or customized sound as 16-bit, 44.1 kHz WAV directly in your browser.",
    icon: Download,
  },
] as const

export function HomeFeatures() {
  const { onIconHover } = useUiSound()

  return (
    <section
      aria-labelledby="home-features-heading"
      className="mt-16 border-t border-black/[0.06] pt-14 sm:mt-20 sm:pt-16"
    >
      <h2 id="home-features-heading" className="text-foreground">
        Small sounds, thoughtful features.
      </h2>
      <p className="mt-1.5 text-secondary-text">
        Built from first principles so audio feels natural in the browser, never heavy or intrusive.
      </p>

      <ul className="mt-8 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
        {features.map((feature) => {
          const Icon = feature.icon
          return (
            <li
              key={feature.title}
              onPointerEnter={onIconHover}
              className="group flex items-start gap-3"
            >
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-black/[0.06] bg-[#FAFAFA] text-foreground/80 transition-[transform,border-color,background-color,color] duration-150 ease-[var(--motion-ease-out)] group-hover:-translate-y-0.5 group-hover:border-black/[0.12] group-hover:bg-[#F3F3F3] group-hover:text-foreground motion-reduce:transition-none motion-reduce:group-hover:translate-none">
                <Icon className="size-4 stroke-[1.75]" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-1 text-muted-foreground">{feature.description}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
