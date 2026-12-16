import type { CSSProperties, ReactNode } from "react"
import { cn } from "@pipiu/ui"
import type { SoundId } from "pipiu"
import { MessageIcon, NotificationIcon, ReceiveIcon, SendIcon } from "./communication"
import { DeselectIcon, SelectIcon, ToggleOffIcon, ToggleOnIcon } from "./controls"
import { AchievementIcon, BubbleIcon, HeartIcon, SparkleIcon } from "./delight"
import { CompleteIcon, ErrorIcon, SuccessIcon, WarningIcon } from "./feedback"
import { ClickIcon, HoverIcon, PopIcon, TapIcon } from "./interaction"
import { BackIcon, CloseIcon, OpenIcon, SwipeIcon } from "./navigation"
import { getSoundIconDuration } from "./timing"

const icons = {
  click: ClickIcon,
  tap: TapIcon,
  hover: HoverIcon,
  pop: PopIcon,
  success: SuccessIcon,
  error: ErrorIcon,
  warning: WarningIcon,
  complete: CompleteIcon,
  open: OpenIcon,
  close: CloseIcon,
  back: BackIcon,
  swipe: SwipeIcon,
  "toggle-on": ToggleOnIcon,
  "toggle-off": ToggleOffIcon,
  select: SelectIcon,
  deselect: DeselectIcon,
  sparkle: SparkleIcon,
  bubble: BubbleIcon,
  heart: HeartIcon,
  achievement: AchievementIcon,
  notification: NotificationIcon,
  send: SendIcon,
  receive: ReceiveIcon,
  message: MessageIcon,
} satisfies Record<SoundId, () => ReactNode>

export function SoundIcon({
  id,
  playId = 0,
  duration,
  className,
}: {
  id: SoundId
  playId?: number
  duration?: number
  className?: string
}) {
  const Artwork = icons[id]
  const visualDuration = getSoundIconDuration(id, duration)

  return (
    <svg
      key={playId}
      viewBox="0 0 32 32"
      overflow="visible"
      aria-hidden="true"
      focusable="false"
      data-icon={id}
      data-animate={playId > 0 ? "true" : undefined}
      style={{ "--pi-dur": `${visualDuration}ms` } as CSSProperties}
      className={cn("pipiu-sound-icon", className)}
    >
      <Artwork />
    </svg>
  )
}
