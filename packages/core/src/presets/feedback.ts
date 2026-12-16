import { preset, tone, air } from "./recipe"

export const feedback = [
  preset(
    "Feedback",
    "success",
    "Success",
    "Two warm notes, a third apart",
    ["confirm", "bright"],
    260,
    0.78,
    [8, 38, 0.46, 132],
    [
      tone(0, 0.54, 0.17, [
        [0, 465],
        [0.14, 494],
        [1, 493],
      ]),
      tone(0.33, 0.67, 0.195, [
        [0, 585],
        [0.14, 632],
        [0.28, 622],
        [1, 622],
      ]),
      {
        ...tone(
          0,
          0.38,
          0.048,
          [
            [0, 988],
            [1, 986],
          ],
          "triangle",
        ),
        lowpass: 3600,
      },
      tone(0.34, 0.48, 0.042, 1244),
      {
        ...tone(0.35, 0.44, 0.022, 1866),
        amplitude: [
          [0, 0],
          [0.18, 1],
          [0.6, 0.3],
          [1, 0],
        ],
      },
      tone(0.35, 0.65, 0.062, 311),
    ],
    {
      label: "Warm bloom",
      depthBias: 0,
      trajectory: [
        { t: 0, dx: -0.28, dy: -0.1, dz: 0.1 },
        { t: 0.35, dx: -0.12, dy: 0.02, dz: 0.04 },
        { t: 0.55, dx: 0.26, dy: 0.26, dz: -0.14 },
        { t: 1, dx: 0.18, dy: 0.24, dz: -0.06 },
      ],
    },
  ),
  preset(
    "Feedback",
    "error",
    "Error",
    "Two knocks that fall in pitch",
    ["invalid", "gentle"],
    190,
    0.66,
    [7, 34, 0.3, 88],
    [
      tone(0, 0.48, 0.2, [
        [0, 405],
        [0.25, 358],
        [1, 298],
      ]),
      tone(0.42, 0.58, 0.215, [
        [0, 318],
        [0.42, 232],
        [1, 208],
      ]),
      {
        ...tone(
          0,
          0.32,
          0.045,
          [
            [0, 790],
            [1, 620],
          ],
          "triangle",
        ),
        lowpass: 1900,
      },
      {
        ...tone(
          0.42,
          0.34,
          0.065,
          [
            [0, 620],
            [1, 435],
          ],
          "triangle",
        ),
        lowpass: 1650,
      },
    ],
    {
      label: "Shaking drop",
      depthBias: -0.02,
      trajectory: [
        { t: 0, dx: -0.28, dy: 0.08, dz: -0.04 },
        { t: 0.4, dx: 0.26, dy: -0.04, dz: 0.04 },
        { t: 0.72, dx: -0.12, dy: -0.22, dz: 0.12 },
        { t: 1, dx: 0, dy: -0.26, dz: 0.14 },
      ],
    },
  ),
  preset(
    "Feedback",
    "warning",
    "Warning",
    "Two hollow pulses, evenly spaced",
    ["caution", "alert"],
    210,
    0.58,
    [9, 22, 0.36, 62],
    [
      tone(0, 0.44, 0.185, [
        [0, 372],
        [0.28, 418],
        [1, 402],
      ]),
      tone(0.49, 0.51, 0.185, [
        [0, 372],
        [0.28, 418],
        [1, 402],
      ]),
      {
        ...tone(
          0,
          0.34,
          0.052,
          [
            [0, 1215],
            [1, 1206],
          ],
          "triangle",
        ),
        lowpass: 2900,
      },
      {
        ...tone(
          0.49,
          0.36,
          0.052,
          [
            [0, 1215],
            [1, 1206],
          ],
          "triangle",
        ),
        lowpass: 2900,
      },
      air(0, 0.14, 0.038, 900, 3600),
    ],
    {
      label: "Stereo ping-pong",
      depthBias: 0.02,
      trajectory: [
        { t: 0, dx: -0.38, dy: 0.1, dz: 0 },
        { t: 0.44, dx: -0.3, dy: 0.12, dz: -0.04 },
        { t: 0.52, dx: 0.38, dy: 0.14, dz: -0.04 },
        { t: 1, dx: 0.28, dy: 0.12, dz: 0.04 },
      ],
    },
  ),
  preset(
    "Feedback",
    "complete",
    "Complete",
    "Three notes with a soft finish",
    ["finish", "calm"],
    340,
    0.86,
    [12, 46, 0.5, 158],
    [
      {
        ...tone(
          0,
          0.52,
          0.145,
          [
            [0, 360],
            [0.16, 370],
            [1, 370],
          ],
          "triangle",
        ),
        lowpass: 2400,
      },
      tone(0.21, 0.51, 0.145, [
        [0, 455],
        [0.16, 466],
        [1, 466],
      ]),
      tone(0.44, 0.56, 0.165, [
        [0, 548],
        [0.18, 558],
        [0.35, 554],
        [1, 554],
      ]),
      tone(0.45, 0.55, 0.055, 277),
      {
        ...tone(0.46, 0.46, 0.032, 1662),
        amplitude: [
          [0, 0],
          [0.2, 1],
          [0.6, 0.35],
          [1, 0],
        ],
      },
    ],
    {
      label: "Panoramic arc",
      depthBias: 0.04,
      trajectory: [
        { t: 0, dx: -0.42, dy: -0.14, dz: 0.14 },
        { t: 0.32, dx: 0, dy: 0.1, dz: 0.02 },
        { t: 0.64, dx: 0.4, dy: 0.28, dz: -0.12 },
        { t: 1, dx: 0.1, dy: 0.2, dz: -0.04 },
      ],
    },
  ),
]
