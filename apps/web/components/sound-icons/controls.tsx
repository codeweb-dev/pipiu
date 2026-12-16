import { useId } from "react"
import { Sparkle } from "./primitives"

export function ToggleOnIcon() {
  const maskId = useId()
  return (
    <g className="pi-toggle-on-body" style={{ transformOrigin: "16px 16px" }}>
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="32" height="32">
          <rect x="0" y="0" width="32" height="32" fill="white" />
          <circle
            className="pi-toggle-on-thumb"
            cx="20.5"
            cy="16"
            r="4.8"
            fill="black"
            style={{ transformOrigin: "20.5px 16px" }}
          />
        </mask>
      </defs>
      <rect x="3" y="7.5" width="26" height="17" rx="8.5" mask={`url(#${maskId})`} />
    </g>
  )
}

export function ToggleOffIcon() {
  return (
    <g className="pi-toggle-off-body" style={{ transformOrigin: "16px 16px" }}>
      <path
        fillRule="evenodd"
        d="M 11.5 7.5 L 20.5 7.5 C 25.2 7.5 29 11.3 29 16 C 29 20.7 25.2 24.5 20.5 24.5 L 11.5 24.5 C 6.8 24.5 3 20.7 3 16 C 3 11.3 6.8 7.5 11.5 7.5 Z M 11.5 10.9 C 8.7 10.9 6.4 13.2 6.4 16 C 6.4 18.8 8.7 21.1 11.5 21.1 L 20.5 21.1 C 23.3 21.1 25.6 18.8 25.6 16 C 25.6 13.2 23.3 10.9 20.5 10.9 Z"
      />
      <circle
        className="pi-toggle-off-thumb"
        cx="11.5"
        cy="16"
        r="3.4"
        style={{ transformOrigin: "11.5px 16px" }}
      />
    </g>
  )
}

export function SelectIcon() {
  return (
    <>
      <g className="pi-select-body" style={{ transformOrigin: "16px 16px" }}>
        <path
          fillRule="evenodd"
          d="M 10 4.5 L 22 4.5 C 25 4.5 27.5 7 27.5 10 L 27.5 22 C 27.5 25 25 27.5 22 27.5 L 10 27.5 C 7 27.5 4.5 25 4.5 22 L 4.5 10 C 4.5 7 7 4.5 10 4.5 Z M 22.1 12.1 C 21.5 11.5 20.5 11.5 19.9 12.1 L 14.5 17.5 L 12.1 15.1 C 11.5 14.5 10.5 14.5 9.9 15.1 C 9.3 15.7 9.3 16.7 9.9 17.3 L 13.4 20.8 C 14 21.4 15 21.4 15.6 20.8 L 22.1 14.3 C 22.7 13.7 22.7 12.7 22.1 12.1 Z"
        />
      </g>
      <Sparkle cx={26.2} cy={5.8} r={3} className="pi-select-s1" />
    </>
  )
}

export function DeselectIcon() {
  return (
    <g className="pi-deselect-body" style={{ transformOrigin: "16px 16px" }}>
      <path
        fillRule="evenodd"
        d="M 10 4.5 L 22 4.5 C 25 4.5 27.5 7 27.5 10 L 27.5 22 C 27.5 25 25 27.5 22 27.5 L 10 27.5 C 7 27.5 4.5 25 4.5 22 L 4.5 10 C 4.5 7 7 4.5 10 4.5 Z M 10.5 8.1 C 9.2 8.1 8.1 9.2 8.1 10.5 L 8.1 21.5 C 8.1 22.8 9.2 23.9 10.5 23.9 L 21.5 23.9 C 22.8 23.9 23.9 22.8 23.9 21.5 L 23.9 10.5 C 23.9 9.2 22.8 8.1 21.5 8.1 Z"
      />
    </g>
  )
}
