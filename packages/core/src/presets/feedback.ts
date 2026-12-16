import { preset, tone } from "./recipe"

export const feedback = [
  preset(
    "Feedback",
    "success",
    "Success",
    "Two warm notes, a third apart",
    ["confirm", "bright"],
    260,
    0.79,
    [10, 42, 0.55, 124],
    [
      tone(0, 0.52, 0.184, [
        [0, 457],
        [0.13, 494],
        [1, 492],
      ]),
      tone(0.345, 0.655, 0.211, [
        [0, 578],
        [0.12, 633],
        [0.26, 622],
        [1, 622],
      ]),
      tone(0, 0.29, 0.045, 988),
      tone(0.355, 0.36, 0.041, 1244),
      tone(0.36, 0.64, 0.06, 311),
    ],
  ),
  preset(
    "Feedback",
    "error",
    "Error",
    "Two knocks that fall in pitch",
    ["invalid", "gentle"],
    190,
    0.66,
    [9, 38, 0.37, 88],
    [
      tone(0, 0.49, 0.219, [
        [0, 392],
        [0.23, 357],
        [1, 302],
      ]),
      tone(0.43, 0.57, 0.233, [
        [0, 311],
        [0.43, 235],
        [1, 213],
      ]),
      {
        ...tone(
          0.43,
          0.28,
          0.075,
          [
            [0, 600],
            [1, 440],
          ],
          "triangle",
        ),
        lowpass: 1030,
      },
    ],
  ),
  preset(
    "Feedback",
    "warning",
    "Warning",
    "Two hollow pulses, evenly spaced",
    ["caution", "alert"],
    210,
    0.57,
    [13, 20, 0.44, 60],
    [
      tone(0, 0.43, 0.196, [
        [0, 367],
        [0.28, 415],
        [1, 399],
      ]),
      tone(0.5, 0.5, 0.188, [
        [0, 367],
        [0.28, 415],
        [1, 399],
      ]),
      tone(0, 0.31, 0.034, 1239),
      tone(0.5, 0.31, 0.032, 1239),
    ],
  ),
  preset(
    "Feedback",
    "complete",
    "Complete",
    "Three notes with a soft finish",
    ["finish", "calm"],
    340,
    0.88,
    [14, 49, 0.59, 154],
    [
      tone(
        0,
        0.55,
        0.159,
        [
          [0, 361],
          [0.16, 370],
          [1, 370],
        ],
        "triangle",
      ),
      tone(0.216, 0.484, 0.154, 466),
      tone(0.455, 0.545, 0.174, [
        [0, 559],
        [0.2, 554],
        [1, 554],
      ]),
      tone(0.46, 0.54, 0.062, 277),
    ],
  ),
]
