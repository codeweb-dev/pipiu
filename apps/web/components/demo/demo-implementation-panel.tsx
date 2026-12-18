"use client"

import Link from "next/link"
import { usePipiuControls } from "@pipiu/react"
import {
  ArrowUpRight,
  AudioLines,
  Badge,
  Button,
  CodeCopy,
  CodeFrame,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Play,
  Surface,
} from "@pipiu/ui"
import { IMPLEMENTATION_GUIDES } from "../../lib/demo/implementation-snippets"
import type { DemoSectionId } from "../../lib/demo/types"
import { formatHorizontal } from "../../lib/spatial"
import { HighlightedCodeBlock } from "../docs/code-card"
import { useDemo } from "./demo-context"
import { useDemoSoundTelemetry } from "./sound-telemetry"
import { useDemoSound } from "./use-demo-sound"

export function DemoImplementationPanel({
  open,
  onOpenChange,
  section,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  section: DemoSectionId
}) {
  const { state } = useDemo()
  const { spatial, muted, volume } = usePipiuControls()
  const telemetry = useDemoSoundTelemetry()
  const { playSound } = useDemoSound({
    hoverEnabled: state.preferences.soundHoverCues,
    celebrationsEnabled: state.preferences.soundCelebrations,
  })

  const guide = IMPLEMENTATION_GUIDES[section]
  const soundOn = !muted && volume > 0

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) playSound("close", undefined, { label: "Close implementation drawer" })
        onOpenChange(next)
      }}
    >
      <DialogContent
        side="right"
        closeLabel="Close implementation panel"
        className="w-[min(560px,100vw)]"
      >
        <DialogHeader>
          <div className="flex items-center gap-2">
            <AudioLines className="size-4 text-foreground" aria-hidden="true" />
            <DialogTitle>{guide.title}</DialogTitle>
          </div>
          <DialogDescription>{guide.summary}</DialogDescription>
        </DialogHeader>

        <DialogBody className="grid gap-5">
          {/* Live Cue Readout */}
          <Surface variant="subtle" padding="sm" radius="xl" className="grid gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-foreground">Live audio telemetry</span>
              <Badge variant="outline" size="sm" mono>
                {soundOn ? (spatial ? "HRTF spatial" : "Centered") : "Muted"}
              </Badge>
            </div>
            {telemetry ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-black/[0.06] bg-background px-3 py-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="border-0 bg-transparent p-0 font-semibold text-foreground">
                      {telemetry.soundId}
                    </code>
                    <span className="font-code text-code text-muted-foreground">
                      {spatial ? formatHorizontal(telemetry.x) : "Center"}
                    </span>
                  </div>
                  <p className="truncate text-[14px] leading-5 text-muted-foreground">
                    {telemetry.label}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="xs"
                  onClick={(event) =>
                    playSound(telemetry.soundId, event, {
                      label: `Replay ${telemetry.soundId}`,
                      force: true,
                    })
                  }
                >
                  <Play className="size-3.5" aria-hidden="true" />
                  Replay
                </Button>
              </div>
            ) : (
              <p className="text-[14px] leading-5 text-muted-foreground">
                Interact with any control on this page (or audition a sound below) to inspect the
                exact Pipiu sound identifier and live spatial pan coordinate.
              </p>
            )}
          </Surface>

          {/* Page Sound Map */}
          <div className="grid gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold text-foreground">Sounds used on this page</h3>
              <span className="font-code text-code text-muted-foreground">Click to audition</span>
            </div>
            <div className="grid gap-1.5">
              {guide.sounds.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={(event) =>
                    playSound(item.id, event, {
                      label: `Audition ${item.id} · ${item.interaction}`,
                      force: true,
                    })
                  }
                  className="group flex w-full cursor-pointer items-start justify-between gap-3 rounded-xl border border-black/[0.07] bg-background px-3.5 py-2.5 text-left transition-[border-color,background-color] duration-150 hover:border-black/[0.16] hover:bg-[#FAFAFA]"
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md border border-black/[0.08] bg-[#FAFAFA] px-1.5 py-0.5 font-code text-code font-semibold text-foreground">
                        {item.id}
                      </span>
                      <span className="font-semibold text-foreground">{item.interaction}</span>
                    </span>
                    <span className="mt-0.5 block text-[14px] leading-5 text-muted-foreground">
                      {item.why}
                    </span>
                  </span>
                  <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-black/[0.08] bg-[#FAFAFA] text-muted-foreground transition-colors group-hover:bg-foreground group-hover:text-background">
                    <Play className="size-3 fill-current" aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Native Spatial Explanation */}
          <Surface variant="subtle" padding="sm" radius="xl" className="grid gap-1.5">
            <h3 className="font-semibold text-foreground">How native spatial audio works</h3>
            <p className="text-[14px] leading-5 text-secondary-text">{guide.spatialNote}</p>
            <p className="text-[14px] leading-5 text-muted-foreground">
              Pipiu uses Web Audio <code className="text-[12px]">HRTF PannerNode</code> by default
              with automatic <code className="text-[12px]">StereoPannerNode</code> fallback and lazy
              gesture unlock.
            </p>
          </Surface>

          {/* Actual Copyable Code */}
          <div className="grid gap-2">
            <h3 className="font-semibold text-foreground">Integration example</h3>
            <CodeFrame
              header={
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-code text-code text-foreground">
                    {guide.filename}
                  </span>
                  <CodeCopy
                    text={guide.code}
                    label="Copy code"
                    size="xs"
                    variant="ghost"
                    onCopySuccess={(btn) =>
                      playSound("success", btn, { label: "Copied example code" })
                    }
                    onCopyError={(btn) =>
                      playSound("error", btn, { label: "Clipboard unavailable" })
                    }
                  />
                </div>
              }
            >
              <HighlightedCodeBlock
                code={guide.code}
                language="tsx"
                label={`Pipiu integration example for ${guide.title}`}
              />
            </CodeFrame>
          </div>
        </DialogBody>

        <DialogFooter className="justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {guide.docsLinks.map((item) => (
              <Button key={item.href} asChild variant="outline" size="xs" shape="pill">
                <Link
                  href={item.href}
                  onClick={(event) => playSound("tap", event, { label: `Open ${item.label}` })}
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
                </Link>
              </Button>
            ))}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
