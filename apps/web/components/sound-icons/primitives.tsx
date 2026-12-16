import { cn } from "@pipiu/ui"

const f = (n: number) => Number(n.toFixed(2))

export function sparklePath(cx: number, cy: number, r: number): string {
  return `M ${cx} ${cy - r} Q ${cx} ${cy} ${cx + r} ${cy} Q ${cx} ${cy} ${cx} ${cy + r} Q ${cx} ${cy} ${cx - r} ${cy} Q ${cx} ${cy} ${cx} ${cy - r} Z`
}

export function boldSparklePath(cx: number, cy: number, r: number): string {
  const t = 0.12 * r
  const d = 0.18 * r
  const c1 = 0.29 * r
  const c2 = 0.31 * r

  return [
    `M ${f(cx - t)} ${f(cy - r + d)}`,
    `Q ${f(cx)} ${f(cy - r - d)} ${f(cx + t)} ${f(cy - r + d)}`,
    `C ${f(cx + c1)} ${f(cy - c2)} ${f(cx + c2)} ${f(cy - c1)} ${f(cx + r - d)} ${f(cy - t)}`,
    `Q ${f(cx + r + d)} ${f(cy)} ${f(cx + r - d)} ${f(cy + t)}`,
    `C ${f(cx + c2)} ${f(cy + c1)} ${f(cx + c1)} ${f(cy + c2)} ${f(cx + t)} ${f(cy + r - d)}`,
    `Q ${f(cx)} ${f(cy + r + d)} ${f(cx - t)} ${f(cy + r - d)}`,
    `C ${f(cx - c1)} ${f(cy + c2)} ${f(cx - c2)} ${f(cy + c1)} ${f(cx - r + d)} ${f(cy + t)}`,
    `Q ${f(cx - r - d)} ${f(cy)} ${f(cx - r + d)} ${f(cy - t)}`,
    `C ${f(cx - c2)} ${f(cy - c1)} ${f(cx - c1)} ${f(cy - c2)} ${f(cx - t)} ${f(cy - r + d)} Z`,
  ].join(" ")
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
