"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Info } from "lucide-react"
import { cn } from "../../lib/utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip"

export interface InfoTooltipProps {
  content: ReactNode
  label: string
  side?: "top" | "right" | "bottom" | "left"
  align?: "start" | "center" | "end"
  className?: string
  contentClassName?: string
}

export function InfoTooltip({
  content,
  label,
  side = "top",
  align = "center",
  className,
  contentClassName,
}: InfoTooltipProps) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const pinnedRef = useRef(false)
  const pointerDownOnTriggerRef = useRef(false)
  const wasPinnedOnPointerDownRef = useRef(false)
  const releaseTimerRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    return () => {
      if (releaseTimerRef.current !== undefined) {
        window.clearTimeout(releaseTimerRef.current)
      }
    }
  }, [])

  function clearReleaseTimer() {
    if (releaseTimerRef.current !== undefined) {
      window.clearTimeout(releaseTimerRef.current)
      releaseTimerRef.current = undefined
    }
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen && (pinnedRef.current || pointerDownOnTriggerRef.current)) {
      return
    }
    setOpen(nextOpen)
  }

  return (
    <Tooltip
      open={open}
      onOpenChange={handleOpenChange}
      delayDuration={120}
      disableHoverableContent={false}
    >
      <TooltipTrigger asChild>
        <button
          ref={triggerRef}
          type="button"
          aria-label={label}
          aria-expanded={open}
          onPointerDown={() => {
            clearReleaseTimer()
            pointerDownOnTriggerRef.current = true
            wasPinnedOnPointerDownRef.current = pinnedRef.current
            window.addEventListener(
              "pointerup",
              () => {
                releaseTimerRef.current = window.setTimeout(() => {
                  releaseTimerRef.current = undefined
                  pointerDownOnTriggerRef.current = false
                }, 0)
              },
              { once: true },
            )
          }}
          onClick={(event) => {
            event.stopPropagation()
            clearReleaseTimer()
            const fromPointer = pointerDownOnTriggerRef.current
            pointerDownOnTriggerRef.current = false
            const shouldClose = fromPointer ? wasPinnedOnPointerDownRef.current : pinnedRef.current
            if (shouldClose) {
              pinnedRef.current = false
              setOpen(false)
            } else {
              pinnedRef.current = true
              setOpen(true)
            }
          }}
          className={cn(
            "pipiu-info-trigger relative inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full align-middle text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:text-foreground motion-reduce:transition-none",
            open && "text-foreground",
            className,
          )}
        >
          <Info className="size-[15px]" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent
        side={side}
        align={align}
        sideOffset={8}
        collisionPadding={12}
        avoidCollisions
        onPointerDownOutside={(event) => {
          if (triggerRef.current?.contains(event.target as Node)) {
            event.preventDefault()
            return
          }
          pinnedRef.current = false
          setOpen(false)
        }}
        onEscapeKeyDown={() => {
          pinnedRef.current = false
          setOpen(false)
        }}
        onClick={(event) => event.stopPropagation()}
        className={cn(
          "w-fit max-w-[min(300px,calc(100vw-24px))] rounded-xl border-0 bg-black px-4 py-2.5 text-white select-text",
          contentClassName,
        )}
      >
        {content}
      </TooltipContent>
    </Tooltip>
  )
}
