"use client"

import type {
  ButtonHTMLAttributes,
  FocusEvent,
  HTMLAttributes,
  MouseEvent,
  PointerEvent,
  ReactNode,
} from "react"
import type { SoundId, SoundModule, SoundOptions } from "@pipiu/core"
import { useSound } from "./use-sound"

export interface SoundButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  sound: SoundId | SoundModule
  soundOptions?: SoundOptions
  spatialFromPointer?: boolean
  trigger?: "click" | "pointerDown"
}

export function SoundButton({
  sound,
  soundOptions,
  spatialFromPointer = true,
  trigger = "click",
  type = "button",
  onClick,
  onPointerDown,
  disabled,
  children,
  ...props
}: SoundButtonProps) {
  const { play } = useSound(sound, soundOptions)

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (!disabled && trigger === "click") {
      void play(undefined, spatialFromPointer ? event.nativeEvent : undefined)
    }
    onClick?.(event)
  }

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (!disabled && trigger === "pointerDown") {
      void play(undefined, spatialFromPointer ? event.nativeEvent : undefined)
    }
    onPointerDown?.(event)
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      {...props}
    >
      {children}
    </button>
  )
}

export interface SoundTriggerProps extends HTMLAttributes<HTMLElement> {
  as?: "span" | "div"
  sound: SoundId | SoundModule
  soundOptions?: SoundOptions
  trigger?: "click" | "pointerEnter" | "focus"
  spatialFromPointer?: boolean
  children: ReactNode
}

export function SoundTrigger({
  as = "span",
  sound,
  soundOptions,
  trigger = "click",
  spatialFromPointer = true,
  onClick,
  onPointerEnter,
  onFocus,
  children,
  ...props
}: SoundTriggerProps) {
  const { play } = useSound(sound, soundOptions)
  const Tag = as

  function handleClick(event: MouseEvent<HTMLElement>) {
    if (trigger === "click") {
      void play(undefined, spatialFromPointer ? event.nativeEvent : undefined)
    }
    onClick?.(event)
  }

  function handlePointerEnter(event: PointerEvent<HTMLElement>) {
    if (trigger === "pointerEnter") {
      void play(undefined, spatialFromPointer ? event.nativeEvent : undefined)
    }
    onPointerEnter?.(event)
  }

  function handleFocus(event: FocusEvent<HTMLElement>) {
    if (trigger === "focus") {
      void play(undefined, spatialFromPointer ? event.currentTarget : undefined)
    }
    onFocus?.(event)
  }

  return (
    <Tag onClick={handleClick} onPointerEnter={handlePointerEnter} onFocus={handleFocus} {...props}>
      {children}
    </Tag>
  )
}
