import { preset, tone, air } from "./recipe"

export const navigation = [
  preset(
    "Navigation",
    "open",
    "Open",
    "A smooth glide up in pitch",
    ["expand", "panel"],
    155,
    0.58,
    [24, 34, 0.52, 86],
    [
      tone(0, 1, 0.14, [
        [0, 240],
        [0.28, 310],
        [0.7, 540],
        [1, 620],
      ]),
      {
        ...air(0.04, 0.96, 0.26, 620, 4400),
        amplitude: [
          [0, 0],
          [0.38, 1],
          [0.76, 0.45],
          [1, 0],
        ],
      },
      {
        ...tone(
          0.2,
          0.8,
          0.075,
          [
            [0, 480],
            [0.65, 960],
            [1, 1240],
          ],
          "triangle",
        ),
        lowpass: 3600,
      },
    ],
    {
      label: "Unfolding entrance",
      depthBias: 0.02,
      trajectory: [
        { t: 0, dx: -0.28, dy: -0.28, dz: 0.34 },
        { t: 0.55, dx: 0.04, dy: 0.14, dz: -0.08 },
        { t: 1, dx: 0.16, dy: 0.32, dz: -0.18 },
      ],
    },
  ),
  preset(
    "Navigation",
    "close",
    "Close",
    "A short glide down to silence",
    ["collapse", "panel"],
    135,
    0.57,
    [12, 32, 0.34, 86],
    [
      tone(0, 1, 0.175, [
        [0, 490],
        [0.28, 345],
        [0.66, 205],
        [1, 175],
      ]),
      {
        ...air(0, 0.82, 0.24, 320, 2600),
        amplitude: [
          [0, 0],
          [0.25, 1],
          [0.7, 0.4],
          [1, 0],
        ],
      },
      {
        ...tone(
          0.08,
          0.7,
          0.065,
          [
            [0, 820],
            [0.5, 520],
            [1, 350],
          ],
          "triangle",
        ),
        lowpass: 2400,
      },
    ],
    {
      label: "Receding tuck",
      depthBias: 0.04,
      trajectory: [
        { t: 0, dx: 0.22, dy: 0.24, dz: -0.16 },
        { t: 0.55, dx: 0, dy: -0.1, dz: 0.14 },
        { t: 1, dx: -0.26, dy: -0.3, dz: 0.38 },
      ],
    },
  ),
  preset(
    "Navigation",
    "back",
    "Back",
    "A low pluck after a quick lead-in",
    ["return", "undo"],
    125,
    0.57,
    [4, 22, 0.32, 74],
    [
      {
        ...tone(
          0,
          0.28,
          0.105,
          [
            [0, 610],
            [1, 510],
          ],
          "triangle",
        ),
        lowpass: 2900,
      },
      tone(0.16, 0.84, 0.215, [
        [0, 455],
        [0.4, 320],
        [0.68, 304],
        [1, 300],
      ]),
      tone(0.16, 0.46, 0.075, [
        [0, 910],
        [0.55, 620],
        [1, 600],
      ]),
      tone(0.16, 0.28, 0.032, [
        [0, 1820],
        [1, 1360],
      ]),
    ],
    {
      label: "Leftward pull",
      depthBias: 0,
      trajectory: [
        { t: 0, dx: 0.32, dy: 0.1, dz: -0.1 },
        { t: 0.3, dx: 0.04, dy: 0.02, dz: 0 },
        { t: 1, dx: -0.48, dy: -0.14, dz: 0.24 },
      ],
    },
  ),
  preset(
    "Navigation",
    "swipe",
    "Swipe",
    "A soft whoosh that ends on a note",
    ["move", "air"],
    145,
    0.66,
    [28, 22, 0.5, 84],
    [
      {
        ...air(0, 0.9, 0.28, 680, 5200),
        amplitude: [
          [0, 0],
          [0.36, 1],
          [0.75, 0.45],
          [1, 0],
        ],
      },
      air(0.18, 0.76, 0.12, 240, 1500),
      tone(0.4, 0.6, 0.095, [
        [0, 580],
        [0.52, 430],
        [1, 395],
      ]),
      tone(0.42, 0.46, 0.032, [
        [0, 1160],
        [1, 820],
      ]),
    ],
    {
      label: "Kinetic sweep",
      depthBias: 0.02,
      trajectory: [
        { t: 0, dx: -0.64, dy: -0.06, dz: 0.18 },
        { t: 0.5, dx: 0, dy: 0.08, dz: -0.14 },
        { t: 1, dx: 0.62, dy: 0.04, dz: 0.12 },
      ],
    },
  ),
]
