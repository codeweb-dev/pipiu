"use client"

import { useRef, useState, type DragEvent } from "react"
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Checkbox,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  GripVertical,
  IconButton,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
  cn,
} from "@pipiu/ui"
import type { DemoMember, DemoProject, DemoTask, TaskStatus } from "../../lib/demo/types"
import { PriorityPill, formatDemoDate } from "./demo-helpers"

const COLUMNS: readonly TaskStatus[] = ["Todo", "In Progress", "In Review", "Done"]

export function TasksKanbanBoard({
  tasks,
  memberMap,
  projectMap,
  dateFormat,
  onMoveTask,
  onToggleComplete,
  onOpenTask,
  onEditTask,
  onDeleteTask,
  onQuickAdd,
  onDragStartCue,
  onMenuToggle,
}: {
  tasks: readonly DemoTask[]
  memberMap: ReadonlyMap<string, DemoMember>
  projectMap: ReadonlyMap<string, DemoProject>
  dateFormat: "MMM d, yyyy" | "yyyy-MM-dd"
  onMoveTask: (
    task: DemoTask,
    nextStatus: TaskStatus,
    coords?: { clientX: number; clientY: number },
  ) => void
  onToggleComplete: (task: DemoTask, checked: boolean) => void
  onOpenTask: (task: DemoTask, event: React.MouseEvent<HTMLElement>) => void
  onEditTask: (task: DemoTask) => void
  onDeleteTask: (task: DemoTask) => void
  onQuickAdd: (status: TaskStatus, event: React.MouseEvent<HTMLButtonElement>) => void
  onDragStartCue: (event: DragEvent<HTMLElement>) => void
  onMenuToggle?: (open: boolean) => void
}) {
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [overColumn, setOverColumn] = useState<TaskStatus | null>(null)
  const skipMenuCloseCueRef = useRef(false)

  function handleDragStart(event: DragEvent<HTMLElement>, task: DemoTask) {
    setDraggingId(task.id)
    event.dataTransfer.effectAllowed = "move"
    event.dataTransfer.setData("text/plain", task.id)
    onDragStartCue(event)
  }

  function handleDragEnd() {
    setDraggingId(null)
    setOverColumn(null)
  }

  function handleDrop(event: DragEvent<HTMLDivElement>, column: TaskStatus) {
    event.preventDefault()
    const taskId = event.dataTransfer.getData("text/plain") || draggingId
    setDraggingId(null)
    setOverColumn(null)
    if (!taskId) return
    const task = tasks.find((item) => item.id === taskId)
    if (!task || task.status === column) return
    onMoveTask(task, column, { clientX: event.clientX, clientY: event.clientY })
  }

  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4" aria-label="Kanban task board">
      {COLUMNS.map((column) => {
        const columnTasks = tasks.filter((task) => task.status === column)
        const isOver = overColumn === column

        return (
          <div
            key={column}
            role="region"
            aria-label={`${column} column (${columnTasks.length} tasks)`}
            onDragOver={(event) => {
              event.preventDefault()
              event.dataTransfer.dropEffect = "move"
              if (overColumn !== column) setOverColumn(column)
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                setOverColumn((current) => (current === column ? null : current))
              }
            }}
            onDrop={(event) => handleDrop(event, column)}
            className={cn(
              "flex min-h-[340px] flex-col rounded-2xl border p-3 transition-[border-color,background-color] duration-150",
              isOver ? "border-foreground bg-[#F0F0F0]" : "border-black/[0.07] bg-[#F6F6F6]/90",
            )}
          >
            {/* Column Header */}
            <div className="mb-3 flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2">
                <h2 className="font-semibold text-foreground">{column}</h2>
                <Badge variant="outline" size="sm" mono>
                  {columnTasks.length}
                </Badge>
              </div>
              <IconButton
                size="sm"
                variant="ghost"
                aria-label={`Add task in ${column}`}
                onClick={(event) => onQuickAdd(column, event)}
              >
                <Plus className="size-4" aria-hidden="true" />
              </IconButton>
            </div>

            {/* Cards */}
            <div className="grid content-start gap-2.5">
              {columnTasks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-black/[0.12] bg-background/60 px-3 py-6 text-center text-[14px] text-muted-foreground">
                  Drop a task here or add one above.
                </div>
              ) : (
                columnTasks.map((task) => {
                  const assignee = memberMap.get(task.assigneeId)
                  const project = projectMap.get(task.projectId)
                  const isDone = task.status === "Done"
                  const isDragging = draggingId === task.id

                  return (
                    <article
                      key={task.id}
                      draggable
                      onDragStart={(event) => handleDragStart(event, task)}
                      onDragEnd={handleDragEnd}
                      className={cn(
                        "grid gap-2.5 rounded-xl border border-black/[0.08] bg-background p-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-[border-color,opacity,transform] duration-150 hover:border-black/[0.18]",
                        isDragging && "opacity-45",
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="cursor-grab text-muted-foreground active:cursor-grabbing"
                            aria-hidden="true"
                            title="Drag to move column"
                          >
                            <GripVertical className="size-4" />
                          </span>
                          <span className="font-code text-[12px] text-muted-foreground">
                            {task.key}
                          </span>
                        </div>

                        <DropdownMenu
                          onOpenChange={(open) => {
                            if (open) {
                              skipMenuCloseCueRef.current = false
                              onMenuToggle?.(true)
                              return
                            }
                            if (skipMenuCloseCueRef.current) {
                              skipMenuCloseCueRef.current = false
                              return
                            }
                            onMenuToggle?.(false)
                          }}
                        >
                          <DropdownMenuTrigger asChild>
                            <IconButton
                              size="sm"
                              variant="ghost"
                              aria-label={`Actions for ${task.key} ${task.title}`}
                              className="size-7"
                            >
                              <MoreHorizontal className="size-4" aria-hidden="true" />
                            </IconButton>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {COLUMNS.filter((c) => c !== task.status).map((dest) => (
                              <DropdownMenuItem
                                key={dest}
                                onSelect={() => {
                                  skipMenuCloseCueRef.current = true
                                  onMoveTask(task, dest)
                                }}
                              >
                                Move to {dest}
                              </DropdownMenuItem>
                            ))}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onSelect={() => {
                                skipMenuCloseCueRef.current = true
                                onEditTask(task)
                              }}
                            >
                              <Pencil className="size-4 text-muted-foreground" aria-hidden="true" />
                              Edit task
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() => {
                                skipMenuCloseCueRef.current = true
                                onDeleteTask(task)
                              }}
                            >
                              <Trash2 className="size-4 text-muted-foreground" aria-hidden="true" />
                              Delete task
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <Checkbox
                          className="mt-1"
                          checked={isDone}
                          aria-label={`Mark ${task.title} as ${isDone ? "incomplete" : "complete"}`}
                          onCheckedChange={(checked) => onToggleComplete(task, Boolean(checked))}
                        />
                        <button
                          type="button"
                          onClick={(event) => onOpenTask(task, event)}
                          className={cn(
                            "min-w-0 flex-1 cursor-pointer text-left text-[15px] leading-5 font-semibold hover:underline",
                            isDone ? "text-muted-foreground line-through" : "text-foreground",
                          )}
                        >
                          {task.title}
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                        <PriorityPill priority={task.priority} />
                        {project && (
                          <span className="truncate font-code text-[12px] text-muted-foreground">
                            {project.code}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-black/[0.06] pt-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <Avatar className="size-6">
                            <AvatarFallback className="text-[10px] font-semibold">
                              {assignee?.initials ?? "MS"}
                            </AvatarFallback>
                          </Avatar>
                          <span className="truncate text-[13px] text-secondary-text">
                            {assignee?.name ?? "Unassigned"}
                          </span>
                        </div>
                        <span className="shrink-0 font-code text-[12px] tabular-nums text-muted-foreground">
                          {formatDemoDate(task.dueDate, dateFormat)}
                        </span>
                      </div>
                    </article>
                  )
                })
              )}
            </div>

            <Button
              variant="ghost"
              size="sm"
              shape="rounded"
              fullWidth
              className="mt-2.5 justify-start text-muted-foreground"
              onClick={(event) => onQuickAdd(column, event)}
            >
              <Plus className="size-4" aria-hidden="true" />
              Add task
            </Button>
          </div>
        )
      })}
    </div>
  )
}
