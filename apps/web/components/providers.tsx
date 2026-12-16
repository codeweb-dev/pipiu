"use client"

import type { ReactNode } from "react"
import { PipiuProvider } from "@pipiu/react"
import { MotionConfig, TooltipProvider } from "@pipiu/ui"

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider delayDuration={300}>
        <PipiuProvider>{children}</PipiuProvider>
      </TooltipProvider>
    </MotionConfig>
  )
}
