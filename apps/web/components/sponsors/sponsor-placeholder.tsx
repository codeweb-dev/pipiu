import { Avatar, AvatarFallback, cn } from "@pipiu/ui"

export type SponsorPlaceholderSize = "sm" | "md" | "lg"

const avatarSizeClasses: Record<SponsorPlaceholderSize, string> = {
  sm: "size-7",
  md: "size-8",
  lg: "size-11",
}

const avatarGlyphClasses: Record<SponsorPlaceholderSize, string> = {
  sm: "size-3.5",
  md: "size-4",
  lg: "size-5",
}

export type SponsorPlaceholderProps = {
  variant: "avatar" | "logo" | "mark" | "line"
  size?: SponsorPlaceholderSize
  ring?: boolean
  ringClassName?: string
  className?: string
}

export function SponsorPlaceholder({
  variant,
  size = "md",
  ring = false,
  ringClassName = "ring-2 ring-background",
  className,
}: SponsorPlaceholderProps) {
  if (variant === "avatar") {
    return (
      <Avatar
        aria-hidden="true"
        className={cn(
          avatarSizeClasses[size],
          "border border-black/[0.07] bg-[#F2F2F2]",
          ring && ringClassName,
          className,
        )}
      >
        <AvatarFallback className="bg-[#F2F2F2] text-black/[0.16]">
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            className={avatarGlyphClasses[size]}
          >
            <circle cx="12" cy="8.5" r="3.5" />
            <path d="M5.5 19.25a6.5 6.5 0 0 1 13 0 .75.75 0 0 1-.75.75H6.25a.75.75 0 0 1-.75-.75Z" />
          </svg>
        </AvatarFallback>
      </Avatar>
    )
  }

  if (variant === "logo") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-dashed border-black/[0.12] bg-background px-3.5",
          className,
        )}
      >
        <span className="size-5 shrink-0 rounded-sm bg-black/[0.1]" />
        <span className="h-2.5 w-16 rounded-full bg-black/[0.08]" />
      </div>
    )
  }

  if (variant === "mark") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-dashed border-black/[0.12] bg-[#FAFAFA]",
          className,
        )}
      >
        <span className="size-4 rounded-sm bg-black/[0.1]" />
      </div>
    )
  }

  return (
    <span
      aria-hidden="true"
      className={cn("block h-2.5 w-24 rounded-full bg-black/[0.08]", className)}
    />
  )
}
