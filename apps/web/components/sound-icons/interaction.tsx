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
    <g transform="translate(0.7 0.2)">
      <g className="pi-tap-ring" style={{ transformOrigin: "13px 10.4px" }}>
        <path d="M 8.09 13.84 A 6 6 0 1 1 17.91 13.84 A 1 1 0 0 1 16.28 12.7 A 4 4 0 1 0 9.72 12.7 A 1 1 0 0 1 8.09 13.84 Z" />
      </g>
      <g className="pi-tap-hand" style={{ transformOrigin: "16px 20px" }}>
        <path d="M 10.9 19 L 10.9 10.4 A 2.1 2.1 0 0 1 15.1 10.4 L 15.1 15.6 C 15.6 14.5 17.8 14.5 18.3 15.8 C 18.9 14.9 21 15.1 21.4 16.5 C 22.1 15.8 24.4 16.5 24.4 18.4 L 24.4 21.4 C 24.4 24.9 21.6 27.4 17.6 27.4 L 15 27.4 C 12.2 27.4 10.2 26 8.7 23.9 L 6.6 21 C 5.7 19.7 6.2 18 7.6 17.4 C 8.8 16.9 10.1 17.5 10.9 19 Z" />
      </g>
    </g>
  )
}

export function HoverIcon() {
  return (
    <g transform="translate(0.7 0.4) rotate(-28 16 16)">
      <g className="pi-hover-rays" style={{ transformOrigin: "13px 10.6px" }}>
        <rect x="5.8" y="9.75" width="3.2" height="1.7" rx="0.85" />
        <rect
          x="7.44"
          y="5.79"
          width="3.2"
          height="1.7"
          rx="0.85"
          transform="rotate(45 9.04 6.64)"
        />
        <rect x="11.4" y="4.15" width="3.2" height="1.7" rx="0.85" transform="rotate(90 13 5)" />
        <rect
          x="15.36"
          y="5.79"
          width="3.2"
          height="1.7"
          rx="0.85"
          transform="rotate(135 16.96 6.64)"
        />
        <rect x="17" y="9.75" width="3.2" height="1.7" rx="0.85" />
      </g>
      <g className="pi-hover-hand" style={{ transformOrigin: "16px 20px" }}>
        <path d="M 10.9 18.2 L 10.9 10.6 A 2.1 2.1 0 0 1 15.1 10.6 L 15.1 14.4 C 15.6 13.1 17.8 13.1 18.3 14.6 C 18.9 13.6 21 13.8 21.4 15.4 C 22.1 14.6 24.4 15.4 24.4 17.5 L 24.4 21 C 24.4 24.6 21.6 27.2 17.6 27.2 L 15 27.2 C 12.2 27.2 10.2 25.8 8.7 23.6 L 6.6 20.6 C 5.7 19.3 6.2 17.5 7.6 16.9 C 8.8 16.4 10.1 16.9 10.9 18.2 Z" />
      </g>
    </g>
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
