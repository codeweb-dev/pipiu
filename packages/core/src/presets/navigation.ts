import { preset, tone, air } from "./recipe"

export const navigation = [
  preset(
    "Navigation",
    "open",
    "Open",
    "Widening upward sine glide",
    ["expand", "panel"],
    155,
    0.58,
    [32, 35, 0.65, 88],
    [
      tone(0, 1, 0.128, [
        [0, 253],
        [0.26, 295],
        [0.7, 518],
        [1, 586],
      ]),
      {
        ...air(0.05, 0.95, 0.32, 365, 2150),
        amplitude: [
          [0, 0],
          [0.42, 1],
          [0.76, 0.5],
          [1, 0],
        ],
      },
      tone(0.26, 0.74, 0.034, [
        [0, 351],
        [0.68, 567],
        [1, 627],
      ]),
    ],
  ),
  preset(
    "Navigation",
    "close",
    "Close",
    "Short downward glide into silence",
    ["collapse", "panel"],
    135,
    0.57,
    [14, 34, 0.4, 87],
    [
      tone(0, 1, 0.171, [
        [0, 468],
        [0.25, 340],
        [0.64, 202],
        [1, 183],
      ]),
      air(0, 0.79, 0.297, 186, 1240),
      tone(
        0.13,
        0.68,
        0.038,
        [
          [0, 406],
          [0.5, 290],
          [1, 248],
        ],
        "triangle",
      ),
    ],
  ),
  preset(
    "Navigation",
    "back",
    "Back",
    "Low answering pluck with a short pickup",
    ["return", "undo"],
    125,
    0.57,
    [5, 24, 0.4, 72],
    [
      tone(0, 0.26, 0.112, [
        [0, 575],
        [1, 504],
      ]),
      tone(0.18, 0.82, 0.208, [
        [0, 445],
        [0.4, 321],
        [0.62, 308],
        [1, 311],
      ]),
      tone(0.18, 0.4, 0.06, [
        [0, 890],
        [1, 627],
      ]),
    ],
  ),
  preset(
    "Navigation",
    "swipe",
    "Swipe",
    "Filtered noise arc with a soft tonal tail",
    ["move", "air"],
    145,
    0.67,
    [38, 20, 0.64, 87],
    [
      air(0, 0.92, 0.341, 435, 2680),
      air(0.26, 0.74, 0.128, 220, 1180),
      tone(0.43, 0.57, 0.079, [
        [0, 552],
        [0.51, 413],
        [1, 390],
      ]),
    ],
  ),
]
