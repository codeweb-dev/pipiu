import { cn } from "@pipiu/ui"

export function sparklePath(cx: number, cy: number, r: number): string {
  return `M ${cx} ${cy - r} Q ${cx} ${cy} ${cx + r} ${cy} Q ${cx} ${cy} ${cx} ${cy + r} Q ${cx} ${cy} ${cx - r} ${cy} Q ${cx} ${cy} ${cx} ${cy - r} Z`
}

export function Sparkle({
  cx,
  cy,
  r,
  className,
}: {
  cx: number
  cy: number
  r: number
  className?: string
}) {
  return (
    <path
      className={cn("pi-sparkle", className)}
      d={sparklePath(cx, cy, r)}
      style={{ transformOrigin: `${cx}px ${cy}px` }}
    />
  )
}
