"use client"

import { ArrowUpRight, Button } from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import { SoundLink } from "./sound-link"

const pillars = [
  {
    title: "MIT-licensed code",
    description:
      "Inspect, modify, and ship the TypeScript engine and React hook under the MIT License.",
  },
  {
    title: "Exported audio for projects",
    description:
      "Use and edit exported sounds across apps, websites, games, videos, and prototypes.",
  },
] as const

export function HomeOpenSource() {
  const { playUi, onIconHover } = useUiSound()

  return (
    <section
      aria-labelledby="home-open-source-heading"
      className="mt-16 border-t border-black/[0.06] pt-14 sm:mt-20 sm:pt-16"
    >
      <h2 id="home-open-source-heading" className="text-foreground">
        Free and open source.
      </h2>
      <p className="mt-2 text-secondary-text">
        Thoughtful UI sound belongs in every product. Pipiu’s synthesis engine and website code are
        MIT-licensed, and exported sounds are free to use and adapt in personal and commercial
        projects.
      </p>

      <dl className="mt-6 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
        {pillars.map((pillar) => (
          <div key={pillar.title} className="min-w-0">
            <dt className="font-semibold text-foreground">{pillar.title}</dt>
            <dd className="mt-1 text-muted-foreground">{pillar.description}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <Button
          asChild
          variant="outline"
          className="min-h-10 rounded-full border-black/[0.09] bg-background px-4 text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-black/[0.15] hover:bg-muted/80"
        >
          <a
            href="https://github.com/codeweb-dev/pipiu"
            target="_blank"
            rel="noopener noreferrer"
            onPointerEnter={onIconHover}
            onClick={(event) => playUi("click", event)}
            className="group"
          >
            View on GitHub
            <ArrowUpRight
              className="size-3.5 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground motion-reduce:transition-none motion-reduce:group-hover:translate-none"
              aria-hidden="true"
            />
          </a>
        </Button>

        <SoundLink
          cue="tap"
          href="/terms/#code-license"
          className="text-muted-foreground underline decoration-black/15 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
        >
          License &amp; permissions
        </SoundLink>
      </div>
    </section>
  )
}
