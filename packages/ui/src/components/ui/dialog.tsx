"use client"

import type { ComponentProps } from "react"
import { X } from "lucide-react"
import { Dialog as DialogPrimitive } from "radix-ui"
import { cn } from "../../lib/utils"

function Dialog(props: ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger(props: ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal(props: ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose(props: ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({ className, ...props }: ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "pipiu-dialog-overlay fixed inset-0 z-50 bg-black/25 backdrop-blur-[2px]",
        className,
      )}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  side = "center",
  showCloseButton = true,
  closeLabel = "Close dialog",
  onCloseClick,
  ...props
}: ComponentProps<typeof DialogPrimitive.Content> & {
  side?: "center" | "right" | "left"
  showCloseButton?: boolean
  closeLabel?: string
  onCloseClick?: () => void
}) {
  const positionClass =
    side === "right"
      ? "pipiu-sheet-right fixed inset-y-0 right-0 z-50 flex h-full w-[min(520px,100vw)] flex-col border-l border-black/[0.08] bg-background shadow-[-16px_0_40px_rgba(0,0,0,0.08)]"
      : side === "left"
        ? "pipiu-sheet-left fixed inset-y-0 left-0 z-50 flex h-full w-[min(300px,88vw)] flex-col border-r border-black/[0.08] bg-background shadow-[16px_0_40px_rgba(0,0,0,0.08)]"
        : "pipiu-dialog-content fixed top-1/2 left-1/2 z-50 flex max-h-[min(88dvh,760px)] w-[min(540px,calc(100vw-24px))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-black/[0.08] bg-background shadow-[0_20px_48px_rgba(0,0,0,0.14),0_2px_8px_rgba(0,0,0,0.06)]"

  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        data-side={side}
        className={cn("text-foreground outline-none", positionClass, className)}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            aria-label={closeLabel}
            onClick={onCloseClick}
            className="absolute top-3.5 right-3.5 inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-[color,background-color,transform] duration-150 hover:bg-[#F3F3F3] hover:text-foreground active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-ring motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <X className="size-4" aria-hidden="true" />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        "flex flex-col gap-1 border-b border-black/[0.06] px-5 py-4 pr-12 text-left",
        className,
      )}
      {...props}
    />
  )
}

function DialogBody({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-body"
      className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4", className)}
      {...props}
    />
  )
}

function DialogFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-wrap items-center justify-end gap-2 border-t border-black/[0.06] bg-[#FAFAFA] px-5 py-3.5",
        className,
      )}
      {...props}
    />
  )
}

function DialogTitle({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-base leading-6 font-semibold tracking-normal text-foreground", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-base leading-6 font-medium text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
