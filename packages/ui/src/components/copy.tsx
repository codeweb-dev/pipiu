"use client"

import { useEffect, useRef, useState, type PointerEventHandler, type ReactNode } from "react"
import { Check, Copy } from "lucide-react"
import { cn } from "../lib/utils"
import { IconButton } from "./actions"
import { Button, type ButtonProps } from "./ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip"

export function CodeCopy({
  text,
  label = "Copy code",
  iconOnly = false,
  size = "sm",
  variant = "outline",
  onCopySuccess,
  onCopyError,
  onPointerEnter,
  children,
}: {
  text: string
  label?: string
  iconOnly?: boolean
  size?: "xs" | "sm" | "md"
  variant?: Extract<
    NonNullable<ButtonProps["variant"]>,
    "outline" | "subtle" | "secondary" | "ghost"
  >
  onCopySuccess?: (button: HTMLButtonElement | null) => void
  onCopyError?: (button: HTMLButtonElement | null) => void
  onPointerEnter?: PointerEventHandler<HTMLButtonElement>
  children?: ReactNode
}) {
  const [status, setStatus] = useState<"ready" | "copying" | "copied" | "manual">("ready")
  const buttonRef = useRef<HTMLButtonElement>(null)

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
      onCopySuccess?.(buttonRef.current)
    } catch {
      setStatus("manual")
      onCopyError?.(buttonRef.current)
    }
  }

  const icon =
    status === "copied" ? (
      <Check className="copied-icon size-4" aria-hidden="true" />
    ) : (
      <Copy
        className="size-4 transition-transform duration-150 group-hover/copy:scale-105 motion-reduce:transition-none motion-reduce:group-hover/copy:scale-100"
        aria-hidden="true"
      />
    )

  const button = iconOnly ? (
    <Tooltip>
      <TooltipTrigger asChild>
        <IconButton
          ref={buttonRef}
          size="sm"
          variant="ghost"
          aria-label={label}
          data-copied={status === "copied" || undefined}
          className={cn(
            "group/copy text-muted-foreground hover:text-foreground",
            status === "copied" && "bg-[#EFEFEF] text-foreground",
          )}
          onClick={copy}
          onPointerEnter={onPointerEnter}
          aria-busy={status === "copying"}
        >
          {icon}
        </IconButton>
      </TooltipTrigger>
      <TooltipContent>{status === "copied" ? "Copied" : label}</TooltipContent>
    </Tooltip>
  ) : (
    <Button
      ref={buttonRef}
      variant={variant}
      size={size}
      data-copied={status === "copied" || undefined}
      className={cn("group/copy", status === "copied" && "bg-[#EFEFEF] text-foreground")}
      onClick={copy}
      onPointerEnter={onPointerEnter}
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
      <div className={status === "manual" ? "result" : "sr-only"} role="status">
        {status === "copying" && "Copying…"}
        {status === "copied" && "Copied to clipboard."}
        {status === "manual" && "Clipboard unavailable. Select and copy this code."}
      </div>
      {status === "manual" && (
        <pre
          tabIndex={0}
          aria-label="Code for manual copy"
          className="m-0 rounded-xl border border-black/[0.06] bg-[#FAFAFA] p-4 font-code text-code text-foreground"
        >
          <code className="border-0 bg-transparent p-0">{text}</code>
        </pre>
      )}
    </>
  )
}

export function CodeFrame({
  header,
  children,
  footer,
  className,
  headerClassName,
}: {
  header: ReactNode
  children: ReactNode
  footer?: ReactNode
  className?: string
  headerClassName?: string
}) {
  return (
    <div
      data-slot="code-frame"
      className={cn(
        "grid min-w-0 grid-cols-[minmax(0,1fr)] overflow-hidden rounded-2xl border border-black/[0.07] bg-[#FAFAFA] shadow-none",
        footer ? "grid-rows-[auto_1fr_auto]" : "grid-rows-[auto_1fr]",
        className,
      )}
    >
      <div
        className={cn("border-b border-black/[0.06] bg-background px-4 py-2.5", headerClassName)}
      >
        {header}
      </div>
      <div className="min-w-0 [&_pre]:rounded-none [&_pre]:border-0 [&_pre]:bg-transparent">
        {children}
      </div>
      {footer && (
        <div className="border-t border-black/[0.06] bg-background px-4 py-2">{footer}</div>
      )}
    </div>
  )
}
