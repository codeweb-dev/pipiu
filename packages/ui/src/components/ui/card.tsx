import type { ComponentProps } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../../lib/utils"

const cardVariants = cva("flex flex-col text-card-foreground", {
  variants: {
    variant: {
      default: "border border-black/[0.06] bg-background",
      muted: "border border-black/[0.06] bg-[#F7F7F7]",
      subtle: "border border-black/[0.08] bg-[#FAFAFA]",
      elevated: "border border-black/[0.1] bg-background shadow-[0_1px_2px_rgba(0,0,0,0.03)]",
    },
    padding: {
      none: "gap-0 p-0",
      sm: "gap-3 p-4",
      md: "gap-4 p-4 sm:p-5",
      lg: "gap-5 p-5 sm:p-6",
    },
    radius: {
      xl: "rounded-xl",
      "2xl": "rounded-2xl",
    },
  },
  defaultVariants: {
    variant: "default",
    padding: "md",
    radius: "2xl",
  },
})

type CardProps = ComponentProps<"div"> & VariantProps<typeof cardVariants>

function Card({
  className,
  variant = "default",
  padding = "md",
  radius = "2xl",
  ...props
}: CardProps) {
  return (
    <div
      data-slot="card"
      data-variant={variant}
      className={cn(cardVariants({ variant, padding, radius, className }))}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn("flex items-start justify-between gap-3", className)}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn("text-base leading-6 font-semibold tracking-normal text-foreground", className)}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn(
        "text-base leading-6 font-medium tracking-normal text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-action" className={cn("shrink-0", className)} {...props} />
}

function CardContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("min-w-0", className)} {...props} />
}

function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center justify-between gap-2 border-t border-black/[0.06] pt-3",
        className,
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  cardVariants,
  type CardProps,
}
