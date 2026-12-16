import type { ComponentProps } from "react"
import { cn } from "../lib/utils"
import { Button, buttonVariants } from "./ui/button"

export { Button, buttonVariants }

export function actionClass(
  variant: "default" | "secondary" | "outline" | "ghost" | "link" = "ghost",
  className = "",
) {
  return cn(buttonVariants({ variant }), className)
}

export function IconButton({
  className,
  size = "icon",
  variant = "ghost",
  ...props
}: ComponentProps<typeof Button> & { "aria-label": string }) {
  return <Button variant={variant} size={size} className={className} {...props} />
}

export function CodeBlock({
  label,
  text,
  className,
}: {
  label: string
  text: string
  className?: string
}) {
  return (
    <pre
      tabIndex={0}
      aria-label={label}
      className={cn(
        "m-0 rounded-md border border-border bg-muted/40 p-4 font-mono text-[13px] leading-[21px] tracking-[-0.006em] text-foreground",
        className,
      )}
    >
      <code className="border-0 bg-transparent p-0">{text}</code>
    </pre>
  )
}
