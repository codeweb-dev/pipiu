"use client"

import type { ComponentProps, ReactNode } from "react"
import { Dialog as DialogPrimitive } from "radix-ui"
import { Search, X } from "lucide-react"
import { cn } from "../../lib/utils"

function CommandDialog({
  open,
  onOpenChange,
  title = "Command menu",
  description = "Search documentation pages and sections",
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  description?: string
  children: ReactNode
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          data-slot="command-overlay"
          className="pipiu-dialog-overlay fixed inset-0 z-50 bg-black/25 backdrop-blur-[2px]"
        />
        <DialogPrimitive.Content
          data-slot="command-dialog"
          className="pipiu-dialog-content fixed inset-x-0 top-[14vh] z-50 mx-auto w-[min(560px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-black/[0.08] bg-background text-foreground shadow-[0_20px_48px_rgba(0,0,0,0.14),0_2px_8px_rgba(0,0,0,0.06)] outline-none"
        >
          <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            {description}
          </DialogPrimitive.Description>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

function Command({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="command"
      className={cn(
        "flex w-full flex-col overflow-hidden bg-background text-foreground",
        className,
      )}
      {...props}
    />
  )
}

function CommandInput({
  className,
  onClear,
  value,
  ...props
}: Omit<ComponentProps<"input">, "type"> & {
  onClear?: () => void
}) {
  const hasValue = typeof value === "string" ? value.length > 0 : Boolean(value)

  return (
    <div
      data-slot="command-input-wrapper"
      className="flex items-center gap-2.5 border-b border-black/[0.08] px-4 py-3"
    >
      <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <input
        data-slot="command-input"
        type="text"
        value={value}
        className={cn(
          "min-w-0 flex-1 bg-transparent text-base leading-6 font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none",
          className,
        )}
        {...props}
      />
      {hasValue && onClear ? (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-[#F3F3F3] hover:text-foreground"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      ) : (
        <kbd
          aria-hidden="true"
          className="hidden shrink-0 rounded-md border border-black/[0.08] bg-[#FAFAFA] px-1.5 py-0.5 font-code text-[11px] leading-4 text-muted-foreground sm:inline-block"
        >
          ESC
        </kbd>
      )}
    </div>
  )
}

function CommandList({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="command-list"
      className={cn("max-h-[min(60vh,420px)] overflow-y-auto overscroll-contain p-2", className)}
      {...props}
    />
  )
}

function CommandEmpty({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="command-empty"
      className={cn("px-3 py-8 text-center text-muted-foreground", className)}
      {...props}
    />
  )
}

function CommandGroup({
  heading,
  className,
  children,
  ...props
}: ComponentProps<"div"> & { heading?: string }) {
  return (
    <div
      data-slot="command-group"
      className={cn("grid gap-0.5 py-1.5 first:pt-0.5", className)}
      {...props}
    >
      {heading && (
        <div className="px-2.5 pb-1 text-[13px] leading-5 font-semibold text-muted-foreground">
          {heading}
        </div>
      )}
      {children}
    </div>
  )
}

function CommandItem({
  selected = false,
  className,
  ...props
}: ComponentProps<"button"> & { selected?: boolean }) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={selected}
      data-slot="command-item"
      data-selected={selected || undefined}
      className={cn(
        "flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-base leading-6 font-medium transition-colors duration-100 focus-visible:outline-none",
        selected
          ? "bg-[#F3F3F3] text-foreground"
          : "text-secondary-text hover:bg-[#FAFAFA] hover:text-foreground",
        className,
      )}
      {...props}
    />
  )
}

function CommandShortcut({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="command-shortcut"
      className={cn(
        "ml-auto shrink-0 rounded-md border border-black/[0.08] bg-[#FAFAFA] px-1.5 py-0.5 font-code text-[11px] leading-4 text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

function CommandFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="command-footer"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] bg-[#FAFAFA] px-4 py-2.5 text-[13px] leading-5 text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

export {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
}
