import { preset, tone, air } from "./recipe"

export const interaction = [
  preset(
    "Interaction",
    "click",
    "Click",
    "A soft tick with a low undertone",
    ["button", "dry"],
    65,
    0.39,
    [3, 17, 0.24, 45],
    [
      tone(0, 1, 0.19, [
        [0, 490],
        [0.18, 308],
        [1, 260],
      ]),
      {
        ...tone(
          0,
          0.35,
          0.13,
          [
            [0, 1240],
            [0.3, 920],
            [1, 740],
          ],
          "triangle",
        ),
        lowpass: 1850,
      },
      air(0, 0.22, 0.115, 720, 2350),
    ],
  ),
  preset(
    "Interaction",
    "tap",
    "Tap",
    "A muted knock that drops in pitch",
    ["touch", "soft"],
    85,
    0.45,
    [4, 23, 0.28, 58],
    [
      tone(0, 1, 0.25, [
        [0, 380],
        [0.12, 245],
        [0.44, 202],
        [1, 190],
      ]),
      tone(0, 0.51, 0.075, [
        [0, 635],
        [0.25, 425],
        [1, 390],
      ]),
      air(0, 0.4, 0.13, 245, 1250),
    ],
  ),
  preset(
    "Interaction",
    "hover",
    "Hover",
    "A brief, airy whisper",
    ["focus", "light"],
    55,
    0.37,
    [10, 13, 0.34, 32],
    [
      air(0, 1, 0.26, 690, 2440),
      tone(0.08, 0.92, 0.112, [
        [0, 655],
        [0.48, 805],
        [1, 832],
      ]),
    ],
  ),
  preset(
    "Interaction",
    "pop",
    "Pop",
    "A quick pop that rises in pitch",
    ["reveal", "bounce"],
    110,
    0.54,
    [8, 30, 0.38, 72],
    [
      tone(0, 1, 0.26, [
        [0, 248],
        [0.12, 217],
        [0.37, 488],
        [0.53, 538],
        [1, 495],
      ]),
      tone(0, 0.4, 0.085, [
        [0, 158],
        [0.5, 233],
        [1, 254],
      ]),
      tone(
        0.14,
        0.44,
        0.047,
        [
          [0, 455],
          [0.52, 1010],
          [1, 1064],
        ],
        "triangle",
      ),
    ],
  ),
]
