import type { ComponentProps } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import { cn } from "../../lib/utils"

const buttonVariants = cva(
  "inline-flex max-w-full shrink-0 cursor-pointer items-center justify-center text-center text-base leading-6 font-medium tracking-normal transition-[color,background-color,border-color,box-shadow,transform] duration-150 ease-[var(--motion-ease-out)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[0_1px_2px_rgba(0,0,0,0.08)] hover:bg-primary/90",
        secondary:
          "border border-black/[0.06] bg-[#F3F3F3] text-foreground shadow-none hover:border-black/[0.1] hover:bg-[#EAEAEA]",
        outline:
          "border border-black/[0.09] bg-background text-foreground shadow-[0_1px_1px_rgba(0,0,0,0.02)] hover:border-black/[0.16] hover:bg-[#F3F3F3]",
        subtle:
          "border border-black/[0.08] bg-[#FAFAFA] text-foreground shadow-none hover:border-black/[0.15] hover:bg-[#F3F3F3]",
        ghost: "text-muted-foreground hover:bg-[#EFEFEF] hover:text-foreground",
        link: "text-foreground underline decoration-black/20 underline-offset-4 hover:decoration-foreground active:scale-100",
      },
      size: {
        xs: "min-h-7 gap-1.5 px-2.5 py-0.5",
        sm: "min-h-9 gap-1.5 px-3.5 py-1.5",
        md: "min-h-10 gap-2 px-4 py-2",
        lg: "min-h-11 gap-2 px-5 py-2.5",
        default: "min-h-10 gap-2 px-4 py-2",
        "icon-2xs": "size-6 min-h-0 p-0",
        "icon-xs": "size-7 min-h-0 p-0",
        "icon-sm": "size-8 min-h-0 p-0",
        "icon-md": "size-9 min-h-0 p-0",
        "icon-lg": "size-10 min-h-0 p-0",
        icon: "size-9 min-h-0 p-0",
      },
      shape: {
        pill: "rounded-full",
        rounded: "rounded-xl",
        square: "rounded-lg",
        compact: "rounded-md",
        none: "rounded-none",
      },
      fullWidth: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
      shape: "pill",
      fullWidth: false,
    },
  },
)

type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }

function Button({
  className,
  variant = "default",
  size = "md",
  shape = "pill",
  fullWidth = false,
  asChild = false,
  type = "button",
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-shape={shape}
      type={asChild ? undefined : type}
      className={cn(buttonVariants({ variant, size, shape, fullWidth, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants, type ButtonProps }
