"use client"

import { useEffect, useState, type ReactNode } from "react"
import { Check, Copy } from "lucide-react"
import { cn } from "../lib/utils"
import { Button, CodeBlock, IconButton } from "./actions"
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip"

export function CodeCopy({
  text,
  label = "Copy code",
  iconOnly = false,
  children,
}: {
  text: string
  label?: string
  iconOnly?: boolean
  children?: ReactNode
}) {
  const [status, setStatus] = useState<"ready" | "copying" | "copied" | "manual">("ready")

  useEffect(() => {
    if (status !== "copied") return
    const timer = window.setTimeout(() => setStatus("ready"), 1800)
    return () => window.clearTimeout(timer)
  }, [status])

  async function copy() {
    if (status === "copying") return
    setStatus("copying")
    try {
      await navigator.clipboard.writeText(text)
      setStatus("copied")
    } catch {
      setStatus("manual")
    }
  }

  const icon =
    status === "copied" ? (
      <Check className="copied-icon size-4" aria-hidden="true" />
    ) : (
      <Copy className="size-4" aria-hidden="true" />
    )

  const button = iconOnly ? (
    <Tooltip>
      <TooltipTrigger asChild>
        <IconButton
          size="icon-sm"
          variant="ghost"
          aria-label={label}
          data-copied={status === "copied" || undefined}
          className={cn(
            "text-muted-foreground hover:text-foreground",
            status === "copied" && "bg-accent text-accent-foreground",
          )}
          onClick={copy}
          aria-busy={status === "copying"}
        >
          {icon}
        </IconButton>
      </TooltipTrigger>
      <TooltipContent>{status === "copied" ? "Copied" : label}</TooltipContent>
    </Tooltip>
  ) : (
    <Button
      variant="outline"
      size="sm"
      data-copied={status === "copied" || undefined}
      className={cn(status === "copied" && "bg-accent text-accent-foreground")}
      onClick={copy}
      aria-busy={status === "copying"}
    >
      {icon}
      <span>{status === "copied" ? "Copied" : label}</span>
    </Button>
  )

  return (
    <>
      {children ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {children}
          {button}
        </div>
      ) : (
        button
      )}
      <div
        className={status === "ready" || (iconOnly && status !== "manual") ? "sr-only" : "result"}
        role="status"
      >
        {status === "copying" && "Copying…"}
        {status === "copied" && "Copied to clipboard."}
        {status === "manual" && "Clipboard unavailable. Select and copy this code."}
      </div>
      {status === "manual" && <CodeBlock label="Code for manual copy" text={text} />}
    </>
  )
}

export function CodeFrame({
  header,
  children,
  footer,
  className,
}: {
  header: ReactNode
  children: ReactNode
  footer?: ReactNode
  className?: string
}) {
  return (
    <div
      data-slot="code-frame"
      className={cn(
        "grid min-w-0 grid-cols-[minmax(0,1fr)] overflow-hidden rounded-xl border border-border bg-muted/40 shadow-xs",
        footer ? "grid-rows-[auto_1fr_auto]" : "grid-rows-[auto_1fr]",
        className,
      )}
    >
      <div className="border-b border-border bg-background px-4 py-2.5">{header}</div>
      <div className="min-w-0 [&_pre]:rounded-none [&_pre]:border-0 [&_pre]:bg-transparent">
        {children}
      </div>
      {footer && <div className="border-t border-border bg-background px-4 py-2">{footer}</div>}
    </div>
  )
}
