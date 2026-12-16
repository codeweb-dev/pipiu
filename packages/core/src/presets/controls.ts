import { preset, tone, air } from "./recipe"

export const controls = [
  preset(
    "Controls",
    "toggle-on",
    "Toggle On",
    "A springy rise and a high tick",
    ["switch", "enable"],
    105,
    0.47,
    [5, 22, 0.32, 72],
    [
      tone(0, 1, 0.205, [
        [0, 330],
        [0.12, 365],
        [0.36, 665],
        [0.56, 628],
        [1, 635],
      ]),
      {
        ...tone(
          0.22,
          0.28,
          0.095,
          [
            [0, 1480],
            [1, 1080],
          ],
          "triangle",
        ),
        lowpass: 3400,
      },
      air(0.22, 0.22, 0.115, 900, 4200),
      tone(0.24, 0.54, 0.038, [
        [0, 1270],
        [1, 1265],
      ]),
    ],
    {
      label: "Rightward latch",
      depthBias: -0.08,
      trajectory: [
        { t: 0, dx: -0.34, dy: -0.14, dz: 0.04 },
        { t: 0.4, dx: 0.3, dy: 0.2, dz: -0.14 },
        { t: 1, dx: 0.34, dy: 0.22, dz: -0.08 },
      ],
    },
  ),
  preset(
    "Controls",
    "toggle-off",
    "Toggle Off",
    "A springy drop and a low tick",
    ["switch", "disable"],
    100,
    0.46,
    [5, 20, 0.28, 70],
    [
      tone(0, 1, 0.215, [
        [0, 635],
        [0.12, 585],
        [0.38, 312],
        [0.56, 352],
        [1, 338],
      ]),
      {
        ...tone(
          0.24,
          0.28,
          0.095,
          [
            [0, 920],
            [1, 610],
          ],
          "triangle",
        ),
        lowpass: 2200,
      },
      air(0.24, 0.22, 0.12, 450, 2800),
    ],
    {
      label: "Leftward latch",
      depthBias: -0.05,
      trajectory: [
        { t: 0, dx: 0.34, dy: 0.16, dz: -0.08 },
        { t: 0.4, dx: -0.3, dy: -0.18, dz: 0.08 },
        { t: 1, dx: -0.34, dy: -0.2, dz: 0.14 },
      ],
    },
  ),
  preset(
    "Controls",
    "select",
    "Select",
    "A clear bell with a faint overtone",
    ["choose", "check"],
    90,
    0.42,
    [4, 24, 0.28, 58],
    [
      tone(0, 1, 0.215, [
        [0, 660],
        [0.16, 755],
        [0.38, 740],
        [1, 740],
      ]),
      tone(0, 0.64, 0.068, 1480),
      {
        ...tone(0, 0.38, 0.036, [
          [0, 2960],
          [1, 2955],
        ]),
        amplitude: [
          [0, 0],
          [0.12, 1],
          [0.55, 0.28],
          [1, 0],
        ],
      },
      air(0, 0.16, 0.048, 1600, 5200),
    ],
    {
      label: "Crisp lift",
      depthBias: -0.08,
      trajectory: [
        { t: 0, dx: -0.06, dy: -0.1, dz: 0 },
        { t: 0.38, dx: 0.08, dy: 0.26, dz: -0.16 },
        { t: 1, dx: 0.04, dy: 0.22, dz: -0.08 },
      ],
    },
  ),
  preset(
    "Controls",
    "deselect",
    "Deselect",
    "A low, muted bell",
    ["clear", "uncheck"],
    80,
    0.42,
    [4, 18, 0.22, 56],
    [
      tone(0, 1, 0.22, [
        [0, 528],
        [0.3, 455],
        [1, 425],
      ]),
      {
        ...tone(
          0,
          0.44,
          0.062,
          [
            [0, 1056],
            [1, 910],
          ],
          "triangle",
        ),
        lowpass: 2400,
      },
      air(0, 0.32, 0.092, 550, 2600),
    ],
    {
      label: "Gentle step back",
      depthBias: -0.02,
      trajectory: [
        { t: 0, dx: 0.08, dy: 0.1, dz: -0.1 },
        { t: 1, dx: -0.12, dy: -0.24, dz: 0.24 },
      ],
    },
  ),
]
