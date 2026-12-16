import type { ComponentProps } from "react"
import { cn } from "../../lib/utils"

function Input({ className, type, ...props }: ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-10 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-2 text-base leading-6 font-medium tracking-normal shadow-xs transition-[color,box-shadow] placeholder:text-muted-foreground hover:border-neutral-300 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  )
}

export { Input }
