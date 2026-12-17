import { Sparkle, boldSparklePath } from "./primitives"

const SPARKLE_PATH_1 = boldSparklePath(12.2, 17.2, 10.6)
const SPARKLE_PATH_2 = boldSparklePath(23.6, 8.4, 6)
const SPARKLE_PATH_3 = boldSparklePath(23.8, 22.8, 4.4)

export function SparkleIcon() {
  return (
    <>
      <g className="pi-sparkle-1" style={{ transformOrigin: "12.2px 17.2px" }}>
        <path d={SPARKLE_PATH_1} />
      </g>
      <g className="pi-sparkle-2" style={{ transformOrigin: "23.6px 8.4px" }}>
        <path d={SPARKLE_PATH_2} />
      </g>
      <g className="pi-sparkle-3" style={{ transformOrigin: "23.8px 22.8px" }}>
        <path d={SPARKLE_PATH_3} />
      </g>
    </>
  )
}

export function BubbleIcon() {
  return (
    <>
      <g className="pi-bubble-main" style={{ transformOrigin: "14px 18px" }}>
        <path
          fillRule="evenodd"
          d="M 14 9 C 19 9 23 13 23 18 C 23 23 19 27 14 27 C 9 27 5 23 5 18 C 5 13 9 9 14 9 Z M 10.4 13.4 C 9.2 14.3 8.6 15.6 8.7 16.9 C 8.8 17.6 9.5 18.1 10.2 17.8 C 10.9 17.5 11.1 16.7 11.3 16.1 C 11.6 15.2 12.2 14.6 13 14.2 C 13.6 13.9 13.9 13.1 13.5 12.5 C 13 11.8 11.6 12.4 10.4 13.4 Z"
        />
      </g>
      <g className="pi-bubble-s1" style={{ transformOrigin: "24.2px 9.6px" }}>
        <circle cx="24.2" cy="9.6" r="4.2" />
      </g>
      <g className="pi-bubble-s2" style={{ transformOrigin: "14.2px 6px" }}>
        <circle cx="14.2" cy="6" r="2.6" />
      </g>
    </>
  )
}

export function HeartIcon() {
  return (
    <>
      <g className="pi-heart-body" style={{ transformOrigin: "16px 17px" }}>
        <path d="M 16 26.8 C 15.2 26.8 14.4 26.5 13.7 26 C 8.2 21.8 4.2 18 4.2 12.5 C 4.2 8.7 7.2 5.8 10.8 5.8 C 13.1 5.8 14.9 6.9 16 8.6 C 17.1 6.9 18.9 5.8 21.2 5.8 C 24.8 5.8 27.8 8.7 27.8 12.5 C 27.8 18 23.8 21.8 18.3 26 C 17.6 26.5 16.8 26.8 16 26.8 Z" />
      </g>
      <Sparkle cx={6.2} cy={6.2} r={2.8} className="pi-heart-s1" />
      <Sparkle cx={26} cy={6.4} r={2.8} className="pi-heart-s2" />
    </>
  )
}

export function AchievementIcon() {
  return (
    <>
      <g className="pi-trophy-body" style={{ transformOrigin: "16px 27px" }}>
        <path
          fillRule="evenodd"
          d="M 10 5.2 L 22 5.2 C 22.9 5.2 23.6 5.9 23.6 6.8 L 23.6 7.4 L 25.4 7.4 C 27.2 7.4 28.6 8.8 28.6 10.6 L 28.6 12 C 28.6 14.8 26.4 17 23.6 17 L 22.8 17 C 21.9 19.4 20 21.1 17.8 21.7 L 17.8 23.8 L 20.6 23.8 C 21.6 23.8 22.4 24.6 22.4 25.6 C 22.4 26.6 21.6 27.4 20.6 27.4 L 11.4 27.4 C 10.4 27.4 9.6 26.6 9.6 25.6 C 9.6 24.6 10.4 23.8 11.4 23.8 L 14.2 23.8 L 14.2 21.7 C 12 21.1 10.1 19.4 9.2 17 L 8.4 17 C 5.6 17 3.4 14.8 3.4 12 L 3.4 10.6 C 3.4 8.8 4.8 7.4 6.6 7.4 L 8.4 7.4 L 8.4 6.8 C 8.4 5.9 9.1 5.2 10 5.2 Z M 6.4 10.4 L 6.4 12 C 6.4 13.2 7.2 14.2 8.4 14.4 L 8.4 10 L 6.8 10 C 6.6 10 6.4 10.2 6.4 10.4 Z M 23.6 10 L 23.6 14.4 C 24.8 14.2 25.6 13.2 25.6 12 L 25.6 10.4 C 25.6 10.2 25.4 10 25.2 10 Z"
        />
      </g>
      <Sparkle cx={5.4} cy={5.6} r={2.8} className="pi-trophy-s1" />
      <Sparkle cx={26.6} cy={5.4} r={3.2} className="pi-trophy-s2" />
      <Sparkle cx={16} cy={2.4} r={2.3} className="pi-trophy-s3" />
    </>
  )
}
