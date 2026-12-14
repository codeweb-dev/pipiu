import type { ComponentProps } from "react"

export const actionClass = (variant = "ghost", className = "") =>
  `action ${variant} ${className}`.trim()

export function Button({
  variant,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & { variant?: "ghost" | "primary" | "secondary" | "outline" }) {
  return <button type={type} className={actionClass(variant, className)} {...props} />
}

export function IconButton(props: ComponentProps<"button"> & { "aria-label": string }) {
  return <Button {...props} className={`icon ${props.className ?? ""}`} />
}

export function CodeBlock({ label, text }: { label: string; text: string }) {
  return (
    <pre tabIndex={0} aria-label={label}>
      <code>{text}</code>
    </pre>
  )
}
