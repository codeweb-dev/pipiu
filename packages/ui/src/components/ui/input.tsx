import type { ComponentProps } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../../lib/utils"

const inputVariants = cva(
  "flex w-full min-w-0 border text-base leading-6 font-medium tracking-normal text-foreground shadow-none transition-[color,background-color,border-color,box-shadow] duration-150 placeholder:text-muted-foreground hover:border-black/[0.16] focus-visible:border-black/[0.25] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
  {
    variants: {
      size: {
        sm: "h-9 px-3 py-1.5",
        md: "h-10 px-3.5 py-2",
        lg: "h-11 px-4 py-2.5",
      },
      shape: {
        rounded: "rounded-xl",
        pill: "rounded-full px-4",
      },
      surface: {
        default: "border-black/[0.08] bg-background",
        subtle: "border-black/[0.1] bg-[#FAFAFA] focus-visible:bg-background",
      },
    },
    defaultVariants: {
      size: "md",
      shape: "rounded",
      surface: "default",
    },
  },
)

type InputProps = Omit<ComponentProps<"input">, "size"> & VariantProps<typeof inputVariants>

function Input({
  className,
  type,
  size = "md",
  shape = "rounded",
  surface = "default",
  ...props
}: InputProps) {
  return (
    <input
      type={type}
      data-slot="input"
      data-size={size}
      className={cn(inputVariants({ size, shape, surface, className }))}
      {...props}
    />
  )
}

export { Input, inputVariants, type InputProps }
