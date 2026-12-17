import { defineComponent, h } from "vue"
import type { SoundId, SoundModule, SoundOptions } from "@pipiu/core"
import { useSound } from "./composables"

export interface SoundButtonProps {
  sound: SoundId | SoundModule
  soundOptions?: SoundOptions
  spatialFromPointer?: boolean
  trigger?: "click" | "pointerdown"
  type?: "button" | "submit" | "reset"
  disabled?: boolean
}

export const SoundButton = defineComponent<SoundButtonProps>({
  name: "SoundButton",
  props: {
    sound: { type: [String, Object], required: true },
    soundOptions: { type: Object, required: false },
    spatialFromPointer: { type: Boolean, default: true },
    trigger: { type: String, default: "click" },
    type: { type: String, default: "button" },
    disabled: { type: Boolean, default: false },
  },
  setup(props: SoundButtonProps, { slots }: { slots: { default?: () => unknown } }) {
    const { play } = useSound(props.sound, props.soundOptions)

    return () =>
      h(
        "button",
        {
          type: props.type ?? "button",
          disabled: props.disabled,
          onClick: (event: MouseEvent) => {
            if (props.disabled || (props.trigger ?? "click") !== "click") return
            void play(props.soundOptions, props.spatialFromPointer === false ? undefined : event)
          },
          onPointerdown: (event: PointerEvent) => {
            if (props.disabled || props.trigger !== "pointerdown") return
            void play(props.soundOptions, props.spatialFromPointer === false ? undefined : event)
          },
        },
        slots.default?.(),
      )
  },
})
