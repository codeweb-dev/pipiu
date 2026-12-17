import type { ComponentProps } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import { cn } from "../../lib/utils"

const surfaceVariants = cva("min-w-0", {
  variants: {
    variant: {
      default: "border border-black/[0.06] bg-background text-foreground",
      muted: "border border-black/[0.06] bg-[#F7F7F7] text-foreground",
      subtle: "border border-black/[0.08] bg-[#FAFAFA] text-foreground",
      elevated:
        "border border-black/[0.1] bg-background text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03)]",
      dashed: "border border-dashed border-black/[0.14] bg-background/80 text-foreground",
    },
    padding: {
      none: "",
      xs: "px-3.5 py-2.5",
      sm: "p-3 sm:p-3.5",
      md: "p-4 sm:p-5",
      lg: "p-5 sm:p-6",
      bar: "px-4 py-3",
    },
    radius: {
      lg: "rounded-lg",
      xl: "rounded-xl",
      "2xl": "rounded-2xl",
    },
    divided: {
      true: "divide-y divide-black/[0.06]",
      false: "",
    },
  },
  defaultVariants: {
    variant: "default",
    padding: "md",
    radius: "2xl",
    divided: false,
  },
})

type SurfaceProps = ComponentProps<"div"> &
  VariantProps<typeof surfaceVariants> & {
    asChild?: boolean
  }

function Surface({
  className,
  variant = "default",
  padding = "md",
  radius = "2xl",
  divided = false,
  asChild = false,
  ...props
}: SurfaceProps) {
  const Comp = asChild ? Slot.Root : "div"

  return (
    <Comp
      data-slot="surface"
      data-variant={variant}
      className={cn(surfaceVariants({ variant, padding, radius, divided, className }))}
      {...props}
    />
  )
}

export { Surface, surfaceVariants, type SurfaceProps }
