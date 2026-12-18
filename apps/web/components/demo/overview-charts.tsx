"use client"

import { useMemo, useState } from "react"
import { Surface, cn } from "@pipiu/ui"
import { SEED_CHART_SERIES } from "../../lib/demo/seed"
import type { DateRangePreset, DemoTask, TaskStatus } from "../../lib/demo/types"
import { useDemoSound } from "./use-demo-sound"

const STATUS_ORDER: readonly TaskStatus[] = ["Todo", "In Progress", "In Review", "Done"]

export function OverviewCharts({
  range,
  tasks,
  completedDelta,
  createdDelta,
  hoverEnabled,
  celebrationsEnabled,
}: {
  range: DateRangePreset
  tasks: readonly DemoTask[]
  completedDelta: number
  createdDelta: number
  hoverEnabled: boolean
  celebrationsEnabled: boolean
}) {
  const { playSound } = useDemoSound({ hoverEnabled, celebrationsEnabled })
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)

  const series = useMemo(() => {
    const base = SEED_CHART_SERIES[range]
    return base.map((point, index) => {
      if (index !== base.length - 1) return point
      return {
        ...point,
        completed: point.completed + completedDelta,
        created: point.created + createdDelta,
      }
    })
  }, [completedDelta, createdDelta, range])

  const maxValue = useMemo(() => {
    let peak = 1
    for (const point of series) {
      peak = Math.max(peak, point.completed, point.created)
    }
    return peak
  }, [series])

  const activePoint =
    selectedIndex !== null && series[selectedIndex]
      ? series[selectedIndex]!
      : series[series.length - 1]!

  const statusBreakdown = useMemo(() => {
    const total = Math.max(1, tasks.length)
    return STATUS_ORDER.map((status) => {
      const count = tasks.filter((t) => t.status === status).length
      const pct = Math.round((count / total) * 100)
      return { status, count, pct }
    })
  }, [tasks])

  const priorityCounts = useMemo(() => {
    const counts = { Urgent: 0, High: 0, Medium: 0, Low: 0 }
    for (const task of tasks) {
      counts[task.priority] += 1
    }
    return counts
  }, [tasks])

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* Task Velocity Chart */}
      <Surface variant="default" padding="md" className="grid gap-4 lg:col-span-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-semibold text-foreground">Task velocity</h2>
            <p className="text-[14px] leading-5 text-muted-foreground">
              Completed vs. newly opened tasks · updates live as you work
            </p>
          </div>
          <div className="flex items-center gap-4 text-[14px] leading-5 text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-xs bg-foreground" aria-hidden="true" />
              Completed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-xs bg-[#D4D4D4]" aria-hidden="true" />
              Opened
            </span>
          </div>
        </div>

        {/* Active Bucket Readout */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-black/[0.06] bg-[#FAFAFA] px-3.5 py-2 text-[14px] leading-5">
          <span className="font-semibold text-foreground">{activePoint.label}</span>
          <div className="flex flex-wrap items-center gap-4 tabular-nums text-secondary-text">
            <span>
              <strong className="text-foreground">{activePoint.completed}</strong> completed
            </span>
            <span>
              <strong className="text-foreground">{activePoint.created}</strong> opened
            </span>
            <span>
              <strong className="text-foreground">{activePoint.focusHours}h</strong> focus
            </span>
          </div>
        </div>

        {/* Interactive Bar Chart */}
        <div
          role="group"
          aria-label="Task velocity by period"
          className="grid items-end gap-2 pt-2"
          style={{ gridTemplateColumns: `repeat(${series.length}, minmax(0, 1fr))` }}
        >
          {series.map((point, index) => {
            const isSelected =
              selectedIndex === index || (selectedIndex === null && index === series.length - 1)
            const completedH = Math.max(8, Math.round((point.completed / maxValue) * 144))
            const createdH = Math.max(8, Math.round((point.created / maxValue) * 144))
            return (
              <button
                key={point.label}
                type="button"
                aria-pressed={isSelected}
                aria-label={`${point.label}: ${point.completed} completed, ${point.created} opened, ${point.focusHours} focus hours`}
                onClick={(event) => {
                  setSelectedIndex(index)
                  playSound("select", event, { label: `Inspect ${point.label} velocity` })
                }}
                className={cn(
                  "group flex cursor-pointer flex-col items-center gap-2 rounded-xl px-1.5 py-2 transition-colors duration-150",
                  isSelected ? "bg-[#F3F3F3]" : "hover:bg-[#FAFAFA]",
                )}
              >
                <div className="flex h-[152px] w-full items-end justify-center gap-1.5">
                  <span
                    className={cn(
                      "w-3.5 rounded-t-sm transition-[height,background-color] duration-200 sm:w-4",
                      isSelected ? "bg-foreground" : "bg-[#333333] group-hover:bg-foreground",
                    )}
                    style={{ height: `${completedH}px` }}
                    aria-hidden="true"
                  />
                  <span
                    className={cn(
                      "w-3.5 rounded-t-sm transition-[height,background-color] duration-200 sm:w-4",
                      isSelected ? "bg-[#BDBDBD]" : "bg-[#DEDEDE] group-hover:bg-[#CCCCCC]",
                    )}
                    style={{ height: `${createdH}px` }}
                    aria-hidden="true"
                  />
                </div>
                <span
                  className={cn(
                    "font-code text-[12px] leading-4 tabular-nums",
                    isSelected ? "font-semibold text-foreground" : "text-muted-foreground",
                  )}
                >
                  {point.label}
                </span>
              </button>
            )
          })}
        </div>
      </Surface>

      {/* Live Workload Breakdown */}
      <Surface variant="default" padding="md" className="grid content-between gap-4 lg:col-span-5">
        <div>
          <h2 className="font-semibold text-foreground">Workload distribution</h2>
          <p className="text-[14px] leading-5 text-muted-foreground">
            Derived directly from {tasks.length} workspace tasks
          </p>
        </div>

        <div className="grid gap-3.5">
          {statusBreakdown.map((row) => (
            <div key={row.status} className="grid gap-1.5">
              <div className="flex items-center justify-between gap-2 text-[15px] leading-5">
                <span className="font-medium text-foreground">{row.status}</span>
                <span className="font-code text-code tabular-nums text-muted-foreground">
                  {row.count} ({row.pct}%)
                </span>
              </div>
              <div
                className="h-2 w-full overflow-hidden rounded-full bg-[#EFEFEF]"
                aria-hidden="true"
              >
                <div
                  className={cn(
                    "h-full rounded-full transition-[width] duration-200",
                    row.status === "Done"
                      ? "bg-foreground"
                      : row.status === "In Review"
                        ? "bg-[#525252]"
                        : row.status === "In Progress"
                          ? "bg-[#8A8A8A]"
                          : "bg-[#C4C4C4]",
                  )}
                  style={{ width: `${row.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-4 gap-2 border-t border-black/[0.06] pt-3">
          {(["Urgent", "High", "Medium", "Low"] as const).map((level) => (
            <div
              key={level}
              className="rounded-xl border border-black/[0.06] bg-[#FAFAFA] px-2.5 py-2 text-center"
            >
              <span className="block font-code text-[12px] leading-4 text-muted-foreground">
                {level}
              </span>
              <span className="mt-0.5 block font-semibold tabular-nums text-foreground">
                {priorityCounts[level]}
              </span>
            </div>
          ))}
        </div>
      </Surface>
    </div>
  )
}
