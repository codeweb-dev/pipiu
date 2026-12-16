import type { CSSProperties, ReactNode, SVGProps } from "react"
import { MessageIcon, NotificationIcon, ReceiveIcon, SendIcon } from "./communication"
import { DeselectIcon, SelectIcon, ToggleOffIcon, ToggleOnIcon } from "./controls"
import { AchievementIcon, BubbleIcon, HeartIcon, SparkleIcon } from "./delight"
import { CompleteIcon, ErrorIcon, SuccessIcon, WarningIcon } from "./feedback"
import { ClickIcon, HoverIcon, PopIcon, TapIcon } from "./interaction"
import { BackIcon, CloseIcon, OpenIcon, SwipeIcon } from "./navigation"
import { getSoundIconDuration, type SoundIconId } from "./timing"

export {
  defaultSoundDurations,
  getSoundIconDuration,
  iconTimings,
  soundIconIds,
  type IconTimingConfig,
  type SoundIconId,
} from "./timing"

export { renderSoundIconSvg, soundIconSvgs, type RenderSoundIconSvgOptions } from "./svg"

export {
  AchievementIcon,
  BackIcon,
  BubbleIcon,
  ClickIcon,
  CloseIcon,
  CompleteIcon,
  DeselectIcon,
  ErrorIcon,
  HeartIcon,
  HoverIcon,
  MessageIcon,
  NotificationIcon,
  OpenIcon,
  PopIcon,
  ReceiveIcon,
  SelectIcon,
  SendIcon,
  SparkleIcon,
  SuccessIcon,
  SwipeIcon,
  TapIcon,
  ToggleOffIcon,
  ToggleOnIcon,
  WarningIcon,
}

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
} satisfies Record<SoundIconId, () => ReactNode>

export interface SoundIconProps extends Omit<SVGProps<SVGSVGElement>, "id"> {
  id: SoundIconId
  playId?: number
  duration?: number
  animated?: boolean
  title?: string
}

export function SoundIcon({
  id,
  playId = 0,
  duration,
  animated = true,
  title,
  className,
  style,
  ...rest
}: SoundIconProps) {
  const Artwork = icons[id]
  const visualDuration = getSoundIconDuration(id, duration)
  const shouldAnimate = animated && playId > 0

  return (
    <svg
      key={shouldAnimate ? playId : undefined}
      viewBox="0 0 32 32"
      overflow="visible"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      aria-label={title}
      focusable="false"
      data-icon={id}
      data-animate={shouldAnimate ? "true" : undefined}
      style={{ "--pi-dur": `${visualDuration}ms`, ...style } as CSSProperties}
      className={className ? `pipiu-sound-icon ${className}` : "pipiu-sound-icon"}
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      <Artwork />
    </svg>
  )
}
