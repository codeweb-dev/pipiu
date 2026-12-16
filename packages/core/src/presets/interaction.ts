import { preset, tone, air } from "./recipe"

export const interaction = [
  preset(
    "Interaction",
    "click",
    "Click",
    "A soft tick with a low undertone",
    ["button", "dry"],
    65,
    0.4,
    [2, 16, 0.16, 44],
    [
      tone(0, 1, 0.185, [
        [0, 540],
        [0.22, 310],
        [1, 240],
      ]),
      {
        ...tone(
          0,
          0.38,
          0.125,
          [
            [0, 1580],
            [0.32, 1080],
            [1, 780],
          ],
          "triangle",
        ),
        lowpass: 3400,
      },
      air(0, 0.24, 0.12, 1100, 4600),
      tone(0, 0.28, 0.035, [
        [0, 2480],
        [1, 1920],
      ]),
    ],
    {
      label: "Tactile impulse",
      depthBias: -0.14,
      trajectory: [
        { t: 0, dx: 0, dy: 0.06, dz: -0.12 },
        { t: 0.35, dx: 0.08, dy: -0.08, dz: -0.2 },
        { t: 1, dx: 0, dy: -0.04, dz: -0.06 },
      ],
    },
  ),
  preset(
    "Interaction",
    "tap",
    "Tap",
    "A muted knock that drops in pitch",
    ["touch", "soft"],
    85,
    0.46,
    [3, 22, 0.22, 56],
    [
      tone(0, 1, 0.24, [
        [0, 420],
        [0.16, 245],
        [0.48, 195],
        [1, 178],
      ]),
      {
        ...tone(
          0,
          0.52,
          0.095,
          [
            [0, 790],
            [0.3, 490],
            [1, 410],
          ],
          "triangle",
        ),
        lowpass: 2600,
      },
      air(0, 0.34, 0.125, 520, 3200),
      tone(0, 0.32, 0.03, [
        [0, 1720],
        [1, 1180],
      ]),
    ],
    {
      label: "Grounded knock",
      depthBias: -0.1,
      trajectory: [
        { t: 0, dx: -0.06, dy: 0.18, dz: -0.1 },
        { t: 0.45, dx: 0.04, dy: -0.16, dz: -0.16 },
        { t: 1, dx: 0, dy: -0.24, dz: 0 },
      ],
    },
  ),
  preset(
    "Interaction",
    "hover",
    "Hover",
    "A brief, airy whisper",
    ["focus", "light"],
    55,
    0.38,
    [8, 12, 0.3, 32],
    [
      {
        ...air(0, 1, 0.24, 1100, 5200),
        amplitude: [
          [0, 0],
          [0.35, 1],
          [0.72, 0.45],
          [1, 0],
        ],
      },
      tone(0.06, 0.94, 0.115, [
        [0, 680],
        [0.5, 880],
        [1, 940],
      ]),
      tone(0.12, 0.76, 0.045, [
        [0, 1760],
        [1, 2180],
      ]),
    ],
    {
      label: "Silk brush",
      depthBias: 0.06,
      trajectory: [
        { t: 0, dx: -0.34, dy: -0.06, dz: 0.08 },
        { t: 0.55, dx: 0, dy: 0.14, dz: -0.04 },
        { t: 1, dx: 0.34, dy: 0.2, dz: 0.06 },
      ],
    },
  ),
  preset(
    "Interaction",
    "pop",
    "Pop",
    "A quick pop that rises in pitch",
    ["reveal", "bounce"],
    110,
    0.55,
    [6, 26, 0.3, 72],
    [
      tone(0, 1, 0.235, [
        [0, 255],
        [0.12, 208],
        [0.38, 510],
        [0.58, 610],
        [1, 545],
      ]),
      tone(0, 0.46, 0.085, [
        [0, 155],
        [0.5, 265],
        [1, 290],
      ]),
      {
        ...tone(
          0.12,
          0.48,
          0.075,
          [
            [0, 520],
            [0.54, 1180],
            [1, 1240],
          ],
          "triangle",
        ),
        lowpass: 3800,
      },
      air(0.08, 0.26, 0.065, 1200, 4800),
    ],
    {
      label: "Elastic bloom",
      depthBias: -0.06,
      trajectory: [
        { t: 0, dx: -0.12, dy: -0.2, dz: 0.16 },
        { t: 0.45, dx: 0.14, dy: 0.3, dz: -0.22 },
        { t: 1, dx: 0.04, dy: 0.2, dz: -0.06 },
      ],
    },
  ),
]
