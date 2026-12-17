"use client"

import { memo, type ReactNode, type SVGProps } from "react"
import { MessageIcon, NotificationIcon, ReceiveIcon, SendIcon } from "./communication"
import { DeselectIcon, SelectIcon, ToggleOffIcon, ToggleOnIcon } from "./controls"
import { AchievementIcon, BubbleIcon, HeartIcon, SparkleIcon } from "./delight"
import { CompleteIcon, ErrorIcon, SuccessIcon, WarningIcon } from "./feedback"
import { ClickIcon, HoverIcon, PopIcon, TapIcon } from "./interaction"
import { BackIcon, CloseIcon, OpenIcon, SwipeIcon } from "./navigation"
import { SoundIconShell } from "./shell"
import type { SoundIconId } from "./timing"

export {
  defaultSoundDurations,
  getSoundIconDuration,
  iconTimings,
  soundIconIds,
  type IconTimingConfig,
  type SoundIconId,
} from "./timing"

export { SoundIconShell, type SoundIconShellProps } from "./shell"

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

export const SoundIcon = memo(function SoundIcon({ id, ...rest }: SoundIconProps) {
  return <SoundIconShell id={id} artwork={icons[id]} {...rest} />
})
