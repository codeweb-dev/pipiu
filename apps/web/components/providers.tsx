"use client"

import type { ReactNode } from "react"
import { PipiuProvider } from "@pipiu/react"
import { TooltipProvider } from "@pipiu/ui"
import { WEBSITE_DEFAULT_VOLUME } from "../lib/spatial"

export function Providers({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider delayDuration={300}>
      <PipiuProvider defaults={{ volume: WEBSITE_DEFAULT_VOLUME }}>{children}</PipiuProvider>
    </TooltipProvider>
  )
}
