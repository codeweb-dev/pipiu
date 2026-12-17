import type { ComponentProps } from "react"
import { cn } from "../lib/utils"
import { Button, buttonVariants, type ButtonProps } from "./ui/button"

export { Button, buttonVariants, type ButtonProps }

export function actionClass(
  variant: NonNullable<ButtonProps["variant"]> = "ghost",
  className = "",
  size: ButtonProps["size"] = "md",
  shape: ButtonProps["shape"] = "pill",
) {
  return cn(buttonVariants({ variant, size, shape }), className)
}

type IconButtonSize =
  | "2xs"
  | "xs"
  | "sm"
  | "md"
  | "lg"
  | "icon-2xs"
  | "icon-xs"
  | "icon-sm"
  | "icon-md"
  | "icon-lg"
  | "icon"

const iconSizeMap: Record<IconButtonSize, NonNullable<ButtonProps["size"]>> = {
  "2xs": "icon-2xs",
  xs: "icon-xs",
  sm: "icon-sm",
  md: "icon-md",
  lg: "icon-lg",
  "icon-2xs": "icon-2xs",
  "icon-xs": "icon-xs",
  "icon-sm": "icon-sm",
  "icon-md": "icon-md",
  "icon-lg": "icon-lg",
  icon: "icon-md",
}

export type IconButtonProps = Omit<ComponentProps<typeof Button>, "size"> & {
  "aria-label": string
  size?: IconButtonSize
}

export function IconButton({
  className,
  size = "md",
  variant = "ghost",
  shape = "pill",
  ...props
}: IconButtonProps) {
  return (
    <Button
      variant={variant}
      size={iconSizeMap[size]}
      shape={shape}
      className={className}
      {...props}
    />
  )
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
        "m-0 rounded-xl border border-black/[0.06] bg-[#FAFAFA] p-4 font-code text-code text-foreground",
        className,
      )}
    >
      <code className="border-0 bg-transparent p-0">{text}</code>
    </pre>
  )
}
