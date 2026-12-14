"use client"

import { useState } from "react"
import { Copy } from "lucide-react"
import { Button, CodeBlock, IconButton } from "./actions"

export function CodeCopy({
  text,
  label = "Copy code",
  iconOnly = false,
  children,
}: {
  text: string
  label?: string
  iconOnly?: boolean
  children?: React.ReactNode
}) {
  const [status, setStatus] = useState<"ready" | "copying" | "copied" | "manual">("ready")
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

  return (
    <>
      <div className={children ? "between" : undefined}>
        {children}
        {iconOnly ? (
          <IconButton
            aria-label={label}
            title={label}
            onClick={copy}
            aria-busy={status === "copying"}
          >
            <Copy aria-hidden="true" />
          </IconButton>
        ) : (
          <Button variant="secondary" onClick={copy} aria-busy={status === "copying"}>
            <Copy aria-hidden="true" />
            {label}
          </Button>
        )}
      </div>
      <div className={status === "ready" ? "sr-only" : "result"} role="status">
        {status === "copying" && "Copying…"}
        {status === "copied" && "Copied to clipboard."}
        {status === "manual" && "Clipboard unavailable. Select and copy this code."}
      </div>
      {status === "manual" && <CodeBlock label="Code for manual copy" text={text} />}
    </>
  )
}

export function CodePanel({
  title,
  text,
  label = "Copy code",
}: {
  title: string
  text: string
  label?: string
}) {
  return (
    <div className="panel">
      <CodeCopy key={text} text={text} label={label}>
        <strong>{title}</strong>
      </CodeCopy>
      <CodeBlock label={title} text={text} />
    </div>
  )
}
