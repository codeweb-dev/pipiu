import { useId } from "react"
import { Sparkle } from "./primitives"

export function NotificationIcon() {
  return (
    <>
      <g className="pi-bell-clapper" style={{ transformOrigin: "16px 24.5px" }}>
        <path d="M 12.6 24 C 13 26.2 14.4 27.6 16 27.6 C 17.6 27.6 19 26.2 19.4 24 Z" />
      </g>
      <g className="pi-bell-dome" style={{ transformOrigin: "16px 6px" }}>
        <path d="M 16 3.5 C 17.1 3.5 18 4.4 18 5.5 L 18 6 C 22 6.8 24.8 10.3 24.8 14.5 L 24.8 18.2 L 26.8 20.4 C 27.8 21.5 27 23.2 25.5 23.2 L 6.5 23.2 C 5 23.2 4.2 21.5 5.2 20.4 L 7.2 18.2 L 7.2 14.5 C 7.2 10.3 10 6.8 14 6 L 14 5.5 C 14 4.4 14.9 3.5 16 3.5 Z" />
      </g>
      <Sparkle cx={5.2} cy={8.6} r={2.4} className="pi-bell-s1" />
      <Sparkle cx={26.8} cy={8.6} r={2.4} className="pi-bell-s2" />
    </>
  )
}

export function SendIcon() {
  return (
    <>
      <g className="pi-send-trail" style={{ transformOrigin: "7px 25px" }}>
        <rect
          x="2.6"
          y="21.5"
          width="5.5"
          height="2.4"
          rx="1.2"
          transform="rotate(-45 5.35 22.7)"
        />
        <rect
          x="6.6"
          y="25.5"
          width="5.5"
          height="2.4"
          rx="1.2"
          transform="rotate(-45 9.35 26.7)"
        />
      </g>
      <g className="pi-send-plane" style={{ transformOrigin: "16px 16px" }}>
        <path
          fillRule="evenodd"
          d="M 27.2 4.8 C 28.2 5.4 28.6 6.6 28.2 7.8 L 21.6 26.4 C 21 28.1 18.7 28.2 17.9 26.6 L 14.6 19.8 L 19.8 13.6 C 20.3 13 20.2 12.1 19.6 11.7 C 19 11.2 18.2 11.3 17.7 11.9 L 12.1 17.4 L 5.4 14.1 C 3.8 13.3 3.9 11 5.6 10.4 L 24.2 3.8 C 25.4 3.4 26.4 4.2 27.2 4.8 Z"
        />
      </g>
    </>
  )
}

export function ReceiveIcon() {
  return (
    <>
      <g className="pi-receive-tray" style={{ transformOrigin: "16px 24px" }}>
        <path d="M 5.6 17.5 C 6.6 17.5 7.4 18.3 7.4 19.3 L 7.4 21.4 C 7.4 22.1 8 22.6 8.7 22.6 L 23.3 22.6 C 24 22.6 24.6 22.1 24.6 21.4 L 24.6 19.3 C 24.6 18.3 25.4 17.5 26.4 17.5 C 27.4 17.5 28.2 18.3 28.2 19.3 L 28.2 22.4 C 28.2 25.2 26 27.4 23.2 27.4 L 8.8 27.4 C 6 27.4 3.8 25.2 3.8 22.4 L 3.8 19.3 C 3.8 18.3 4.6 17.5 5.6 17.5 Z" />
      </g>
      <g className="pi-receive-drop" style={{ transformOrigin: "16px 14px" }}>
        <path d="M 16 4 C 17.5 4 18.7 5.2 18.7 6.7 L 18.7 12.5 L 21.3 12.5 C 23 12.5 23.9 14.5 22.7 15.8 L 17.4 21.2 C 16.6 22 15.4 22 14.6 21.2 L 9.3 15.8 C 8.1 14.5 9 12.5 10.7 12.5 L 13.3 12.5 L 13.3 6.7 C 13.3 5.2 14.5 4 16 4 Z" />
      </g>
    </>
  )
}

export function MessageIcon() {
  const maskId = useId()
  return (
    <g className="pi-msg-body" style={{ transformOrigin: "8px 25px" }}>
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="32" height="32">
          <rect x="0" y="0" width="32" height="32" fill="white" />
          <circle
            className="pi-msg-dot-1"
            cx="10.8"
            cy="15"
            r="1.9"
            fill="black"
            style={{ transformOrigin: "10.8px 15px" }}
          />
          <circle
            className="pi-msg-dot-2"
            cx="16"
            cy="15"
            r="1.9"
            fill="black"
            style={{ transformOrigin: "16px 15px" }}
          />
          <circle
            className="pi-msg-dot-3"
            cx="21.2"
            cy="15"
            r="1.9"
            fill="black"
            style={{ transformOrigin: "21.2px 15px" }}
          />
        </mask>
      </defs>
      <path
        mask={`url(#${maskId})`}
        d="M 10.5 5.2 L 21.5 5.2 C 25.4 5.2 28.5 8.3 28.5 12.2 L 28.5 17.8 C 28.5 21.7 25.4 24.8 21.5 24.8 L 12.3 24.8 L 7.6 27.6 C 6.2 28.4 4.5 27.3 4.8 25.7 L 5.5 22.8 C 4.2 21.4 3.5 19.7 3.5 17.8 L 3.5 12.2 C 3.5 8.3 6.6 5.2 10.5 5.2 Z"
      />
    </g>
  )
}
