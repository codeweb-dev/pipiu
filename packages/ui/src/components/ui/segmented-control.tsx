import type { ComponentProps } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../../lib/utils"

const segmentedControlVariants = cva(
  "inline-flex max-w-full flex-wrap items-center rounded-full border",
  {
    variants: {
      variant: {
        subtle: "border-black/[0.07] bg-[#FAFAFA]",
        surface: "border-black/[0.08] bg-background shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        muted: "border-transparent bg-[#F3F3F3]",
      },
      size: {
        sm: "p-0.5",
        md: "gap-0.5 p-1",
      },
    },
    defaultVariants: {
      variant: "subtle",
      size: "sm",
    },
  },
)

const segmentedItemVariants = cva(
  "inline-flex cursor-pointer items-center justify-center rounded-full text-base leading-6 font-medium tracking-normal whitespace-nowrap transition-[color,background-color,box-shadow,transform] duration-150 ease-[var(--motion-ease-out)] select-none active:scale-[0.96] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        elevated:
          "text-muted-foreground hover:text-foreground data-[active=true]:bg-background data-[active=true]:font-semibold data-[active=true]:text-foreground data-[active=true]:shadow-[0_1px_2px_rgba(0,0,0,0.06)]",
        solid:
          "text-muted-foreground hover:text-foreground data-[active=true]:bg-foreground data-[active=true]:text-background",
        soft: "text-muted-foreground hover:text-foreground data-[active=true]:bg-[#F3F3F3] data-[active=true]:font-semibold data-[active=true]:text-foreground",
      },
      size: {
        sm: "min-h-8 gap-1.5 px-3",
        md: "min-h-9 gap-1.5 px-3.5",
      },
    },
    defaultVariants: {
      variant: "elevated",
      size: "sm",
    },
  },
)

type SegmentedControlProps = ComponentProps<"div"> & VariantProps<typeof segmentedControlVariants>

function SegmentedControl({
  className,
  variant = "subtle",
  size = "sm",
  role = "group",
  ...props
}: SegmentedControlProps) {
  return (
    <div
      data-slot="segmented-control"
      role={role}
      className={cn(segmentedControlVariants({ variant, size, className }))}
      {...props}
    />
  )
}

type SegmentedControlItemProps = ComponentProps<"button"> &
  VariantProps<typeof segmentedItemVariants> & {
    active?: boolean
  }

function SegmentedControlItem({
  className,
  variant = "elevated",
  size = "sm",
  active = false,
  type = "button",
  ...props
}: SegmentedControlItemProps) {
  const hasCurrent = props["aria-current"] !== undefined

  return (
    <button
      data-slot="segmented-control-item"
      data-active={active ? "true" : undefined}
      type={type}
      aria-pressed={hasCurrent ? props["aria-pressed"] : active}
      className={cn(segmentedItemVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export {
  SegmentedControl,
  SegmentedControlItem,
  segmentedControlVariants,
  segmentedItemVariants,
  type SegmentedControlItemProps,
  type SegmentedControlProps,
}
