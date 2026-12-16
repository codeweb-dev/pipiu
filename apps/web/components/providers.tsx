"use client"

import type { ReactNode } from "react"
import { PipiuProvider } from "@pipiu/react"
import { TooltipProvider } from "@pipiu/ui"

export function Providers({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider delayDuration={300}>
      <PipiuProvider>{children}</PipiuProvider>
    </TooltipProvider>
  )
}
