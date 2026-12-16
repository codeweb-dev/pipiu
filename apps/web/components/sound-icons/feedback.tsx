import { Sparkle } from "./primitives"

export function SuccessIcon() {
  return (
    <>
      <g className="pi-success-badge" style={{ transformOrigin: "16px 16px" }}>
        <path
          fillRule="evenodd"
          d="M 16 4 C 22.6 4 28 9.4 28 16 C 28 22.6 22.6 28 16 28 C 9.4 28 4 22.6 4 16 C 4 9.4 9.4 4 16 4 Z M 22.2 12.1 C 21.6 11.5 20.6 11.5 20 12.1 L 14.5 17.6 L 12 15.1 C 11.4 14.5 10.4 14.5 9.8 15.1 C 9.2 15.7 9.2 16.7 9.8 17.3 L 13.4 20.9 C 14 21.5 15 21.5 15.6 20.9 L 22.2 14.3 C 22.8 13.7 22.8 12.7 22.2 12.1 Z"
        />
      </g>
      <Sparkle cx={26.5} cy={5.5} r={3.4} className="pi-success-s1" />
      <Sparkle cx={5.5} cy={25.5} r={2.6} className="pi-success-s2" />
    </>
  )
}

export function ErrorIcon() {
  return (
    <g className="pi-error-body" style={{ transformOrigin: "16px 16px" }}>
      <path
        fillRule="evenodd"
        d="M 16 4 C 22.6 4 28 9.4 28 16 C 28 22.6 22.6 28 16 28 C 9.4 28 4 22.6 4 16 C 4 9.4 9.4 4 16 4 Z M 18.9 11.1 L 16 14 L 13.1 11.1 C 12.5 10.5 11.5 10.5 10.9 11.1 C 10.3 11.7 10.3 12.7 10.9 13.3 L 13.8 16.2 L 10.9 19.1 C 10.3 19.7 10.3 20.7 10.9 21.3 C 11.5 21.9 12.5 21.9 13.1 21.3 L 16 18.4 L 18.9 21.3 C 19.5 21.9 20.5 21.9 21.1 21.3 C 21.7 20.7 21.7 19.7 21.1 19.1 L 18.2 16.2 L 21.1 13.3 C 21.7 12.7 21.7 11.7 21.1 11.1 C 20.5 10.5 19.5 10.5 18.9 11.1 Z"
      />
    </g>
  )
}

export function WarningIcon() {
  return (
    <g className="pi-warning-body" style={{ transformOrigin: "16px 25px" }}>
      <path
        fillRule="evenodd"
        d="M 13.4 6.2 C 14.6 4.1 17.4 4.1 18.6 6.2 L 27.6 22.2 C 28.8 24.3 27.3 26.8 24.9 26.8 L 7.1 26.8 C 4.7 26.8 3.2 24.3 4.4 22.2 Z M 16 10.8 C 15.1 10.8 14.4 11.5 14.4 12.4 L 14.6 17.4 C 14.6 18.2 15.2 18.8 16 18.8 C 16.8 18.8 17.4 18.2 17.4 17.4 L 17.6 12.4 C 17.6 11.5 16.9 10.8 16 10.8 Z M 16 20.5 C 15.1 20.5 14.4 21.2 14.4 22.1 C 14.4 23 15.1 23.7 16 23.7 C 16.9 23.7 17.6 23 17.6 22.1 C 17.6 21.2 16.9 20.5 16 20.5 Z"
      />
    </g>
  )
}

export function CompleteIcon() {
  return (
    <>
      <g className="pi-complete-1" style={{ transformOrigin: "12px 17px" }}>
        <path d="M 4.49 18.41 A 2 2 0 0 1 7.31 15.59 L 10.08 18.36 L 17.1 9 A 2 2 0 0 1 20.3 11.4 L 11.9 22.6 A 2 2 0 0 1 8.89 22.81 Z" />
      </g>
      <g className="pi-complete-2" style={{ transformOrigin: "21.9px 15.8px" }}>
        <path d="M 16.1 20.2 L 24.5 9 A 2 2 0 0 1 27.7 11.4 L 19.3 22.6 A 2 2 0 0 1 16.1 20.2 Z" />
      </g>
      <Sparkle cx={25.8} cy={6.2} r={3.2} className="pi-complete-s1" />
      <Sparkle cx={7.2} cy={8.6} r={2.4} className="pi-complete-s2" />
    </>
  )
}
