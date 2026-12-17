"use client"

import { useMemo, useState, type MouseEvent, type ReactNode } from "react"
import { usePipiu } from "@pipiu/react"
import { Button, Surface, cn } from "@pipiu/ui"
import type { Preset } from "@pipiu/core"
import { useUiSound } from "../../hooks/use-ui-sound"
import { formatHorizontal, spatialFromEvent } from "../../lib/spatial"
import { BubbleIcon, SparkleIcon } from "../sound-icons/delight"
import { SuccessIcon } from "../sound-icons/feedback"
import { ClickIcon } from "../sound-icons/interaction"
import { SoundIconShell } from "../sound-icons/shell"

type FeaturedId = "click" | "bubble" | "success" | "sparkle"

const FEATURED_IDS: readonly FeaturedId[] = ["click", "bubble", "success", "sparkle"]

const FEATURED_ICONS: Record<FeaturedId, () => ReactNode> = {
  click: ClickIcon,
  bubble: BubbleIcon,
  success: SuccessIcon,
  sparkle: SparkleIcon,
}

export function IntroQuickDemo({ sounds }: { sounds: readonly Preset[] }) {
  const featured = useMemo(
    () =>
      FEATURED_IDS.map((id) => sounds.find((item) => item.id === id)).filter(
        (item): item is Preset & { id: FeaturedId } => item !== undefined,
      ),
    [sounds],
  )
  const { play, preview } = usePipiu()
  const { onIconHover } = useUiSound()
  const [counts, setCounts] = useState<Partial<Record<FeaturedId, number>>>({})
  const [lastInfo, setLastInfo] = useState("Click any pad to hear live synthesis")

  function trigger(sound: Preset & { id: FeaturedId }, event: MouseEvent<HTMLButtonElement>) {
    const coords = spatialFromEvent(event)
    setCounts((prev) => ({ ...prev, [sound.id]: (prev[sound.id] ?? 0) + 1 }))
    setLastInfo(
      `${sound.name} · ${sound.defaults.duration} ms · ${formatHorizontal(coords.x ?? 0)}`,
    )
    void play(sound.id, { spatial: coords }).catch(() => {})
  }

  return (
    <Surface variant="subtle" padding="md" className="@container w-full min-w-0">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold text-foreground">Live preview</span>
        <span className="text-muted-foreground">24 cues · native spatial</span>
      </div>
      <div className="grid grid-cols-2 gap-2 @[440px]:grid-cols-4">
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
                "w-full min-w-0 justify-start px-3 py-2.5 text-left shadow-none hover:bg-background",
                isPlaying && "border-black/[0.28] shadow-[0_1px_3px_rgba(0,0,0,0.06)]",
              )}
            >
              <SoundIconShell
                id={sound.id}
                artwork={FEATURED_ICONS[sound.id]}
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
    </Surface>
  )
}
