import { preset, tone, air } from "./recipe"

export const controls = [
  preset(
    "Controls",
    "toggle-on",
    "Toggle On",
    "A springy rise and a high tick",
    ["switch", "enable"],
    105,
    0.46,
    [6, 24, 0.39, 75],
    [
      tone(0, 1, 0.213, [
        [0, 342],
        [0.12, 373],
        [0.34, 646],
        [0.54, 612],
        [1, 622],
      ]),
      {
        ...tone(
          0.24,
          0.23,
          0.079,
          [
            [0, 1239],
            [1, 965],
          ],
          "triangle",
        ),
        lowpass: 1670,
      },
      air(0.24, 0.2, 0.13, 430, 2140),
    ],
  ),
  preset(
    "Controls",
    "toggle-off",
    "Toggle Off",
    "A springy drop and a low tick",
    ["switch", "disable"],
    100,
    0.45,
    [6, 22, 0.35, 72],
    [
      tone(0, 1, 0.224, [
        [0, 622],
        [0.12, 588],
        [0.37, 319],
        [0.54, 358],
        [1, 345],
      ]),
      {
        ...tone(
          0.25,
          0.23,
          0.085,
          [
            [0, 762],
            [1, 550],
          ],
          "triangle",
        ),
        lowpass: 1300,
      },
      air(0.25, 0.2, 0.14, 330, 1620),
    ],
  ),
  preset(
    "Controls",
    "select",
    "Select",
    "A clear bell with a faint overtone",
    ["choose", "check"],
    90,
    0.39,
    [5, 26, 0.34, 59],
    [
      tone(0, 1, 0.216, [
        [0, 674],
        [0.15, 750],
        [0.36, 740],
        [1, 740],
      ]),
      tone(0, 0.56, 0.028, 1495),
    ],
  ),
  preset(
    "Controls",
    "deselect",
    "Deselect",
    "A low, muted bell",
    ["clear", "uncheck"],
    80,
    0.41,
    [4, 17, 0.27, 59],
    [
      tone(0, 1, 0.226, [
        [0, 517],
        [0.29, 458],
        [1, 432],
      ]),
      tone(0, 0.36, 0.045, [
        [0, 1041],
        [1, 928],
      ]),
      air(0, 0.29, 0.097, 390, 1430),
    ],
  ),
]
