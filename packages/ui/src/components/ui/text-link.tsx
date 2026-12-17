import type { ComponentProps } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react"
import { Slot } from "radix-ui"
import { cn } from "../../lib/utils"

const textLinkVariants = cva(
  "group inline-flex w-fit items-center gap-1.5 text-base leading-6 font-medium tracking-normal transition-colors duration-150 motion-reduce:transition-none",
  {
    variants: {
      variant: {
        default:
          "text-foreground underline decoration-black/20 underline-offset-4 hover:decoration-foreground",
        muted:
          "text-muted-foreground underline decoration-black/15 underline-offset-4 hover:text-foreground hover:decoration-foreground",
        plain: "text-muted-foreground no-underline hover:text-foreground",
      },
      size: {
        inline: "",
        sm: "min-h-8",
        md: "min-h-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "inline",
    },
  },
)

function LinkArrow({
  direction = "right",
  tone = "inherit",
  className,
}: {
  direction?: "right" | "up-right" | "left"
  tone?: "inherit" | "muted" | "on-primary"
  className?: string
}) {
  const toneClass =
    tone === "on-primary"
      ? "text-primary-foreground/80 group-hover:text-primary-foreground"
      : tone === "muted"
        ? "text-muted-foreground group-hover:text-foreground"
        : "opacity-75 group-hover:opacity-100"

  if (direction === "up-right") {
    return (
      <ArrowUpRight
        aria-hidden="true"
        className={cn(
          "size-3.5 shrink-0 transition-[color,transform,opacity] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none",
          toneClass,
          className,
        )}
      />
    )
  }

  if (direction === "left") {
    return (
      <ArrowLeft
        aria-hidden="true"
        className={cn(
          "size-3.5 shrink-0 transition-[color,transform,opacity] duration-150 group-hover:-translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none",
          toneClass,
          className,
        )}
      />
    )
  }

  return (
    <ArrowRight
      aria-hidden="true"
      className={cn(
        "size-3.5 shrink-0 transition-[color,transform,opacity] duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none",
        toneClass,
        className,
      )}
    />
  )
}

type TextLinkProps = ComponentProps<"a"> &
  VariantProps<typeof textLinkVariants> & {
    asChild?: boolean
  }

function TextLink({
  className,
  variant = "default",
  size = "inline",
  asChild = false,
  ...props
}: TextLinkProps) {
  const Comp = asChild ? Slot.Root : "a"

  return (
    <Comp
      data-slot="text-link"
      data-variant={variant}
      className={cn(textLinkVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { LinkArrow, TextLink, textLinkVariants, type TextLinkProps }
