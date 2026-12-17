import type { ComponentProps } from "react"
import { Button, type ButtonProps } from "./ui/button"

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
