"use client"

import type { ComponentProps } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Toggle as TogglePrimitive } from "radix-ui"
import { cn } from "../../lib/utils"

const toggleVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full text-base leading-6 font-medium tracking-normal whitespace-nowrap transition-[color,box-shadow,background-color,border-color,transform] duration-150 ease-[var(--motion-ease-out)] select-none active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground data-[state=on]:bg-primary data-[state=on]:text-primary-foreground",
        outline:
          "border border-black/[0.08] bg-background shadow-none hover:border-black/[0.14] hover:bg-muted/60 data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground",
        segment:
          "bg-transparent text-muted-foreground hover:text-foreground data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-sm",
      },
      size: {
        sm: "min-h-8 min-w-8 px-2.5 py-1",
        md: "min-h-9 min-w-9 px-3 py-1.5",
        lg: "min-h-10 min-w-10 px-4 py-2",
        default: "min-h-9 min-w-9 px-3 py-1.5",
        "icon-sm": "size-8 p-0",
        "icon-md": "size-9 p-0",
        "icon-lg": "size-10 p-0",
        icon: "size-8 p-0",
        "icon-round": "size-9 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  },
)

function Toggle({
  className,
  variant = "default",
  size = "md",
  ...props
}: ComponentProps<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      data-variant={variant}
      data-size={size}
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
