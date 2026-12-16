import type { ComponentProps } from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "../../lib/utils"

function NativeSelect({
  className,
  wrapperClassName,
  ...props
}: ComponentProps<"select"> & { wrapperClassName?: string }) {
  return (
    <div
      data-slot="native-select-wrapper"
      className={cn("relative inline-flex w-fit min-w-0 max-w-full items-center", wrapperClassName)}
    >
      <select
        data-slot="native-select"
        className={cn(
          "h-10 w-full min-w-0 cursor-pointer appearance-none rounded-md border border-input bg-transparent px-3 py-2 pr-9 text-base leading-6 font-medium tracking-normal text-foreground shadow-xs transition-[color,box-shadow] hover:border-neutral-300 disabled:pointer-events-none disabled:opacity-50",
          className,
        )}
        {...props}
      />
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3 size-4 opacity-50"
      />
    </div>
  )
}

function NativeSelectOption(props: ComponentProps<"option">) {
  return <option data-slot="native-select-option" {...props} />
}

export { NativeSelect, NativeSelectOption }
