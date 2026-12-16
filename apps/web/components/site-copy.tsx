"use client"

import type { ComponentProps } from "react"
import { CodeCopy } from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"

export function SiteCopy({
  iconOnly,
  ...props
}: Omit<ComponentProps<typeof CodeCopy>, "onCopySuccess" | "onCopyError" | "onPointerEnter">) {
  const { playUi, onIconHover } = useUiSound()
  return (
    <CodeCopy
      iconOnly={iconOnly}
      onCopySuccess={(button) => playUi("success", button)}
      onCopyError={(button) => playUi("error", button)}
      onPointerEnter={iconOnly ? onIconHover : undefined}
      {...props}
    />
  )
}
