"use client"

import { useRef, useState, type ReactNode } from "react"
import { Button, ChevronRight } from "@pipiu/ui"

export function Contents({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)

  return (
    <div
      className="contents-shell"
      data-open={open || undefined}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false)
          triggerRef.current?.focus()
        }
      }}
      onClick={(event) => {
        if (event.target instanceof HTMLAnchorElement && open) {
          setOpen(false)
        }
      }}
    >
      <Button
        ref={triggerRef}
        variant="outline"
        size="sm"
        className="contents-trigger w-fit gap-1.5"
        aria-expanded={open}
        aria-controls="topics"
        onClick={() => setOpen((prev) => !prev)}
      >
        <ChevronRight
          className={`size-4 text-muted-foreground transition-transform duration-150 motion-reduce:transition-none ${open ? "rotate-90" : ""}`}
          aria-hidden="true"
        />
        On this page
      </Button>
      <nav aria-label="Documentation" id="topics">
        {children}
      </nav>
    </div>
  )
}
