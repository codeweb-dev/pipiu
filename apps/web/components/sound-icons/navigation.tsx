export function OpenIcon() {
  return (
    <>
      <g className="pi-open-back" style={{ transformOrigin: "16px 22px" }}>
        <path d="M 4 9.5 C 4 7.6 5.6 6 7.5 6 L 12.4 6 C 13.4 6 14.3 6.5 14.9 7.3 L 16.1 9 L 24.5 9 C 26.4 9 28 10.6 28 12.5 L 28 14 L 4 14 Z" />
      </g>
      <g className="pi-open-sheet" style={{ transformOrigin: "16px 14px" }}>
        <rect x="7" y="10.2" width="18" height="7" rx="2.5" />
      </g>
      <g className="pi-open-flap" style={{ transformOrigin: "6px 24px" }}>
        <path d="M 4.4 15.2 C 4.6 13.6 6 12.5 7.6 12.5 L 26.6 12.5 C 28.4 12.5 29.8 14.1 29.5 15.9 L 28 23.8 C 27.7 25.4 26.3 26.5 24.7 26.5 L 6.8 26.5 C 4.9 26.5 3.4 24.8 3.7 22.9 Z" />
      </g>
    </>
  )
}

export function CloseIcon() {
  return (
    <>
      <g className="pi-close-back" style={{ transformOrigin: "16px 20px" }}>
        <path d="M 4 9.5 C 4 7.6 5.6 6 7.5 6 L 12.4 6 C 13.4 6 14.3 6.5 14.9 7.3 L 16.1 9 L 24.5 9 C 26.4 9 28 10.6 28 12.5 L 28 13.5 L 4 13.5 Z" />
      </g>
      <g className="pi-close-flap" style={{ transformOrigin: "16px 24px" }}>
        <path
          fillRule="evenodd"
          d="M 4 13.5 C 4 11.8 5.4 10.5 7.1 10.5 L 24.9 10.5 C 26.6 10.5 28 11.8 28 13.5 L 28 23 C 28 24.9 26.4 26.5 24.5 26.5 L 7.5 26.5 C 5.6 26.5 4 24.9 4 23 Z M 13.2 15.5 C 12.4 15.5 11.7 16.2 11.7 17 C 11.7 17.8 12.4 18.5 13.2 18.5 L 18.8 18.5 C 19.6 18.5 20.3 17.8 20.3 17 C 20.3 16.2 19.6 15.5 18.8 15.5 Z"
        />
      </g>
    </>
  )
}

export function BackIcon() {
  return (
    <g className="pi-back-body" style={{ transformOrigin: "16px 16px" }}>
      <path d="M 4.9 14.1 L 12.6 7.3 C 14.1 6 16.4 7.1 16.4 9.1 L 16.4 12.5 L 24.8 12.5 C 26.6 12.5 28 13.9 28 15.7 L 28 16.3 C 28 18.1 26.6 19.5 24.8 19.5 L 16.4 19.5 L 16.4 22.9 C 16.4 24.9 14.1 26 12.6 24.7 L 4.9 17.9 C 3.8 16.9 3.8 15.1 4.9 14.1 Z" />
    </g>
  )
}

export function SwipeIcon() {
  return (
    <>
      <g className="pi-swipe-trail" style={{ transformOrigin: "8px 16px" }}>
        <rect x="3.5" y="12.6" width="5.2" height="3" rx="1.5" />
        <rect x="4.8" y="17.2" width="4.4" height="3" rx="1.5" />
      </g>
      <g className="pi-swipe-body" style={{ transformOrigin: "16px 16px" }}>
        <path d="M 27.2 14.2 L 20.2 8.2 C 18.7 6.9 16.4 8 16.4 10 L 16.4 12.6 L 11.4 12.6 C 9.7 12.6 8.4 13.9 8.4 15.6 L 8.4 16.4 C 8.4 18.1 9.7 19.4 11.4 19.4 L 16.4 19.4 L 16.4 22 C 16.4 24 18.7 25.1 20.2 23.8 L 27.2 17.8 C 28.3 16.9 28.3 15.1 27.2 14.2 Z" />
      </g>
    </>
  )
}
