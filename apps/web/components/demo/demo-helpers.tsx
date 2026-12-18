"use client"

import type { MouseEvent, ReactNode } from "react"
import {
  Badge,
  Button,
  ChevronLeft,
  ChevronRight,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  TriangleAlert,
  cn,
} from "@pipiu/ui"
import type {
  DemoPreferences,
  MemberStatus,
  ProjectPriority,
  ProjectStatus,
  TaskPriority,
  TaskStatus,
} from "../../lib/demo/types"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

export function formatDemoDate(
  iso: string,
  format: DemoPreferences["dateFormat"] = "MMM d, yyyy",
): string {
  if (!iso) return "No date"
  if (format === "yyyy-MM-dd") return iso
  const [y, m, d] = iso.split("-").map(Number)
  if (!y || !m || !d) return iso
  const month = MONTHS[m - 1]
  if (!month) return iso
  return `${month} ${d}, ${y}`
}

export function StatusPill({
  status,
  className,
}: {
  status: ProjectStatus | TaskStatus | MemberStatus
  className?: string
}) {
  const solid = status === "Active" || status === "Done" || status === "Completed"
  const dashed = status === "Archived" || status === "Invited" || status === "Planning"
  const dotClass =
    status === "Active" || status === "Done" || status === "Completed"
      ? "bg-foreground"
      : status === "In Progress" || status === "In Review" || status === "Review"
        ? "bg-[#525252]"
        : "border border-[#767676] bg-transparent"

  return (
    <Badge
      variant={solid ? "outline" : dashed ? "dashed" : "subtle"}
      size="sm"
      className={cn("gap-1.5 text-[14px] leading-5", className)}
    >
      <span className={cn("size-1.5 shrink-0 rounded-full", dotClass)} aria-hidden="true" />
      <span>{status}</span>
    </Badge>
  )
}

export function PriorityPill({
  priority,
  className,
}: {
  priority: ProjectPriority | TaskPriority
  className?: string
}) {
  const variant =
    priority === "Urgent"
      ? "default"
      : priority === "High"
        ? "outline"
        : priority === "Medium"
          ? "subtle"
          : "secondary"

  return (
    <Badge variant={variant} size="sm" className={cn("text-[14px] leading-5", className)}>
      {priority}
    </Badge>
  )
}

export function DemoPagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  itemLabel = "items",
}: {
  page: number
  totalPages: number
  totalItems: number
  pageSize: number
  onPageChange: (nextPage: number, event: MouseEvent<HTMLButtonElement>) => void
  itemLabel?: string
}) {
  if (totalItems === 0) return null
  const start = (page - 1) * pageSize + 1
  const end = Math.min(totalItems, page * pageSize)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] px-4 py-3 text-muted-foreground">
      <span className="tabular-nums">
        Showing{" "}
        <strong className="text-foreground">
          {start}–{end}
        </strong>{" "}
        of <strong className="text-foreground">{totalItems}</strong> {itemLabel}
      </span>
      {totalPages > 1 && (
        <div className="flex items-center gap-1.5" role="navigation" aria-label="Pagination">
          <Button
            variant="outline"
            size="sm"
            shape="rounded"
            disabled={page <= 1}
            aria-label="Previous page"
            onClick={(event) => onPageChange(page - 1, event)}
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Previous</span>
          </Button>
          <span className="px-2 font-code text-code tabular-nums text-foreground">
            {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            shape="rounded"
            disabled={page >= totalPages}
            aria-label="Next page"
            onClick={(event) => onPageChange(page + 1, event)}
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </div>
      )}
    </div>
  )
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  extra,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  onConfirm: (event: MouseEvent<HTMLButtonElement>) => void
  onCancel?: () => void
  extra?: ReactNode
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        role="alertdialog"
        className="w-[min(460px,calc(100vw-24px))]"
        onCloseClick={onCancel}
      >
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-black/[0.08] bg-[#FAFAFA] text-foreground">
              <TriangleAlert className="size-4" aria-hidden="true" />
            </span>
            <DialogTitle>{title}</DialogTitle>
          </div>
          <DialogDescription className="pt-1">{description}</DialogDescription>
        </DialogHeader>
        {extra && <DialogBody>{extra}</DialogBody>}
        <DialogFooter>
          <Button
            variant="outline"
            size="sm"
            shape="rounded"
            onClick={() => {
              onCancel?.()
              onOpenChange(false)
            }}
          >
            {cancelLabel}
          </Button>
          <Button variant="default" size="sm" shape="rounded" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function DemoEmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-black/[0.12] bg-[#FAFAFA]/60 px-6 py-12 text-center">
      <span className="inline-flex size-11 items-center justify-center rounded-xl border border-black/[0.08] bg-background text-muted-foreground">
        {icon}
      </span>
      <h3 className="mt-3 font-semibold text-foreground">{title}</h3>
      <p className="mt-1 max-w-md text-muted-foreground">{description}</p>
      {action && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">{action}</div>
      )}
    </div>
  )
}
