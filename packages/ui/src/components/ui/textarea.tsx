import type { ComponentProps } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../../lib/utils"

const textareaVariants = cva(
  "block w-full min-w-0 resize-y rounded-xl border bg-[#FAFAFA] text-base leading-6 font-medium tracking-normal text-foreground placeholder:text-muted-foreground transition-[border-color,background-color] duration-150 hover:border-black/[0.18] focus:border-foreground focus:bg-background disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
  {
    variants: {
      size: {
        sm: "min-h-[88px] px-3 py-2",
        md: "min-h-[112px] px-3.5 py-3",
        lg: "min-h-[144px] px-4 py-3.5",
      },
      invalid: {
        true: "border-foreground",
        false: "border-black/[0.1]",
      },
    },
    defaultVariants: {
      size: "md",
      invalid: false,
    },
  },
)

type TextareaProps = ComponentProps<"textarea"> & VariantProps<typeof textareaVariants>

function Textarea({ className, size = "md", invalid = false, ...props }: TextareaProps) {
  return (
    <textarea
      data-slot="textarea"
      data-size={size}
      aria-invalid={invalid || props["aria-invalid"] || undefined}
      className={cn(textareaVariants({ size, invalid, className }))}
      {...props}
    />
  )
}

export { Textarea, textareaVariants, type TextareaProps }
