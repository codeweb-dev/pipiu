import { Sparkle } from "./primitives"

export function ClickIcon() {
  return (
    <>
      <g className="pi-click-body" style={{ transformOrigin: "11px 10px" }}>
        <path d="M 8.4 6.2 C 8.4 4.8 9.9 4.1 11.1 4.9 L 25.1 14.3 C 26.5 15.2 26.2 17.4 24.5 17.8 L 18.6 19.3 L 21.7 24.7 C 22.3 25.8 21.9 27.1 20.8 27.6 C 19.7 28.2 18.4 27.8 17.8 26.7 L 14.7 21.2 L 10.8 25.3 C 9.7 26.4 7.8 25.7 7.8 24.1 Z" />
      </g>
      <g className="pi-click-burst" style={{ transformOrigin: "8.5px 6px" }}>
        <rect x="4" y="3.5" width="3.6" height="2" rx="1" transform="rotate(-140 5.8 4.5)" />
        <rect x="7" y="1" width="3.6" height="2" rx="1" transform="rotate(-92 8.8 2)" />
        <rect x="1" y="7.5" width="3.6" height="2" rx="1" transform="rotate(174 2.8 8.5)" />
      </g>
    </>
  )
}

export function TapIcon() {
  return (
    <>
      <g className="pi-tap-ring" style={{ transformOrigin: "15.5px 25.5px" }}>
        <rect x="8.5" y="23.8" width="14" height="3.2" rx="1.6" />
      </g>
      <g className="pi-tap-hand" style={{ transformOrigin: "16px 14px" }}>
        <path d="M 13.6 5.4 C 13.6 3.9 14.8 2.8 16.2 2.8 C 17.6 2.8 18.8 3.9 18.8 5.4 L 18.8 11.2 C 19.4 10.6 20.2 10.2 21.1 10.2 C 22.7 10.2 24 11.5 24 13.1 L 24 16.4 C 24 20.2 21.2 22.4 17.4 22.4 L 14.4 22.4 C 11.8 22.4 10 20.7 8.5 18.2 L 7.4 16.4 C 6.7 15.2 7.1 13.6 8.3 12.9 C 9.4 12.2 10.9 12.5 11.7 13.5 L 13.6 15.6 Z" />
      </g>
    </>
  )
}

export function HoverIcon() {
  return (
    <>
      <g className="pi-hover-pad" style={{ transformOrigin: "16px 25.5px" }}>
        <rect x="5" y="23" width="22" height="5" rx="2.5" />
      </g>
      <g className="pi-hover-cursor" style={{ transformOrigin: "15px 12px" }}>
        <path d="M 10.4 4.8 C 10.4 3.5 11.9 2.9 12.9 3.7 L 23.9 12.1 C 25.1 13 24.7 15 23.2 15.3 L 18 16.4 L 20.2 20.1 C 20.8 21.1 20.4 22.3 19.4 22.8 C 18.4 23.4 17.2 23 16.6 22 L 14.4 18.2 L 12.3 20.6 C 11.3 21.7 9.6 21 9.6 19.5 Z" />
      </g>
    </>
  )
}

export function PopIcon() {
  return (
    <>
      <g className="pi-pop-cone" style={{ transformOrigin: "10px 22px" }}>
        <path d="M 5.4 24.4 L 10.2 11.5 C 10.7 10.2 12.4 9.9 13.4 10.9 L 21.1 18.6 C 22.1 19.6 21.8 21.3 20.5 21.8 L 7.6 26.6 C 6 27.2 4.8 26 5.4 24.4 Z" />
      </g>
      <g className="pi-pop-confetti" style={{ transformOrigin: "20px 12px" }}>
        <circle cx="17.5" cy="7.2" r="2.1" />
        <circle cx="25.2" cy="14.6" r="2.1" />
        <rect x="20.4" y="8" width="4.8" height="2.4" rx="1.2" transform="rotate(-42 22.8 9.2)" />
      </g>
      <Sparkle cx={24.5} cy={5.8} r={3.4} className="pi-pop-s1" />
      <Sparkle cx={26.8} cy={20.2} r={2.6} className="pi-pop-s2" />
    </>
  )
}
