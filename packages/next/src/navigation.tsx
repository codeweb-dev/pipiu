"use client"

import { usePathname } from "next/navigation"
import { PipiuNextProvider, type PipiuNextProviderProps } from "./index"

export type PipiuAppProviderProps = Omit<PipiuNextProviderProps, "pathname">

export function PipiuAppProvider({ children, ...props }: PipiuAppProviderProps) {
  const pathname = usePathname()
  return (
    <PipiuNextProvider pathname={pathname} {...props}>
      {children}
    </PipiuNextProvider>
  )
}
