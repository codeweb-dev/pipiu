"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Info } from "lucide-react"
import { cn } from "../../lib/utils"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"
import { tooltipSurfaceClass } from "./tooltip"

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
  const pinnedRef = useRef(false)
  const pointerDownRef = useRef(false)
  const openTimerRef = useRef<number | undefined>(undefined)
  const closeTimerRef = useRef<number | undefined>(undefined)

  function clearTimers() {
    if (openTimerRef.current !== undefined) {
      window.clearTimeout(openTimerRef.current)
      openTimerRef.current = undefined
    }
    if (closeTimerRef.current !== undefined) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = undefined
    }
  }

  useEffect(() => {
    return clearTimers
  }, [])

  function handleOpenChange(nextOpen: boolean) {
    clearTimers()
    pinnedRef.current = nextOpen
    setOpen(nextOpen)
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={label}
          onPointerDown={() => {
            pointerDownRef.current = true
          }}
          onPointerEnter={(event) => {
            if (event.pointerType !== "mouse") return
            clearTimers()
            if (!open) {
              openTimerRef.current = window.setTimeout(() => {
                openTimerRef.current = undefined
                setOpen(true)
              }, 120)
            }
          }}
          onPointerLeave={(event) => {
            if (event.pointerType !== "mouse" || pinnedRef.current) return
            clearTimers()
            closeTimerRef.current = window.setTimeout(() => {
              closeTimerRef.current = undefined
              setOpen(false)
            }, 120)
          }}
          onFocus={() => {
            if (pointerDownRef.current) {
              pointerDownRef.current = false
              return
            }
            clearTimers()
            setOpen(true)
          }}
          onBlur={() => {
            if (pinnedRef.current) return
            clearTimers()
            closeTimerRef.current = window.setTimeout(() => {
              closeTimerRef.current = undefined
              setOpen(false)
            }, 80)
          }}
          onClick={(event) => {
            event.stopPropagation()
            pointerDownRef.current = false
            clearTimers()
            if (open && !pinnedRef.current) {
              event.preventDefault()
              pinnedRef.current = true
              setOpen(true)
            }
          }}
          className={cn(
            "pipiu-info-trigger relative inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full align-middle text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:text-foreground data-[state=open]:text-foreground motion-reduce:transition-none",
            className,
          )}
        >
          <Info className="size-[15px]" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        side={side}
        align={align}
        sideOffset={8}
        collisionPadding={12}
        avoidCollisions
        onOpenAutoFocus={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => event.preventDefault()}
        onPointerEnter={(event) => {
          if (event.pointerType !== "mouse") return
          clearTimers()
        }}
        onPointerLeave={(event) => {
          if (event.pointerType !== "mouse" || pinnedRef.current) return
          clearTimers()
          closeTimerRef.current = window.setTimeout(() => {
            closeTimerRef.current = undefined
            setOpen(false)
          }, 120)
        }}
        onClick={(event) => event.stopPropagation()}
        className={cn(
          tooltipSurfaceClass,
          "w-fit max-w-[min(300px,calc(100vw-24px))] rounded-xl border-0 bg-black px-4 py-2.5 text-white select-text",
          contentClassName,
        )}
      >
        {content}
      </PopoverContent>
    </Popover>
  )
}
