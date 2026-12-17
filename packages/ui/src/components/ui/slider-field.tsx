"use client"

import type { ComponentProps, ReactNode } from "react"
import { cn } from "../../lib/utils"
import { InfoTooltip } from "./info-tooltip"
import { Slider } from "./slider"

export interface SliderFieldProps extends Omit<ComponentProps<typeof Slider>, "id"> {
  id: string
  label: string
  valueDisplay: ReactNode
  modified?: boolean
  tooltip?: {
    label: string
    content: ReactNode
  }
  rangeText?: string
  containerClassName?: string
}

export function SliderField({
  id,
  label,
  valueDisplay,
  modified = false,
  tooltip,
  rangeText,
  containerClassName,
  ...sliderProps
}: SliderFieldProps) {
  const rangeId = rangeText ? `${id}-range` : undefined

  return (
    <div data-slot="slider-field" className={cn("editor-field grid gap-1.5", containerClassName)}>
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5">
          <label htmlFor={id} className="inline-flex items-center gap-1.5 text-foreground">
            <span>{label}</span>
            {modified && (
              <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground" />
            )}
          </label>
          {tooltip && <InfoTooltip label={tooltip.label} content={tooltip.content} align="start" />}
        </div>
        <span className="text-muted-foreground tabular-nums" aria-hidden="true">
          {valueDisplay}
        </span>
      </div>
      <Slider
        id={id}
        aria-describedby={rangeId ?? sliderProps["aria-describedby"]}
        {...sliderProps}
      />
      {rangeText && (
        <small className="sr-only" id={rangeId}>
          {rangeText}
        </small>
      )}
    </div>
  )
}
