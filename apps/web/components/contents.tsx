"use client"

import { useRef, type ReactNode } from "react"

export function Contents({ children }: { children: ReactNode }) {
  const disclosure = useRef<HTMLDetailsElement>(null)
  return (
    <div
      className="contents-shell"
      onKeyDown={(event) => {
        if (event.key === "Escape" && disclosure.current?.open) {
          disclosure.current.open = false
          disclosure.current.querySelector("summary")?.focus()
        }
      }}
      onClick={(event) => {
        if (event.target instanceof HTMLAnchorElement && disclosure.current?.open) {
          disclosure.current.open = false
        }
      }}
    >
      <details className="contents" ref={disclosure}>
        <summary aria-controls="topics">On this page</summary>
      </details>
      <nav aria-label="Documentation" id="topics">
        {children}
      </nav>
    </div>
  )
}
