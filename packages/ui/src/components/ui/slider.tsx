import type { ComponentProps, CSSProperties } from "react"
import { cn } from "../../lib/utils"

function Slider({
  className,
  min = 0,
  max = 100,
  value,
  style,
  ...props
}: Omit<ComponentProps<"input">, "type">) {
  const numericMin = Number(min)
  const numericMax = Number(max)
  const numericValue = Number(value ?? numericMin)
  const span = numericMax - numericMin
  const percent =
    span > 0 ? Math.min(100, Math.max(0, ((numericValue - numericMin) / span) * 100)) : 0

  return (
    <input
      data-slot="slider"
      type="range"
      min={min}
      max={max}
      value={value}
      style={{ "--range-value": `${percent}%`, ...style } as CSSProperties}
      className={cn("pipiu-slider", className)}
      {...props}
    />
  )
}

export { Slider }
