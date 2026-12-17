import type { ComponentProps } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import { cn } from "../../lib/utils"

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1.5 border text-base leading-6 font-medium tracking-normal whitespace-nowrap tabular-nums transition-[color,border-color,background-color,box-shadow] [&>svg]:pointer-events-none [&>svg]:size-3.5",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-[#EFEFEF] text-muted-foreground",
        outline: "border-black/[0.08] bg-background text-foreground",
        subtle: "border-black/[0.07] bg-[#FAFAFA] text-muted-foreground",
        dashed: "border-dashed border-black/[0.12] bg-background/70 text-muted-foreground",
      },
      size: {
        sm: "px-2 py-0",
        md: "px-2.5 py-0.5",
        lg: "px-3 py-1",
      },
      shape: {
        pill: "rounded-full",
        rounded: "rounded-md",
      },
      mono: {
        true: "font-code text-code",
        false: "",
      },
    },
    defaultVariants: {
      variant: "subtle",
      size: "md",
      shape: "pill",
      mono: false,
    },
  },
)

type BadgeProps = ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    asChild?: boolean
  }

function Badge({
  className,
  variant = "subtle",
  size = "md",
  shape = "pill",
  mono = false,
  asChild = false,
  ...props
}: BadgeProps) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      data-size={size}
      className={cn(badgeVariants({ variant, size, shape, mono }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants, type BadgeProps }
