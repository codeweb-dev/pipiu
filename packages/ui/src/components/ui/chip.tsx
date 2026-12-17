import type { ComponentProps } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import { cn } from "../../lib/utils"

const chipVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border text-base leading-6 font-medium tracking-normal whitespace-nowrap no-underline transition-[color,background-color,border-color,box-shadow,transform] duration-150 ease-[var(--motion-ease-out)] select-none active:scale-[0.96] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border-black/[0.08] bg-background text-secondary-text hover:border-black/[0.16] hover:text-foreground data-[active=true]:border-foreground data-[active=true]:bg-foreground data-[active=true]:text-primary-foreground data-[active=true]:shadow-[0_1px_2px_rgba(0,0,0,0.12)] data-[active=true]:hover:border-foreground data-[active=true]:hover:text-primary-foreground",
        surface:
          "border-black/[0.07] bg-background text-muted-foreground hover:border-black/[0.15] hover:text-foreground data-[active=true]:border-black/[0.26] data-[active=true]:bg-background data-[active=true]:font-semibold data-[active=true]:text-foreground data-[active=true]:shadow-[0_1px_2px_rgba(0,0,0,0.05)]",
        subtle:
          "border-black/[0.08] bg-[#FAFAFA] text-foreground hover:border-black/[0.16] hover:bg-[#F3F3F3] data-[active=true]:border-foreground data-[active=true]:bg-foreground data-[active=true]:text-primary-foreground data-[active=true]:hover:border-foreground data-[active=true]:hover:bg-foreground",
        soft: "border-black/[0.06] bg-[#F5F5F5] text-secondary-text hover:border-black/[0.1] hover:bg-[#ECECEC] hover:text-foreground data-[active=true]:border-foreground data-[active=true]:bg-foreground data-[active=true]:text-primary-foreground",
      },
      size: {
        sm: "min-h-8 gap-1.5 px-3 py-0.5",
        md: "min-h-9 gap-1.5 px-3.5 py-1",
        lg: "min-h-10 gap-2 px-4 py-1.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  },
)

type ChipProps = ComponentProps<"button"> &
  VariantProps<typeof chipVariants> & {
    active?: boolean
    asChild?: boolean
  }

function Chip({
  className,
  variant = "default",
  size = "md",
  active,
  asChild = false,
  type = "button",
  ...props
}: ChipProps) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="chip"
      data-variant={variant}
      data-size={size}
      data-active={active ? "true" : undefined}
      type={asChild ? undefined : type}
      aria-pressed={!asChild && active !== undefined ? active : props["aria-pressed"]}
      className={cn(chipVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Chip, chipVariants, type ChipProps }
